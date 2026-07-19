# Hotel Booking Admin

Frontend administrativo para la API REST de reservas de hoteles construida con Spring Boot.

La aplicacion consume el backend real, usa rutas protegidas, mantiene el access token solo en memoria y deja el refresh token en una cookie HttpOnly enviada por el backend.

## Stack

- React
- TypeScript
- Vite
- React Router
- TanStack Query
- Axios
- Zod
- Tailwind CSS
- shadcn/ui
- Sonner
- Lucide icons

## Repositorios

```text
Backend:  /home/mario/IdeaProjects/springboot
Frontend: /home/mario/Desktop/ApiFrontSpring/SpringApiFront
```

## Requisitos

- Node.js compatible con Vite
- pnpm
- Java 17
- MySQL local
- Backend Spring Boot corriendo en `http://localhost:8080`

## Configuracion Del Backend

La API usa MySQL por defecto:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/springboot_db?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
spring.datasource.username=${DB_USERNAME:springboot_user}
spring.datasource.password=${DB_PASSWORD:springboot_pass}
```

Usuario local esperado:

```text
springboot_user / springboot_pass
```

Las llaves JWT locales deben vivir en `secrets/` dentro del backend y no se suben a Git:

```bash
cd /home/mario/IdeaProjects/springboot
mkdir -p secrets
openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:2048 -out secrets/jwt-private.pem
openssl rsa -in secrets/jwt-private.pem -pubout -out secrets/jwt-public.pem
```

Levantar backend:

```bash
cd /home/mario/IdeaProjects/springboot
./mvnw spring-boot:run
```

Swagger UI:

```text
http://localhost:8080/swagger-ui.html
```

Tests backend:

```bash
cd /home/mario/IdeaProjects/springboot
./mvnw test
```

## Configuracion Del Frontend

Instalar dependencias:

```bash
cd /home/mario/Desktop/ApiFrontSpring/SpringApiFront
pnpm install
```

Variables de entorno:

```bash
cp .env.example .env.local
```

```env
VITE_API_BASE_URL=http://localhost:8080
```

Levantar frontend:

```bash
pnpm dev
```

URL por defecto:

```text
http://localhost:5173
```

Si el puerto `5173` esta ocupado, Vite usara el siguiente puerto disponible.

## Scripts

```bash
pnpm dev
pnpm build
pnpm lint
pnpm preview
```

## Auth

El frontend implementa el flujo real del backend:

- `POST /api/auth/login` devuelve `accessToken` en JSON.
- El refresh token llega en cookie HttpOnly.
- Axios usa `withCredentials: true` para enviar la cookie.
- El access token se guarda solo en memoria.
- Al cargar la app, `POST /api/auth/refresh` intenta restaurar sesion.
- En respuestas `401`, el interceptor intenta refresh una vez y repite la request original.
- Si el refresh falla, se limpia la sesion y se muestra feedback de sesion expirada.
- `POST /api/auth/logout` borra la cookie desde el backend y limpia el token en memoria.

Credencial local del seed admin:

```text
admin@example.com / Admin12345
```

## Rutas

Rutas publicas:

- `/login`

Rutas protegidas:

- `/dashboard`
- `/hotels`
- `/categories`
- `/rooms`
- `/bookings`
- `/reviews`
- `/users`

## Funcionalidad Implementada

- Login real contra Spring Boot.
- Refresh de sesion con cookie HttpOnly.
- Logout real.
- Rutas protegidas y rutas guest.
- CRUD de categorias.
- CRUD de hoteles con `version`.
- CRUD de habitaciones con filtro por hotel.
- Listado y cancelacion de reservas.
- Moderacion de resenas por hotel.
- Listado de usuarios y cambio de roles.
- Loading, empty y error states.
- Confirm dialogs.
- Toasts de exito, error y sesion expirada.
- Pulido responsive base para formularios, tablas y layout administrativo.

## Estructura

```text
src/
  app/                 app shell, router and providers
  features/            modules by API domain
  shared/api/          axios client, interceptors and query client
  shared/components/   reusable UI and shadcn components
  shared/hooks/        reusable hooks
  shared/layout/       admin layout, sidebar and topbar
  shared/lib/          cross-cutting utilities
```

## Troubleshooting

### Login devuelve 401

Revisa que el backend este corriendo, que el seed admin este habilitado y que uses:

```text
admin@example.com / Admin12345
```

### Refresh no funciona

Confirma que el frontend este en un origin permitido por CORS:

```text
http://localhost:5173
http://127.0.0.1:5173
```

Si Vite abre otro puerto, agrega ese origin al CORS del backend o libera el puerto `5173`.

### No conecta con la API

Confirma `VITE_API_BASE_URL`:

```env
VITE_API_BASE_URL=http://localhost:8080
```

Y revisa Swagger:

```text
http://localhost:8080/swagger-ui.html
```

### Warning de bundle grande

El build puede avisar que el bundle supera 500 KB. No bloquea la app; el siguiente paso opcional es hacer code-splitting por rutas con lazy loading.

## Estado Del Proyecto

Fase 7 en progreso:

- Auth real completado.
- Catalogo base completado.
- Habitaciones completadas.
- Reservas completadas.
- Resenas y usuarios completados.
- Toasts y responsive polish inicial completados.
- Pendiente opcional: code-splitting y mas revision visual manual.
