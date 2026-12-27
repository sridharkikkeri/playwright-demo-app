# Playwright Demo App (Meridian)

The practice web app from two YouTube series: Playwright MCP and Playwright Test Agents. It is a made-up store and admin site, built with React, TypeScript and Vite. Use it to follow the videos or to practice your own tests.

- [Playwright MCP playlist](https://www.youtube.com/playlist?list=PLfmwK4iDHPoU)
- [Prompts, Skills and reports from the Playwright MCP series](https://github.com/sridharkikkeri/playwright-mcp-series)

## Quick Start

You need [Node.js](https://nodejs.org) 20, or 22 and newer.

```bash
git clone https://github.com/sridharkikkeri/playwright-demo-app.git
cd playwright-demo-app
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. Keep the terminal open while you run your tests.

## Demo Login

- **Email:** `playwright.mcp@meridian.io`
- **Password:** `Password123!`

This login is made up and works only in this demo. The app keeps passwords as plain text in the browser, so never enter a real one, and don't put the app on a public server.

You can also register any new account at `/register` — accounts and workspace changes persist in `localStorage` and can be reset anytime from **Settings → Security → Reset Data**.

## Application Routes & Web Elements

| Page | Route | Key Elements |
| --- | --- | --- |
| **Login** | `/login` | Email, password with show/hide toggle, remember-me checkbox, validation alerts, forgot-password modal |
| **Registration** | `/register` | Text inputs, dropdowns (Department, Country, Role), radio group (Account Type), checkboxes, validation |
| **Dashboard** | `/dashboard` | Collapsible sidebar, KPI cards, timeframe-filtered SVG chart (`?range=7d\|30d\|90d`), activity feed, header popovers |
| **Users** | `/users` | Search, role/status filters, sortable table, row checkboxes, bulk delete, pagination, Add/Edit/Delete modals |
| **Products** | `/products` | Search, sort dropdown, URL-synced category filters, max-price range slider, color variants, quick-view modal, add to cart |
| **Shopping Cart** | `/cart` | Quantity steppers, remove/clear cart, promo codes (`SAVE10`, `DUO10`, `WELCOME20`), shipping form, payment radios, checkout confirmation |
| **Settings** | `/settings/profile`, `/settings/notifications`, `/settings/appearance`, `/settings/security` | URL-synced tabs, avatar file upload, ARIA toggle switches, dropdowns, theme radio cards, expandable accordion, reset workspace |
| **Asset Canvas** | `/canvas` | Everything is drawn on one `<canvas>`, so there are no buttons to find inside it. Upload, drag, tag and publish |
| **Network Monitor** | `/network-monitor` | Nine API requests, some of which fail on purpose. No login needed |
| **Accessibility** | `/accessibility` | A form with accessibility problems on purpose. No login needed |

## Pages in the videos

| Series | Video | Page |
| --- | --- | --- |
| Playwright MCP | 08 Fixtures with a Skill, 13 Selenium with TestNG | `/login` |
| Playwright MCP | 09 Dashboard from HTML | `/dashboard` |
| Playwright MCP | 11 Network report | `/network-monitor` |
| Playwright MCP | 12 Accessibility scan | `/accessibility` |
| Playwright Test Agents | Planner and generator | `/products`, `/cart` |
| Playwright Test Agents | Healer on a canvas | `/canvas` |

## Good to know

- **Some errors are deliberate.** Don't fix the problems on `/accessibility` or the failing requests on `/network-monitor`: the videos need them.
- **The canvas upload bug is fixed.** In the healer video, the agent found a real bug in the file upload. This version has the fix, so you won't see that bug.
- **The API works only with `npm run dev`.** It is part of the development server (`demo-api.ts`) and saves nothing.

## License

[MIT](LICENSE)
