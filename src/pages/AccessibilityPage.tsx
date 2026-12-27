import React from 'react';
import { Trash2 } from 'lucide-react';

const POSTER =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='640' height='260'%3E%3Crect width='640' height='260' fill='%232563eb'/%3E%3Ccircle cx='520' cy='70' r='120' fill='%234f46e5'/%3E%3Ctext x='40' y='145' font-family='sans-serif' font-size='44' font-weight='700' fill='white'%3EQA Meetup 2027%3C/text%3E%3C/svg%3E";

/**
 * Practice page for accessibility scans. The problems marked "Issue" are deliberate:
 * please do not fix them, and do not copy this markup into a real page.
 */
export const AccessibilityPage: React.FC = () => (
  <main className="page-content" style={{ maxWidth: 1080, margin: '0 auto' }}>
    <div className="page-header">
      <div>
        <h1 className="page-title">Event Registration</h1>
        <p className="page-subtitle">Practice page: it contains accessibility problems on purpose.</p>
      </div>
    </div>

    <div className="card">
      <div className="card-body" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32 }}>
        <div>
          {/* Issue: the image has no text alternative. */}
          <img src={POSTER} style={{ width: '100%', borderRadius: 12 }} />
          {/* Issue: the text is too pale for its background. */}
          <p style={{ color: '#b6bfcc', background: '#ffffff' }}>
            Doors open at 9:00. Bring your ticket and a photo ID.
          </p>
          {/* Issue: the heading level jumps from 1 to 4. */}
          <h4>Your tickets</h4>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span>1 × Standard ticket</span>
            {/* Issue: the button has an icon but no name. */}
            <button type="button" className="icon-btn">
              <Trash2 size={18} />
            </button>
          </div>
        </div>

        <form onSubmit={(event) => event.preventDefault()} style={{ display: 'grid', gap: 14, alignContent: 'start' }}>
          {/* Issue: this text looks like a label but is not connected to the field. */}
          <div className="form-group">
            <span className="form-label">Email</span>
            <input className="form-input" type="email" />
          </div>
          <div className="form-group">
            <span className="form-label">Phone</span>
            <input className="form-input" type="tel" />
          </div>
          {/* Issue: the list has no name. */}
          <div className="form-group">
            <span className="form-label">Ticket type</span>
            <select className="form-select" defaultValue="standard">
              <option value="standard">Standard</option>
              <option value="student">Student</option>
            </select>
          </div>
          {/* Issue: white text on a pale button. */}
          <button type="submit" className="btn" style={{ background: '#93c5fd', color: '#ffffff' }}>
            Register
          </button>
        </form>
      </div>
    </div>
  </main>
);
