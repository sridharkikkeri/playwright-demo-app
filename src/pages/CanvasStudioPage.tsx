import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, FileText, RotateCcw, Upload } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface CanvasFile {
  id: string;
  name: string;
  sizeLabel: string;
  x: number;
  y: number;
  originX: number;
  originY: number;
  dropped: boolean;
}

interface PublishedAsset {
  id: string;
  fileName: string;
  sizeLabel: string;
  tag: string;
  publishedAt: string;
}

const CANVAS_W = 860;
const CANVAS_H = 480;

// Canvas interactive regions (logical coordinates within 860x480)
const TRAY_RECT = { x: 24, y: 24, w: 300, h: 432 };
const CARD_W = 264;
const CARD_H = 72;
const DROP_RECT = { x: 430, y: 44, w: 400, h: 236 };
const INPUT_RECT = { x: 430, y: 318, w: 400, h: 46 };
const SUBMIT_RECT = { x: 660, y: 392, w: 170, h: 44 };

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function pointInRect(
  px: number,
  py: number,
  rect: { x: number; y: number; w: number; h: number }
): boolean {
  return px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export const CanvasStudioPage: React.FC = () => {
  const { addToast, settings } = useApp();
  const isDark = settings.appearance.theme === 'dark';

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [files, setFiles] = useState<CanvasFile[]>([]);
  const [droppedFile, setDroppedFile] = useState<CanvasFile | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isOverDropZone, setIsOverDropZone] = useState(false);

  const [inputFocused, setInputFocused] = useState(false);
  const [tagText, setTagText] = useState('');
  const [caretVisible, setCaretVisible] = useState(true);
  const [cursorStyle, setCursorStyle] = useState<string>('default');

  const [published, setPublished] = useState<PublishedAsset[]>([]);

  // Blinking caret for canvas-rendered text input
  useEffect(() => {
    if (!inputFocused) {
      setCaretVisible(false);
      return;
    }
    setCaretVisible(true);
    const timer = window.setInterval(() => {
      setCaretVisible((v) => !v);
    }, 520);
    return () => window.clearInterval(timer);
  }, [inputFocused]);

  const handlePublish = useCallback(() => {
    if (!droppedFile) return;
    const record: PublishedAsset = {
      id: `AST-${Math.floor(1000 + Math.random() * 8999)}`,
      fileName: droppedFile.name,
      sizeLabel: droppedFile.sizeLabel,
      tag: tagText.trim() || 'Untagged',
      publishedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setPublished((prev) => [record, ...prev]);
    setFiles((prev) => prev.filter((f) => f.id !== droppedFile.id));
    setDroppedFile(null);
    setTagText('');
    setInputFocused(false);
    addToast('Asset published', `${record.fileName} (${record.tag}) saved to workspace.`, 'success');
  }, [droppedFile, tagText, addToast]);

  // Keyboard handling for the canvas-drawn text box
  useEffect(() => {
    if (!inputFocused) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Backspace') {
        e.preventDefault();
        setTagText((prev) => prev.slice(0, -1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handlePublish();
      } else if (e.key === 'Escape') {
        setInputFocused(false);
      } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setTagText((prev) => (prev.length < 36 ? prev + e.key : prev));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [inputFocused, handlePublish]);

  const getCanvasPoint = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_W / rect.width;
    const scaleY = CANVAS_H / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files;
    if (!selected || selected.length === 0) return;
    // Copy the files first: clearing the input below also empties this list.
    const picked = Array.from(selected);

    setFiles((prev) => {
      const staged = prev.filter((f) => !f.dropped);
      const next = [...prev];
      picked.forEach((file, i) => {
        const slotIndex = staged.length + i;
        const ox = TRAY_RECT.x + 18;
        const oy = TRAY_RECT.y + 62 + slotIndex * (CARD_H + 14);
        next.push({
          id: `file-${Date.now()}-${i}`,
          name: file.name,
          sizeLabel: formatBytes(file.size),
          x: ox,
          y: oy,
          originX: ox,
          originY: oy,
          dropped: false,
        });
      });
      return next;
    });

    addToast(
      'File uploaded to board',
      'Drag the staged file card inside the canvas into the drop zone.',
      'info'
    );
    e.target.value = '';
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const pt = getCanvasPoint(e.clientX, e.clientY);

    // Check canvas text input box
    if (pointInRect(pt.x, pt.y, INPUT_RECT)) {
      setInputFocused(true);
      return;
    }
    setInputFocused(false);

    // Check canvas Submit button
    if (pointInRect(pt.x, pt.y, SUBMIT_RECT) && droppedFile) {
      handlePublish();
      return;
    }

    // Check staged file cards (topmost first)
    const staged = files.filter((f) => !f.dropped);
    for (let i = staged.length - 1; i >= 0; i--) {
      const card = staged[i];
      if (pointInRect(pt.x, pt.y, { x: card.x, y: card.y, w: CARD_W, h: CARD_H })) {
        setDraggingId(card.id);
        setDragOffset({ x: pt.x - card.x, y: pt.y - card.y });
        setCursorStyle('grabbing');
        return;
      }
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const pt = getCanvasPoint(e.clientX, e.clientY);

    if (draggingId) {
      const nextX = pt.x - dragOffset.x;
      const nextY = pt.y - dragOffset.y;
      setFiles((prev) =>
        prev.map((f) => (f.id === draggingId ? { ...f, x: nextX, y: nextY } : f))
      );
      const centerX = nextX + CARD_W / 2;
      const centerY = nextY + CARD_H / 2;
      setIsOverDropZone(pointInRect(centerX, centerY, DROP_RECT));
      return;
    }

    // Update cursor on hover
    if (pointInRect(pt.x, pt.y, INPUT_RECT)) {
      setCursorStyle('text');
      return;
    }
    if (pointInRect(pt.x, pt.y, SUBMIT_RECT) && droppedFile) {
      setCursorStyle('pointer');
      return;
    }
    const overCard = files
      .filter((f) => !f.dropped)
      .some((c) => pointInRect(pt.x, pt.y, { x: c.x, y: c.y, w: CARD_W, h: CARD_H }));
    setCursorStyle(overCard ? 'grab' : 'default');
  };

  const handleMouseUp = () => {
    if (!draggingId) return;
    const dragged = files.find((f) => f.id === draggingId);
    if (dragged) {
      const centerX = dragged.x + CARD_W / 2;
      const centerY = dragged.y + CARD_H / 2;
      if (pointInRect(centerX, centerY, DROP_RECT)) {
        const updated = { ...dragged, dropped: true };
        setDroppedFile(updated);
        setFiles((prev) =>
          prev.map((f) => {
            if (f.id === dragged.id) return updated;
            // If another file was previously dropped, return it to tray
            if (f.dropped) return { ...f, dropped: false, x: f.originX, y: f.originY };
            return f;
          })
        );
        addToast('File dropped', `${dragged.name} placed in the asset drop zone.`, 'success');
      } else {
        // Snap back to tray
        setFiles((prev) =>
          prev.map((f) =>
            f.id === dragged.id ? { ...f, x: f.originX, y: f.originY } : f
          )
        );
      }
    }
    setDraggingId(null);
    setIsOverDropZone(false);
    setCursorStyle('default');
  };

  // Also support native OS/HTML5 file drop directly onto the canvas drop zone coordinates
  const handleNativeDragOver = (e: React.DragEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const pt = getCanvasPoint(e.clientX, e.clientY);
    setIsOverDropZone(pointInRect(pt.x, pt.y, DROP_RECT));
  };

  const handleNativeDragLeave = () => {
    setIsOverDropZone(false);
  };

  const handleNativeDrop = (e: React.DragEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    setIsOverDropZone(false);
    const pt = getCanvasPoint(e.clientX, e.clientY);
    if (!pointInRect(pt.x, pt.y, DROP_RECT)) return;

    const nativeFile = e.dataTransfer.files?.[0];
    if (!nativeFile) return;

    const item: CanvasFile = {
      id: `native-${Date.now()}`,
      name: nativeFile.name,
      sizeLabel: formatBytes(nativeFile.size),
      x: DROP_RECT.x + 20,
      y: DROP_RECT.y + 80,
      originX: TRAY_RECT.x + 18,
      originY: TRAY_RECT.y + 62,
      dropped: true,
    };
    setDroppedFile(item);
    addToast('File dropped', `${item.name} placed in the asset drop zone.`, 'success');
  };

  const resetBoard = () => {
    setFiles([]);
    setDroppedFile(null);
    setTagText('');
    setInputFocused(false);
    setDraggingId(null);
    setIsOverDropZone(false);
  };

  // Render Canvas 2D Scene
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    if (canvas.width !== CANVAS_W * dpr || canvas.height !== CANVAS_H * dpr) {
      canvas.width = CANVAS_W * dpr;
      canvas.height = CANVAS_H * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Palette
    const bgCanvas = isDark ? '#0f172a' : '#f8fafc';
    const bgPanel = isDark ? '#111827' : '#ffffff';
    const borderCol = isDark ? '#334155' : '#cbd5e1';
    const textPrimary = isDark ? '#f8fafc' : '#0f172a';
    const textMuted = isDark ? '#94a3b8' : '#64748b';

    // Background + subtle dot grid
    ctx.fillStyle = bgCanvas;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    ctx.fillStyle = isDark ? 'rgba(148,163,184,0.12)' : 'rgba(100,116,139,0.16)';
    for (let gx = 20; gx < CANVAS_W; gx += 24) {
      for (let gy = 20; gy < CANVAS_H; gy += 24) {
        ctx.beginPath();
        ctx.arc(gx, gy, 1, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 1. Left Uploaded Files Tray
    drawRoundedRect(ctx, TRAY_RECT.x, TRAY_RECT.y, TRAY_RECT.w, TRAY_RECT.h, 14);
    ctx.fillStyle = bgPanel;
    ctx.fill();
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 1.25;
    ctx.stroke();

    ctx.fillStyle = textMuted;
    ctx.font = '700 11px Inter, system-ui, sans-serif';
    ctx.fillText('UPLOADED FILES', TRAY_RECT.x + 18, TRAY_RECT.y + 30);

    const stagedFiles = files.filter((f) => !f.dropped);
    ctx.fillStyle = '#2563eb';
    ctx.font = '600 11px Inter, system-ui, sans-serif';
    ctx.fillText(`${stagedFiles.length} staged`, TRAY_RECT.x + TRAY_RECT.w - 72, TRAY_RECT.y + 30);

    // Divider line
    ctx.beginPath();
    ctx.moveTo(TRAY_RECT.x + 16, TRAY_RECT.y + 44);
    ctx.lineTo(TRAY_RECT.x + TRAY_RECT.w - 16, TRAY_RECT.y + 44);
    ctx.strokeStyle = isDark ? '#1e293b' : '#e2e8f0';
    ctx.stroke();

    if (stagedFiles.length === 0) {
      ctx.fillStyle = textMuted;
      ctx.font = '500 13px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('No files staged yet', TRAY_RECT.x + TRAY_RECT.w / 2, TRAY_RECT.y + 205);
      ctx.font = '400 12px Inter, system-ui, sans-serif';
      ctx.fillText(
        'Use "Upload File" above to add a file',
        TRAY_RECT.x + TRAY_RECT.w / 2,
        TRAY_RECT.y + 228
      );
      ctx.textAlign = 'left';
    }

    // 2. Flow Arrow between Tray and Drop Zone
    ctx.save();
    ctx.strokeStyle = isOverDropZone ? '#2563eb' : borderCol;
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(342, 162);
    ctx.lineTo(410, 162);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(404, 155);
    ctx.lineTo(414, 162);
    ctx.lineTo(404, 169);
    ctx.stroke();
    ctx.restore();

    // 3. Target Drop Zone Box
    ctx.save();
    drawRoundedRect(ctx, DROP_RECT.x, DROP_RECT.y, DROP_RECT.w, DROP_RECT.h, 16);
    if (isOverDropZone) {
      ctx.fillStyle = isDark ? 'rgba(37, 99, 235, 0.18)' : '#eff6ff';
      ctx.strokeStyle = '#2563eb';
      ctx.lineWidth = 2.5;
    } else if (droppedFile) {
      ctx.fillStyle = isDark ? 'rgba(16, 185, 129, 0.14)' : '#ecfdf5';
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2;
    } else {
      ctx.fillStyle = bgPanel;
      ctx.strokeStyle = borderCol;
      ctx.lineWidth = 2;
    }
    ctx.fill();
    ctx.setLineDash(droppedFile ? [] : [8, 6]);
    ctx.stroke();
    ctx.restore();

    ctx.textAlign = 'center';
    const dropCenterX = DROP_RECT.x + DROP_RECT.w / 2;
    if (droppedFile) {
      // Green checkmark badge
      ctx.beginPath();
      ctx.arc(dropCenterX, DROP_RECT.y + 78, 24, 0, Math.PI * 2);
      ctx.fillStyle = '#10b981';
      ctx.fill();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(dropCenterX - 9, DROP_RECT.y + 78);
      ctx.lineTo(dropCenterX - 2, DROP_RECT.y + 85);
      ctx.lineTo(dropCenterX + 10, DROP_RECT.y + 71);
      ctx.stroke();

      ctx.fillStyle = textPrimary;
      ctx.font = '700 15px Inter, system-ui, sans-serif';
      const displayName =
        droppedFile.name.length > 34 ? `${droppedFile.name.slice(0, 31)}...` : droppedFile.name;
      ctx.fillText(displayName, dropCenterX, DROP_RECT.y + 132);

      ctx.fillStyle = '#10b981';
      ctx.font = '600 12px Inter, system-ui, sans-serif';
      ctx.fillText(
        `${droppedFile.sizeLabel} · Ready to publish`,
        dropCenterX,
        DROP_RECT.y + 156
      );
    } else {
      ctx.fillStyle = isOverDropZone ? '#2563eb' : textPrimary;
      ctx.font = '700 15px Inter, system-ui, sans-serif';
      ctx.fillText(
        isOverDropZone ? 'Release to Drop Asset' : 'Drop Asset Here',
        dropCenterX,
        DROP_RECT.y + 112
      );
      ctx.fillStyle = textMuted;
      ctx.font = '400 12.5px Inter, system-ui, sans-serif';
      ctx.fillText(
        'Drag an uploaded file card from the left tray into this box',
        dropCenterX,
        DROP_RECT.y + 138
      );
    }
    ctx.textAlign = 'left';

    // 4. Canvas-drawn Input Box ("Asset Tag / Notes")
    ctx.fillStyle = textPrimary;
    ctx.font = '600 12.5px Inter, system-ui, sans-serif';
    ctx.fillText('Asset Tag / Label', INPUT_RECT.x, INPUT_RECT.y - 10);

    drawRoundedRect(ctx, INPUT_RECT.x, INPUT_RECT.y, INPUT_RECT.w, INPUT_RECT.h, 10);
    ctx.fillStyle = bgPanel;
    ctx.fill();
    ctx.strokeStyle = inputFocused ? '#2563eb' : borderCol;
    ctx.lineWidth = inputFocused ? 2 : 1.25;
    ctx.stroke();

    ctx.font = '500 13.5px Inter, system-ui, sans-serif';
    if (tagText) {
      ctx.fillStyle = textPrimary;
      ctx.fillText(tagText, INPUT_RECT.x + 14, INPUT_RECT.y + 28);
    } else {
      ctx.fillStyle = textMuted;
      ctx.fillText('Click here and type a label (e.g. Q4-Banner)', INPUT_RECT.x + 14, INPUT_RECT.y + 28);
    }

    if (inputFocused && caretVisible) {
      const textWidth = ctx.measureText(tagText).width;
      const caretX = INPUT_RECT.x + 14 + textWidth + 2;
      ctx.beginPath();
      ctx.moveTo(caretX, INPUT_RECT.y + 12);
      ctx.lineTo(caretX, INPUT_RECT.y + 34);
      ctx.strokeStyle = '#2563eb';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // 5. Canvas-drawn Submit Button
    drawRoundedRect(ctx, SUBMIT_RECT.x, SUBMIT_RECT.y, SUBMIT_RECT.w, SUBMIT_RECT.h, 10);
    ctx.fillStyle = droppedFile ? '#2563eb' : isDark ? '#334155' : '#cbd5e1';
    ctx.fill();

    ctx.fillStyle = droppedFile ? '#ffffff' : isDark ? '#94a3b8' : '#64748b';
    ctx.font = '600 13.5px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Publish Asset', SUBMIT_RECT.x + SUBMIT_RECT.w / 2, SUBMIT_RECT.y + 27);
    ctx.textAlign = 'left';

    // 6. Render Draggable File Cards (render actively dragged card last so it floats on top)
    const orderedCards = [...stagedFiles].sort((a, b) =>
      a.id === draggingId ? 1 : b.id === draggingId ? -1 : 0
    );

    orderedCards.forEach((card) => {
      const isDragging = card.id === draggingId;
      ctx.save();
      if (isDragging) {
        ctx.shadowColor = 'rgba(37, 99, 235, 0.28)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 8;
      }
      drawRoundedRect(ctx, card.x, card.y, CARD_W, CARD_H, 12);
      ctx.fillStyle = isDark ? '#1e293b' : '#ffffff';
      ctx.fill();
      ctx.strokeStyle = isDragging ? '#2563eb' : borderCol;
      ctx.lineWidth = isDragging ? 2 : 1.25;
      ctx.stroke();
      ctx.restore();

      // File icon box
      drawRoundedRect(ctx, card.x + 12, card.y + 14, 42, 42, 9);
      ctx.fillStyle = isDark ? 'rgba(37, 99, 235, 0.22)' : '#eff6ff';
      ctx.fill();

      ctx.fillStyle = '#2563eb';
      ctx.font = '700 11px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      const ext = card.name.includes('.')
        ? card.name.split('.').pop()?.slice(0, 4).toUpperCase() || 'FILE'
        : 'FILE';
      ctx.fillText(ext, card.x + 33, card.y + 39);
      ctx.textAlign = 'left';

      // File name & size
      ctx.fillStyle = textPrimary;
      ctx.font = '600 13px Inter, system-ui, sans-serif';
      const label = card.name.length > 21 ? `${card.name.slice(0, 18)}...` : card.name;
      ctx.fillText(label, card.x + 66, card.y + 32);

      ctx.fillStyle = textMuted;
      ctx.font = '400 11.5px Inter, system-ui, sans-serif';
      ctx.fillText(card.sizeLabel, card.x + 66, card.y + 50);

      // Drag grip dots
      ctx.fillStyle = textMuted;
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 2; c++) {
          ctx.beginPath();
          ctx.arc(card.x + CARD_W - 22 + c * 6, card.y + 26 + r * 8, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    });
  }, [files, droppedFile, draggingId, isOverDropZone, inputFocused, tagText, caretVisible, isDark]);

  return (
    <div className="animate-fade-up">
      <div className="page-header">
        <div>
          <h1 className="page-title">Asset Canvas</h1>
          <p className="page-subtitle">
            Upload media assets, drag them onto the workspace canvas drop zone, tag, and publish.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileUpload}
            style={{ display: 'none' }}
          />
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={16} /> Upload File
          </button>
          <button type="button" className="btn btn-secondary" onClick={resetBoard}>
            <RotateCcw size={15} /> Reset Board
          </button>
        </div>
      </div>

      <section className="card" style={{ marginBottom: 24 }}>
        <div className="card-body" style={{ padding: 16 }}>
          <canvas
            ref={canvasRef}
            width={CANVAS_W}
            height={CANVAS_H}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onDragOver={handleNativeDragOver}
            onDragLeave={handleNativeDragLeave}
            onDrop={handleNativeDrop}
            style={{
              display: 'block',
              width: '100%',
              maxWidth: CANVAS_W,
              height: 'auto',
              margin: '0 auto',
              borderRadius: 12,
              cursor: cursorStyle,
              userSelect: 'none',
            }}
          />
        </div>
      </section>

      <section className="card">
        <div className="card-header">
          <h2 style={{ margin: 0, fontSize: '1rem' }}>
            Published Assets ({published.length})
          </h2>
        </div>
        <div className="card-body">
          {published.length === 0 ? (
            <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.88rem' }}>
              No assets published yet. Upload a file, drag it into the canvas drop zone, and click
              Publish Asset.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {published.map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 14px',
                    borderRadius: 10,
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <FileText size={18} color="var(--primary)" />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{item.fileName}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {item.id} · {item.sizeLabel} · Tag: <strong>{item.tag}</strong>
                      </div>
                    </div>
                  </div>
                  <span className="badge badge-success">
                    <CheckCircle2 size={13} /> Published at {item.publishedAt}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
