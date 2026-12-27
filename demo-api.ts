import type { Plugin } from 'vite';

/**
 * A small local API for the /network-monitor page. It runs only with the dev server
 * and keeps no data, so every run gives the same responses.
 */
const ORDERS = [
  { id: 1042, product: 'Aurora Wireless Headphones', quantity: 1, status: 'Processing' },
  { id: 1043, product: 'Solstice Smartwatch', quantity: 2, status: 'Shipped' },
];

export const demoApi = (): Plugin => ({
  name: 'meridian-demo-api',
  configureServer(server) {
    server.middlewares.use('/api', (req, res) => {
      const send = (status: number, body?: unknown) => {
        res.statusCode = status;
        if (body === undefined) return res.end();
        res.setHeader('Content-Type', 'application/json');
        return res.end(JSON.stringify(body));
      };

      let raw = '';
      req.on('data', (chunk) => (raw += chunk));
      req.on('end', () => {
        let data: Record<string, unknown> = {};
        try {
          data = raw ? JSON.parse(raw) : {};
        } catch {
          return send(400, { error: 'The request body is not valid JSON.' });
        }

        const path = (req.url ?? '').split('?')[0];
        const id = Number(path.match(/^\/orders\/(\d+)$/)?.[1]);
        const order = ORDERS.find((item) => item.id === id);

        if (path === '/session' && req.method === 'POST') {
          return send(200, { user: data.email, token: 'demo-token-123' });
        }
        if (path === '/orders' && req.method === 'GET') return send(200, ORDERS);
        if (path === '/orders' && req.method === 'POST') {
          if (Number(data.quantity) < 1) {
            return send(422, { error: 'Quantity must be at least 1.', field: 'quantity' });
          }
          return send(201, { id: 1044, ...data, status: 'Processing' });
        }
        if (id && !order) return send(404, { error: `Order ${id} was not found.` });
        if (order && req.method === 'GET') return send(200, order);
        if (order && req.method === 'PUT') return send(200, { ...order, ...data });
        if (order && req.method === 'DELETE') return send(204);
        if (path === '/reports/daily') return send(500, { error: 'The report service failed.' });
        return send(404, { error: 'Unknown address.' });
      });
    });
  },
});
