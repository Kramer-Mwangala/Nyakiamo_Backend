Nyakiamo backend (minimal scaffold)

Quick start

Install dependencies (from workspace root or inside backend):

```bash
cd backend
pnpm install
pnpm run dev
```

Endpoints

- `GET /` - health check
- `POST /api/auth/login` - body `{ email, password }` (demo password `demo1234`)
- `POST /api/greeting` - body `{ name }` returns `{ greeting }

Notes

This is a minimal TypeScript + Express scaffold intended to provide a matching backend surface for the frontend demo routes. Adjust auth, persistence, and security for production.
