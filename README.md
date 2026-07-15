# Studio

Local desk for clients, projects and invoices. Everything lives in the browser.

## Run

Needs Node 20+ and pnpm.

```bash
pnpm install
pnpm dev
```

## Scripts

| | |
| --- | --- |
| `pnpm dev` | Vite |
| `pnpm build` | typecheck + production build |
| `pnpm test` | Vitest |
| `pnpm e2e` | Playwright |
| `pnpm lint` | ESLint |

First Playwright run: `pnpm exec playwright install chromium`

## Notes

Data is stored under `studio-workspace` in localStorage. Clearing site data wipes the workspace. Nothing is sent anywhere.

Invoice preview prints from the browser. There's no PDF export, the print dialog is enough.
