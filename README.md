# Hotel Booking Admin

Frontend administrativo para consumir la API Spring Boot de reservas de hoteles.

## Stack

- React
- TypeScript
- Vite
- React Router
- TanStack Query
- Axios
- Zod
- Tailwind CSS
- shadcn/ui structure
- Lucide icons

## Run

```bash
pnpm install
pnpm dev
```

La app corre por defecto en:

```text
http://localhost:5173
```

## Environment

Copia `.env.example` a `.env.local` si necesitas cambiar la URL del backend.

```bash
cp .env.example .env.local
```

```env
VITE_API_BASE_URL=http://localhost:8080
```

## Structure

```text
src/
  app/                 app shell, router and providers
  features/            business modules by API domain
  shared/api/          axios client and query client
  shared/components/   reusable UI components
  shared/layout/       admin layout, sidebar and topbar
  shared/lib/          cross-cutting utilities
```

## Current Phase

Fase 0 y 1:

- Vite React TypeScript project.
- Tailwind configured through Vite.
- shadcn/ui aliases and base UI utilities.
- React Router routes.
- TanStack Query provider.
- Axios client prepared for JWT.
- Admin layout with sidebar and topbar.
- Base pages for dashboard, hotels, categories, rooms, bookings, reviews and users.

Next phase:

- Connect login with `/api/auth/login`.
- Store JWT tokens.
- Protect admin routes.
