# Registro de Avances — CropFind 2.0

Bitácora cronológica de la reorganización del proyecto y construcción del backend.

---

## 1. Reorganización del Frontend (`frontend/`)

- **Estructura modular en `frontend/src/`:**
  - `src/modules/` con cada dominio autocontenido (`pages/`, `components/`, `context/`, `hooks/`, `services/`, `data/`, `utils/`, `types/`):
    - `auth`, `home`, `market`, `store`, `inventory`, `cart`, `following`, `news`.
  - `src/shared/` para código transversal:
    - `components/` (`layout/`, `search/`, `accessibility/`, `ui/`, incluyendo `ProductCard.jsx` extraído de `FeaturedProducts.jsx`)
    - `data/mockData.js`
    - `hooks/` (`useInViewport.js`, `useTimeout.js`, `useModalBehavior.js`)
    - `services/supabaseClient.js`
    - `utils/` (`storage.js`, `formatters.js`, `whatsapp.js`, `monthlyRanking.js`, `recognitions.js`)
- **Limpieza y reutilización:**
  - Eliminado archivo residual `lint-output.txt`.
  - Unificado el formateo de moneda y números (`formatCOP`, `formatNumber`) en `frontend/src/shared/utils/formatters.js`.
  - Unificado el comportamiento de modales (bloqueo de scroll + `Escape`) en `frontend/src/shared/hooks/useModalBehavior.js`.
  - Centralizadas utilidades `readStorageJson` / `writeStorageJson` en `frontend/src/shared/utils/storage.js` y `buildWhatsAppLink` en `frontend/src/shared/utils/whatsapp.js`.
- **Separación de raíz:** todo el código de React + Vite quedó dentro de `frontend/` (`lint` con 0 errores y `build` validado).

---

## 2. Backend NestJS (`backend/`) — Paso 1: Bootstrap e infraestructura

- Proyecto creado con NestJS 12 (TypeScript estricto + ESM) en `backend/`.
- Validación fail-fast de variables de entorno en `backend/src/config/env.validation.ts` (`NODE_ENV`, `PORT`, `FRONTEND_ORIGIN`).
- Seguridad y validación global en `backend/src/main.ts`:
  - `helmet()`
  - CORS restringido a `FRONTEND_ORIGIN` (`http://127.0.0.1:5173`) con `credentials: true`
  - `ValidationPipe` global (`whitelist: true`, `forbidNonWhitelisted: true`, `transform: true`)
- Endpoint de salud `GET /health` en `backend/src/health/health.controller.ts`.
- Verificados `lint` (0 errores), `build`, `test` (1 passed) y respuesta `200 OK` en `/health`.

---

## 3. Backend NestJS (`backend/`) — Paso 2: Base de datos PostgreSQL + Prisma ORM

- Creado `backend/docker-compose.yml` con PostgreSQL 16-alpine (`cropfind-postgres`, puerto `5433:5432` para evitar colisión con instancias locales en `5432`, volumen `cropfind_pgdata` y healthcheck).
- Añadido `DATABASE_URL` a `backend/.env`, `backend/.env.example` y validación obligatoria en `backend/src/config/env.validation.ts`.
- Instalados `@prisma/client@^6`, `prisma@^6`, `bcryptjs` y `@types/bcryptjs` en `backend/`.
- Modelado `backend/prisma/schema.prisma` con las entidades del proyecto:
  - `User`, `RefreshToken`, `VerificationDocument`, `Product`, `InventoryItem`, `StockMovement`, `Order`, `OrderItem`, `Follow`, `Notification`.
- Creado `PrismaModule` global y `PrismaService` (`backend/src/prisma/`), registrados en `AppModule`.
- Ejecutada la primera migración (`prisma/migrations/20261214203227_init`) y `seed.ts` con los 7 usuarios demo (contraseñas hasheadas con `bcryptjs`).

---

## 4. Backend & Frontend — Paso 3: Autenticación, Cookies HttpOnly y Validación en 3 Capas

- **Backend (`backend/src/auth/` y `backend/src/common/`):**
  - Instalados `@nestjs/jwt`, `@nestjs/throttler`, `cookie-parser` y `@types/cookie-parser`.
  - Validación de `JWT_ACCESS_SECRET` y `JWT_REFRESH_SECRET` (mínimo 32 caracteres) en `env.validation.ts`.
  - Creados DTOs estrictos (`RegisterDto`, `LoginDto`) con `class-validator` y `class-transformer` (trim, normalización de email, `@ValidateIf` para NIT de empresa, rechazo de campos vacíos y propiedades extra).
  - Creado `AuthService` y `AuthController`: `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh` (con rotación y revocación en PostgreSQL), `POST /auth/logout`, `GET /auth/me`.
  - Cookies `HttpOnly` + `SameSite=Strict` (`cropfind_access`, `cropfind_refresh`).
  - Guard global `JwtAuthGuard` + `@Public()` + `@CurrentUser()`, y `ThrottlerGuard` con rate limiting reforzado en `/auth/*`.
- **Frontend (`frontend/src/modules/auth/pages/AuthPage.jsx`):**
  - Reforzada la validación JS en `LoginForm` y `RegisterForm` para impedir envíos con campos obligatorios vacíos, correos inválidos, teléfonos con menos de 7 dígitos o términos sin aceptar.

---

## 5. Backend NestJS (`backend/`) — Paso 4: Reorganización Modular, Guards, `users` y `verification`

- **Reorganización homóloga al frontend:**
  - `backend/src/modules/`: `auth/`, `health/`, `users/`, `verification/`.
  - `backend/src/shared/`: `config/`, `decorators/` (`@Public`, `@CurrentUser`, `@Roles`), `guards/` (`RolesGuard`, `VerifiedGuard`), `prisma/` (`PrismaModule`, `PrismaService`, `user-select.ts`).
- **Módulo `users` (`backend/src/modules/users/`):**
  - `GET /users/me`, `PATCH /users/me` con `UpdateProfileDto` (rechaza campos obligatorios vacíos y no permite alterar `role`/`verified`/`email`).
  - `GET /companies/:slug` público (solo expone campos públicos de la empresa).
- **Módulo `verification` (`backend/src/modules/verification/`):**
  - `POST /verification/documents` (envío de documentos con `SubmitVerificationDto`, pasa a estado `pending`).
  - `GET /verification/status` (consulta estado actual del usuario).
  - `PATCH /verification/:id/review` (protegido con `RolesGuard` + `@Roles('ADMIN')`; actualiza en transacción el estado de la solicitud y `User.verified`).

---

## 6. Backend & Frontend — Paso 5: Catálogo (`products`) e Inventario (`inventory`)

- **Módulo `products` (`backend/src/modules/products/`):**
  - `GET /products` (público, filtros por `category`, `search`, `ownerId` y paginación) y `GET /products/:id` (público).
  - `GET /products/mine`, `POST /products`, `PATCH /products/:id`, `DELETE /products/:id` (creación/edición/eliminación protegidas con `VerifiedGuard` y validación de propiedad `ownerId === user.sub`).
  - Al crear un producto se crea automáticamente su `InventoryItem` sincronizado en transacción.
- **Módulo `inventory` (`backend/src/modules/inventory/`):**
  - `GET /inventory` (lista inventario y últimos 20 movimientos del usuario autenticado).
  - `PATCH /inventory/:productId` (`threshold`, `autoOutOfStock`).
  - `POST /inventory/:productId/movements` (`IN`, `OUT`, `ADJUST`), impidiendo salidas mayores al stock disponible y sincronizando `Product.availableQty` y `availability` (`Agotado` / `Disponible`).
- **Frontend (`frontend/src/modules/inventory/components/StockMovementModal.jsx`):**
  - Corregida validación de cantidad obligatoria para evitar envíos vacíos o valores negativos/menores a 1.

---

## 7. Backend NestJS (`backend/`) — Paso 6: Pedidos (`orders`), Seguimiento (`follows`) y Notificaciones (`notifications`)

- **Módulo `orders` (`backend/src/modules/orders/`):**
  - `GET /orders`, `GET /orders/:id` (solo pedidos propios del comprador).
  - `POST /orders` con `CreateOrderDto`: valida stock en servidor, impide auto-compra, calcula `totalCop` en servidor, descuenta stock en transacción, registra `StockMovement` (`OUT`) y notifica al vendedor.
- **Módulo `follows` (`backend/src/modules/follows/`):**
  - `GET /follows`, `POST /follows/:slug`, `DELETE /follows/:slug` (valida existencia de la empresa y evita auto-seguimiento).
- **Módulo `notifications` (`backend/src/modules/notifications/`):**
  - `GET /notifications`, `PATCH /notifications/:id/read`, `PATCH /notifications/read-all`.

---

## 8. Integración Frontend ↔ Backend — Paso 7: `apiClient.js` y `AuthContext`

- Creado `frontend/src/shared/services/apiClient.js` con soporte de cookies `HttpOnly` (`credentials: 'include'`) y renovación automática vía `POST /auth/refresh` ante `401`.
- Añadidas variables `VITE_USE_API` y `VITE_API_URL` en `frontend/.env.example`.
- Conectado `frontend/src/modules/auth/context/AuthContext.jsx` y `AuthPage.jsx` para operar con `/auth/login`, `/auth/register`, `/auth/me`, `/auth/logout` y `PATCH /users/me` cuando `VITE_USE_API=true`, manteniendo intacto el modo demo local cuando es `false`.

---

## 9. Integración Frontend ↔ Backend — Paso 8: `FollowContext`, `InventoryContext`, `CartContext` y `StoreManagementPage`

- **`FollowContext.jsx`:** cuando `VITE_USE_API=true`, sincroniza seguimientos (`GET /follows`, `POST/DELETE /follows/:slug`) y notificaciones (`GET /notifications`, `PATCH /notifications/read-all`).
- **`InventoryContext.jsx`:** sincroniza catálogo/movimientos con `GET /inventory`, `PATCH /inventory/:productId` y `POST /inventory/:productId/movements`.
- **`CartContext.jsx`:** añade `submitOrder(notes)` conectado a `POST /orders` cuando `VITE_USE_API=true`.
- **`StoreManagementPage.jsx`:** carga `GET /products/mine` y sincroniza creación/edición/eliminación con `/products`.

---

## 10. Integración Frontend ↔ Backend — Paso 9: `CartDrawer` y `MyLocalPage`

- **`CartDrawer.jsx`:** conectado al método `submitOrder()` para confirmar pedidos reales vía `POST /orders` cuando `VITE_USE_API=true`.
- **`MyLocalPage.jsx`:** conectado a `GET /verification/status` y `POST /verification/documents` cuando `VITE_USE_API=true`.
- Creado `frontend/.env.local` (ignorado por Git) con `VITE_USE_API=true` y `VITE_API_URL=http://127.0.0.1:3000` para desarrollo local conectado.

---

## 11. Backend NestJS (`backend/`) — Paso 10: Documentación Swagger (`/api/docs`)

- Instalado `@nestjs/swagger` en `backend/`.
- Configurado `SwaggerModule` en `backend/src/main.ts` (activo en entornos no productivos en `/api/docs`, con esquema de autenticación por cookie `cropfind_access`).
- Etiquetados todos los controladores con `@ApiTags(...)` y `@ApiCookieAuth('cropfind_access')` en endpoints protegidos.

---

## 12. Integración Frontend ↔ Backend — Paso 11: Catálogo Público (`MarketplacePage` y `StorePage`)

- **`MarketplacePage.jsx`:** consulta `GET /products?limit=24` cuando `VITE_USE_API=true` y renderiza el catálogo en vivo con `ProductCard` y `ProductDetailModal`.
- **`StorePage.jsx`:** consulta `GET /companies/:slug` y `GET /products?ownerId=...` cuando `VITE_USE_API=true`, permitiendo visualizar empresas registradas y sus productos reales publicados en PostgreSQL.

---

## 13. Backend NestJS (`backend/`) — Paso 12: Suite de Tests E2E

- Creada la suite [cropfind.e2e-spec.ts](file:///C:/Users/SOPORTE03/Pictures/Nueva carpeta/Ajustes Cropfind/CropFind-2.0/backend/test/cropfind.e2e-spec.ts) (`vitest` + `supertest`) cubriendo `/health`, autenticación, rechazo `400` de campos vacíos, `VerifiedGuard` (`403`), publicación de productos, control de stock en inventario, pedidos con cálculo de total en servidor y seguimientos.

---

## 14. Frontend (`frontend/`) — Paso 13: Validación en vivo, prevención de errores y usabilidad en formularios

- Creados [validators.js](file:///C:/Users/SOPORTE03/Pictures/Nueva carpeta/Ajustes Cropfind/CropFind-2.0/frontend/src/shared/utils/validators.js) (`onlyDigits`, `stripSpaces`, `validateEmailField`, `validateRequiredText`, `validateNumericLength`) y [FieldHint.jsx](file:///C:/Users/SOPORTE03/Pictures/Nueva carpeta/Ajustes Cropfind/CropFind-2.0/frontend/src/shared/components/ui/FieldHint.jsx) para mostrar ayudas informativas y errores específicos debajo de cada campo.
- Aplicados en `AuthPage.jsx` (`LoginForm` y `RegisterForm`), `AddProductModal.jsx`, `StockMovementModal.jsx`, `SampleRequestModal.jsx` y `MyLocalPage.jsx` (`VerificationUploadForm` y `SettingsPanel`):
  - Bloqueo de letras/símbolos en campos numéricos (NIT, teléfono, precios, cantidades) y de espacios en correos.
  - Asterisco `*` en campos obligatorios, validación al modificar/salir (`onBlur`) y limpieza inmediata al corregir.
  - Botón principal deshabilitado si faltan obligatorios, hay errores o no hay cambios al editar, mostrando texto de carga durante el envío y manteniendo el formulario abierto si ocurre error.
