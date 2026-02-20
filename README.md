# NexTicket

Sistema de gestión de tickets empresarial construido con React, Node.js/Express y PostgreSQL.

## Stack

- **Frontend:** React + Vite + Tailwind CSS + React Query + Zustand
- **Backend:** Node.js + Express + PostgreSQL
- **Auth:** JWT con roles
- **Email:** Nodemailer + Mailtrap

## Funcionalidades

- Autenticación con roles: admin, agente y cliente
- Creación, asignación y seguimiento de tickets
- SLA automático con cálculo por horarios hábiles
- Departamentos, categorías y subcategorías
- Equipos de agentes por departamento
- Comentarios públicos y notas internas
- Adjuntos con preview de imágenes
- Notificaciones in-app y por email
- Panel de administración completo
- Historial de cambios por ticket

## Estructura

```
NexTicket/
├── client/          # React (Vite)
├── server/          # Node.js + Express
└── bdInicial.sql    # Schema de base de datos
```

## Instalación

### Requisitos

- Node.js 18+
- PostgreSQL 14+

### Base de datos

```bash
psql -U postgres -c "CREATE DATABASE nexticket;"
psql -U postgres -d nexticket -f bdInicial.sql
```

### Backend

```bash
cd server
npm install
cp .env.example .env
# Edita .env con tus credenciales
npm run dev
```

### Frontend

```bash
cd client
npm install
npm run dev
```

## Variables de entorno

Crea `server/.env` basándote en `server/.env.example`:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=nexticket
DB_USER=postgres
DB_PASSWORD=
JWT_SECRET=
EMAIL_HOST=sandbox.smtp.mailtrap.io
EMAIL_PORT=2525
EMAIL_USER=
EMAIL_PASS=
```

## Roles

| Acción                     | Cliente | Agente     | Admin      |
| -------------------------- | ------- | ---------- | ---------- |
| Crear tickets              | ✅      | ✅         | ✅         |
| Ver sus tickets            | ✅      | ✅ (todos) | ✅ (todos) |
| Comentarios internos       | ❌      | ✅         | ✅         |
| Asignar/actualizar tickets | ❌      | ✅         | ✅         |
| Panel de administración    | ❌      | ❌         | ✅         |

## Licencia

MIT
