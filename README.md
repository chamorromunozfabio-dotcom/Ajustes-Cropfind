<div align="center">

# 🌱 CropFind

### El centro comercial digital de la agroindustria colombiana 🇨🇴

CropFind conecta empresas y fincas del sector agro para que **muestren su trabajo**, **ofrezcan sus
productos**, **descubran proveedores** y **cierren relaciones comerciales B2B**.

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![NestJS](https://img.shields.io/badge/NestJS-12-E0234E?logo=nestjs&logoColor=white)](https://nestjs.com)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org)

</div>

---

## 📑 Índice

- [🗂️ Estructura del repositorio](#️-estructura-del-repositorio)
- [✨ Características](#-características)
- [🧰 Stack](#-stack)
- [📦 Requisitos](#-requisitos)
- [🚀 Puesta en marcha](#-puesta-en-marcha)
- [🧭 Rutas del frontend](#-rutas-del-frontend)
- [🏗️ Arquitectura](#️-arquitectura)
- [📜 Licencia](#-licencia)

---

## 🗂️ Estructura del repositorio

```text
CropFind-2.0/
├── frontend/                  # Aplicación web React + Vite (arquitectura modular)
│   └── src/
│       ├── modules/           # Módulos por dominio (auth, home, market, store, inventory, cart, following, news)
│       ├── shared/            # Componentes, hooks, servicios y utilidades compartidas
│       ├── App.jsx
│       ├── main.jsx
│       └── index.css
├── backend/                   # API REST en NestJS + Prisma + PostgreSQL (arquitectura modular)
│   ├── prisma/                # schema.prisma, migraciones y seed
│   └── src/
│       ├── modules/           # Módulos por dominio (auth, users, verification, products, inventory, orders, follows, notifications, health)
│       └── shared/            # config/, decorators/, guards/, prisma/
├── docs/                      # Documentación técnica, plan del backend y bitácora de avances
├── README.md
└── Requerimientos CropFind.txt
```

---

## ✨ Características

| Módulo | Ruta | Descripción |
| ------ | ---- | ----------- |
| 🏠 **Inicio** | `/` | Hero, ticker de precios, explorador de sectores, prueba social, carrusel de cosecha del mes y novedades. |
| 🔐 **Acceso** | `/auth` | Inicio de sesión y registro de empresas/productores (demo y en transición a API). |
| 🛒 **Mercado y Fincas** | `/empresas`, `/fincas` | Catálogo de fincas y productos con filtros por sector, tema oscuro, carrito flotante y vistas de detalle. |
| 🏪 **Locales** | `/empresa/:slug`, `/empresas/:slug` | Perfil público de cada empresa: catálogo, certificaciones, reconocimientos, capacidad operativa y contacto. |
| 🏬 **Mi Local** | `/mi-local` | Panel de la empresa autenticada: perfil, documentación legal, transacciones y gestión de tienda. |
| 🧾 **Gestión de Tienda** | `/mi-local/tienda` | Administración del catálogo propio de productos. |
| 📦 **Inventario y agente** | `/mi-local/inventario` | Stock por producto, alertas de umbral, reposición guiada con **AgroStock AI** y WhatsApp demo. Ver [documentación](docs/INVENTARIO_AGENTE_IA_DEMO.md). |
| 📰 **Noticias** | `/noticias` | Contenido agro con servicio de datos opcional (Supabase o dataset local). |
| ⭐ **Siguiendo** | `/siguiendo` | Empresas seguidas y notificaciones internas. |

---

## 🧰 Stack

| Área | Tecnología |
| ---- | ---------- |
| ⚛️ **Frontend UI** | React 19 + Vite 8 + React Router 7 + Tailwind CSS 4 (`@tailwindcss/vite`) |
| 🎞️ **Animación e iconos** | `motion` (`motion/react`), `lucide-react`, `sonner` |
| 🚀 **Backend API** | NestJS 12 (TypeScript estricto + ESM), `helmet`, `class-validator` |
| 🗄️ **Base de datos** | PostgreSQL + Prisma ORM (en construcción) |
| 🧹 **Lint & Test** | `oxlint` (frontend y backend) + `vitest` (backend) |

---

## 📦 Requisitos

- 🟢 **Node.js** 20+ (recomendado 22+)
- 📥 **npm**
- 🐳 **Docker** (para PostgreSQL local en desarrollo)

---

## 🚀 Puesta en marcha

### Frontend (`frontend/`)

```bash
npm --prefix frontend install
npm --prefix frontend run dev
```

*(Opcional)* Crea `frontend/.env.local` tomando como base `frontend/.env.example` si deseas configurar `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` o `VITE_USERWAY_ACCOUNT`.

| Script | Descripción |
| ------ | ----------- |
| `npm --prefix frontend run dev` | Servidor de desarrollo en `http://127.0.0.1:5173` |
| `npm --prefix frontend run build` | Build de producción en `frontend/dist/` |
| `npm --prefix frontend run lint` | Analiza el código con `oxlint` |

### Backend (`backend/`)

```bash
npm --prefix backend install
npm --prefix backend run start:dev
```

| Script | Descripción |
| ------ | ----------- |
| `npm --prefix backend run start:dev` | Servidor NestJS en modo desarrollo (`http://127.0.0.1:3000`) |
| `npm --prefix backend run build` | Compila el proyecto en `backend/dist/` |
| `npm --prefix backend run lint` | Analiza el código con `oxlint --type-aware` |
| `npm --prefix backend run test` | Ejecuta las pruebas con `vitest` |

---

## 🧭 Rutas del frontend

| Ruta | Página |
| ---- | ------ |
| `/` | `HomePage` |
| `/auth` | `AuthPage` |
| `/empresas`, `/fincas`, `/fincas/:slug` | `MarketplacePage` |
| `/fincas/:slug/detail` | `FincaDetailPage` |
| `/fincas/:slug/detail/productos/:productId` | `FarmProductDetailPage` |
| `/empresa/:slug`, `/empresas/:slug` | `StorePage` |
| `/noticias` | `NewsPage` |
| `/siguiendo` | `FollowingPage` |
| `/mi-local` | `MyLocalPage` |
| `/mi-local/tienda` | `StoreManagementPage` |
| `/mi-local/inventario` | `InventoryPage` |

---

## 🏗️ Arquitectura

- **Frontend modular (`frontend/src/modules/` + `frontend/src/shared/`):** cada dominio concentra sus páginas, componentes, contexto, hooks y utilidades. El estado persistente demo vive en `localStorage` y se migrará progresivamente a la API.
- **Backend (`backend/`):** API REST modular en NestJS con validación de entorno al arrancar, `helmet`, CORS restringido al origen del frontend y `ValidationPipe` global.
- **Documentación y registro:** consulta [docs/PLAN_BACKEND.md](docs/PLAN_BACKEND.md) y [docs/REGISTRO_AVANCES.md](docs/REGISTRO_AVANCES.md).

---

## 📜 Licencia

🔒 Proyecto privado. Todos los derechos reservados.

<div align="center">

Hecho con 💚 para el campo colombiano 🚜

</div>
