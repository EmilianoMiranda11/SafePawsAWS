# SafePaws — Backend

## 1. Descripción

Backend de SafePaws, una plataforma para la gestión de refugios de animales. Proporciona una API REST para administrar usuarios, animales y solicitudes de adopción.

La aplicación contempla una arquitectura multi-tenant, donde cada organización administra sus propios datos.

## 2. Tecnologías utilizadas

- Node.js
- Express
- PostgreSQL
- JSON Web Tokens (JWT)
- bcrypt
- Helmet
- CORS
- express-rate-limit

## 3. Estructura del backend

```text
backend/
├── src/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── animal.controller.js
│   │   ├── adoption.controller.js
│   │   └── user.controller.js
│   ├── middleware/
│   │   └── auth.middleware.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── animal.routes.js
│   │   ├── adoption.routes.js
│   │   └── user.routes.js
│   ├── services/
│   ├── utils/
│   ├── app.js
│   └── server.js
├── tests/
├── .env
├── package.json
└── package-lock.json
```

## 4. Instalación

Desde la carpeta `backend`:

```bash
npm install
```

## 5. Configuración

Crear un archivo `.env` dentro de `backend` con las siguientes variables:

```env
PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=safepaws_db
DB_USER=safepaws_app
DB_PASSWORD=tu_contraseña

JWT_SECRET=tu_secreto_jwt
JWT_EXPIRES_IN=1h

FRONTEND_URL=http://localhost:5173,http://localhost:3001
```

No compartir ni subir este archivo al repositorio.

## 6. Base de datos

El esquema SQL se encuentra en:

```text
database/postgres/schema.sql
```

Al iniciar el backend, se agrega automáticamente `animals.deleted_at` si aún
no existe. También puedes aplicar manualmente
`database/postgres/migrations/20261203_add_animal_deleted_at.sql` antes de
iniciar el backend. Al eliminar un animal desde la administración, se retirará
del catálogo y se conservarán sus solicitudes e historial de adopción.

La base de datos utiliza PostgreSQL y contiene las tablas principales:

- organizations
- roles
- users
- animals
- adoptions

## 7. Ejecución

Para iniciar el servidor:

```bash
npm start
```

Para desarrollo:

```bash
npm run dev
```

La API estará disponible en:

```text
http://localhost:3000
```

## 8. Endpoints principales

| Módulo | Método | Ruta | Función |
|---|---|---|---|
| Auth | POST | `/api/auth/register` | Registrar usuario |
| Auth | POST | `/api/auth/login` | Iniciar sesión |
| Auth | GET | `/api/auth/me` | Consultar usuario autenticado |
| Animals | GET | `/api/animals` | Listar animales |
| Animals | GET | `/api/animals/:id` | Consultar animal |
| Animals | POST | `/api/animals` | Registrar animal |
| Animals | PUT | `/api/animals/:id` | Actualizar animal |
| Animals | DELETE | `/api/animals/:id` | Eliminar animal |
| Adoptions | GET | `/api/adoptions` | Listar adopciones |
| Adoptions | GET | `/api/adoptions/:id` | Consultar adopción |
| Adoptions | POST | `/api/adoptions` | Crear solicitud |
| Adoptions | PATCH | `/api/adoptions/:id/status` | Actualizar estado |
| Users | GET | `/api/users` | Listar usuarios |
| Users | GET | `/api/users/:id` | Consultar usuario |
| Users | PATCH | `/api/users/:id/role` | Modificar rol |
| Users | PATCH | `/api/users/:id/status` | Activar o desactivar usuario |

Las rutas protegidas requieren un token JWT en el encabezado `Authorization`:

```text
Authorization: Bearer <token>
```

## 9. Funcionalidades implementadas

- Autenticación mediante JWT.
- Contraseñas protegidas con bcrypt.
- Separación de información por organización.
- Control de acceso basado en roles.
- Gestión de animales.
- Gestión de solicitudes de adopción.
- Administración de usuarios.
- Protección de rutas mediante middleware.
- Configuración de CORS y cabeceras HTTP de seguridad.
- Limitación de solicitudes mediante rate limiting.

## 10. Estado del desarrollo

Backend en desarrollo. Las funcionalidades principales de autenticación, usuarios, animales y adopciones cuentan con pruebas manuales realizadas durante su implementación.

Quedan pendientes pruebas adicionales y la integración con el frontend y la infraestructura de despliegue.