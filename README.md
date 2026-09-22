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

## Docker

El frontend tiene un `Dockerfile` multi-stage:

- `node:22-alpine` instala dependencias con pnpm y genera `dist/`.
- `nginx:1.27-alpine` sirve el build final.
- `nginx.conf` usa fallback a `index.html` para React Router.
- `nginx.conf` proxyea `/api`, `/v3/api-docs` y Swagger al backend interno.

El `docker-compose.yml` actual del backend levanta MySQL y la API. Para servir
también este frontend en Docker, constrúyelo y ejecútalo en un contenedor
separado desde este repositorio:

```bash
cd /home/mario/IdeaProjects/springboot
docker compose up --build -d
cd /home/mario/Desktop/ApiFrontSpring/SpringApiFront
docker build -t hotel-booking-frontend .
docker run --rm --name hotel-booking-frontend --network springboot_default \
  -p 5173:80 hotel-booking-frontend
```

El contenedor necesita resolver el host `backend` para que funcione el proxy de
Nginx. En una red Docker compartida con el backend, el flujo es:

```text
Browser -> frontend:80/api -> nginx -> backend:8080/api
```

Para levantar únicamente MySQL y la API:

```bash
cd /home/mario/IdeaProjects/springboot
docker compose up --build
```

URLs con la configuracion por defecto:

```text
API:                http://localhost:8080
Swagger:            http://localhost:8080/swagger-ui.html
MySQL:              localhost:3307
```

Si el frontend se ejecuta con `pnpm dev`, usa:

```env
VITE_API_BASE_URL=http://localhost:8080
```

Si el frontend se construye para ejecutarse detrás de Nginx, usa:

```env
VITE_API_BASE_URL=
```

Con `VITE_API_BASE_URL` vacío, Axios usa rutas relativas como `/api/auth/login`.
Nginx recibe esas requests y las envía al backend por la red interna de Docker:

```text
Browser -> http://localhost:5173/api -> nginx -> http://backend:8080/api
```

Asi el navegador ve un solo origen y no necesita CORS para las llamadas API dentro del stack Docker.

## Integracion Con La API

Las operaciones de catálogo usan rutas REST basadas en el recurso y el método HTTP:

| Operación | Método | Ruta |
| --- | --- | --- |
| Listar hoteles | `GET` | `/api/hotels` |
| Crear hotel | `POST` | `/api/hotels` |
| Actualizar hotel | `PUT` | `/api/hotels/{id}` |
| Eliminar hotel | `DELETE` | `/api/hotels/{id}` |
| Listar categorías | `GET` | `/api/categories` |
| Crear categoría | `POST` | `/api/categories` |
| Actualizar categoría | `PUT` | `/api/categories/{id}` |
| Eliminar categoría | `DELETE` | `/api/categories/{id}` |

La actualización de hoteles incluye `version` en el payload para respetar el
bloqueo optimista del backend. `categoryId` continúa siendo el nombre del campo
JSON; la normalización de nombres de columnas fue únicamente interna de la base
de datos y no cambia el contrato del frontend.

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

### Refresh no funciona en desarrollo local

Si usas `pnpm dev`, confirma que el frontend este en un origin permitido por CORS:

```text
http://localhost:5173
http://127.0.0.1:5173
```

Si Vite abre otro puerto, agrega ese origin al CORS del backend o libera el puerto `5173`.

En Docker, esta regla no aplica igual porque Nginx sirve el frontend y proxyea `/api` desde el mismo origen.

### No conecta con la API

Confirma `VITE_API_BASE_URL`:

```env
VITE_API_BASE_URL=http://localhost:8080
```

Y revisa Swagger:

```text
http://localhost:8080/swagger-ui.html
```

En Docker, Swagger tambien queda disponible via proxy:

```text
http://localhost:5173/swagger-ui.html
```

### Warning de bundle grande

El build puede avisar que el bundle supera 500 KB. No bloquea la app; el siguiente paso opcional es hacer code-splitting por rutas con lazy loading.

## Estado Del Proyecto

Frontend administrativo funcional e integrado con la API REST:

- Auth real completado.
- Catalogo base completado.
- Habitaciones completadas.
- Reservas completadas.
- Resenas y usuarios completados.
- Toasts y responsive polish inicial completados.
- Rutas REST de creación y actualización alineadas con el backend.

Mejoras opcionales futuras:

- Code-splitting por rutas con lazy loading.
- Revisión visual manual en distintos tamaños de pantalla.
- Pruebas automatizadas para las funciones de API y formularios.
