import React, { useState } from 'react';
import { Play, Send } from 'lucide-react';

interface Call {
  label: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  body?: Record<string, unknown>;
}

interface Result {
  status: number;
  ms: number;
}

/** Each call goes to the local demo API in demo-api.ts. */
const CALLS: Call[] = [
  { label: 'Start a session', method: 'POST', path: '/api/session', body: { email: 'demo@example.com', password: 'demo-password' } },
  { label: 'List orders', method: 'GET', path: '/api/orders' },
  { label: 'Open an order', method: 'GET', path: '/api/orders/1042' },
  { label: 'Create an order', method: 'POST', path: '/api/orders', body: { product: 'Studio 4K Monitor', quantity: 1 } },
  { label: 'Update an order', method: 'PUT', path: '/api/orders/1042', body: { status: 'Shipped' } },
  { label: 'Delete an order', method: 'DELETE', path: '/api/orders/1043' },
  { label: 'Open a missing order', method: 'GET', path: '/api/orders/9999' },
  { label: 'Create an invalid order', method: 'POST', path: '/api/orders', body: { product: 'Studio 4K Monitor', quantity: 0 } },
  { label: 'Load the daily report', method: 'GET', path: '/api/reports/daily' },
];

export const NetworkMonitorPage: React.FC = () => {
  const [results, setResults] = useState<Record<number, Result>>({});
  const [running, setRunning] = useState(false);

  const send = async (index: number) => {
    const call = CALLS[index];
    const start = performance.now();
    const response = await fetch(call.path, {
      method: call.method,
      headers: {
        Authorization: 'Bearer demo-token-123',
        ...(call.body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: call.body ? JSON.stringify(call.body) : undefined,
    });
    await response.text();
    const ms = Math.round(performance.now() - start);
    setResults((prev) => ({ ...prev, [index]: { status: response.status, ms } }));
  };

  const runAll = async () => {
    setRunning(true);
    setResults({});
    for (let index = 0; index < CALLS.length; index += 1) {
      await send(index);
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    setRunning(false);
  };

  const done = Object.values(results);
  const failed = done.filter((result) => result.status >= 400).length;

  return (
    <main className="page-content" style={{ maxWidth: 1080, margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Network Monitor</h1>
          <p className="page-subtitle">Send requests to the demo API and watch the responses.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={runAll} disabled={running}>
          <Play size={16} /> Run all requests
        </button>
      </div>

      <div className="card">
        <div className="card-header">
          <strong>Requests</strong>
          <span role="status">
            {done.length} of {CALLS.length} finished, {failed} failed
          </span>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Action</th>
                <th>Method</th>
                <th>Address</th>
                <th>Status</th>
                <th>Time</th>
                <th>Send</th>
              </tr>
            </thead>
            <tbody>
              {CALLS.map((call, index) => {
                const result = results[index];
                return (
                  <tr key={call.label}>
                    <td>{call.label}</td>
                    <td>
                      <span className="badge badge-primary">{call.method}</span>
                    </td>
                    <td>
                      <code>{call.path}</code>
                    </td>
                    <td>
                      {result ? (
                        <span className={`badge ${result.status >= 400 ? 'badge-danger' : 'badge-success'}`}>
                          {result.status}
                        </span>
                      ) : (
                        '-'
                      )}
                    </td>
                    <td>{result ? `${result.ms} ms` : '-'}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => send(index)}
                        disabled={running}
                        aria-label={`Send: ${call.label}`}
                      >
                        <Send size={14} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
};
