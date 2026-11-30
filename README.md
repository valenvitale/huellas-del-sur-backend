<div align="center">

  <img src="./src/assets/logo.png" alt="Huellas del Sur" width="220"/>

  <h1>Huellas del Sur — Backend</h1>

  <p><strong>Conectamos huellas con hogares.</strong></p>

  <p>
    API REST de la plataforma web de adopción responsable de animales.<br/>
    Conectamos refugios y adoptantes de Bahía Blanca y la zona.
  </p>

  <p>
    Trabajo Final Integrador · Grupo 13 · Tecnicatura Universitaria en Programación · 2026
  </p>

  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white"/>
  <img src="https://img.shields.io/badge/Node.js-22-339933?style=flat-square&logo=nodedotjs&logoColor=white"/>
  <img src="https://img.shields.io/badge/Express-5-404040?style=flat-square&logo=express&logoColor=white"/>
  <img src="https://img.shields.io/badge/Vitest-6E9F18?style=flat-square&logo=vitest&logoColor=white"/>
  <img src="https://img.shields.io/badge/ESLint-4B32C3?style=flat-square&logo=eslint&logoColor=white"/>
  <img src="https://img.shields.io/badge/Render-000000?style=flat-square&logo=render&logoColor=white"/>

</div>

## 📌 Sobre el proyecto

Huellas del Sur es una plataforma web que busca facilitar la adopción
responsable de animales, conectando refugios y adoptantes de
Bahía Blanca y la zona.

Este repositorio contiene el backend del proyecto, encargado de
recibir las peticiones del frontend y gestionar los datos de
animales y refugios.

En el Prototipo V1 trabajamos con datos simulados (mocks),
sin utilizar una base de datos.

## 👥 Integrantes

**Grupo 13 — Trabajo Final Integrador 2026**

- Valentina Vitale Haag.
- Alesio Fabián Cragno.

## 📑 Índice

- [Funcionalidades](#funcionalidades)
- [Tecnologías](#tecnologías)
- [Instalación y ejecución](#instalación-y-ejecución)
- [Comandos disponibles](#comandos-disponibles)
- [Endpoints principales](#endpoints-principales)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Control de versiones](#control-de-versiones)
- [Despliegue](#despliegue)
- [Limitaciones del prototipo](#limitaciones-del-prototipo)
- [Documentación](#documentación)
- [Evolución del proyecto](#evolución-del-proyecto)

## Funcionalidades

### Animales

- Listar animales y consultar sus datos.
- Buscar, filtrar, ordenar y paginar resultados.
- Crear, editar y eliminar animales.
- Validar los datos ingresados.
- Relacionar animales con sus refugios.

### Refugios

- Listar refugios y consultar sus datos.
- Buscar, filtrar, ordenar y paginar resultados.
- Crear, editar y eliminar refugios.
- Validar los datos ingresados.

### Funcionalidades generales

- Respuestas en formato JSON.
- Manejo de errores.
- Configuración de CORS.
- Endpoint para comprobar el estado del servidor.
- Tests automatizados.

## Tecnologías

| Tecnología | Utilización |
| --- | --- |
| Node.js | Ejecutar el backend. |
| Express | Crear las rutas y endpoints de la API. |
| TypeScript | Trabajar con código tipado. |
| CORS | Permitir la comunicación con el frontend. |
| TSX | Ejecutar TypeScript durante el desarrollo. |
| Vitest | Ejecutar los tests automatizados. |
| Supertest | Probar los endpoints de la API. |
| ESLint | Detectar errores y malas prácticas en el código. |
| Render | Publicar el backend en internet. |

## Instalación y ejecución

### Requisitos previos

- Git.
- Node.js v22.23.2.
- npm v10.9.8.

Estas son las versiones que utilizamos durante el desarrollo.

### 1. Clonar el repositorio

```bash
git clone https://github.com/valenvitale/huellas-del-sur-backend.git
cd huellas-del-sur-backend
```

### 2. Instalar las dependencias

```bash
npm ci
```

### 3. Variables de entorno

En el archivo `.env.example` se encuentran las variables
de referencia del proyecto:

```env
PORT=3000
CORS_ORIGIN=http://localhost:5173
```

| Variable | Descripción |
| --- | --- |
| `PORT` | Puerto donde se ejecuta el backend. |
| `CORS_ORIGIN` | Direcciones del frontend permitidas por CORS, separadas por comas. |

Si no se configuran estas variables, el backend utiliza
los valores indicados por defecto.

Actualmente, los scripts no cargan automáticamente el archivo `.env`.
Este archivo no debe subirse a GitHub.

### 4. Ejecutar el proyecto

```bash
npm run dev
```

El servidor estará disponible en:

http://localhost:3000

Para comprobar que funciona correctamente:

http://localhost:3000/api/health

### 5. Ejecutar en modo producción

```bash
npm run build
npm start
```

## Comandos disponibles

| Comando | Descripción |
| --- | --- |
| `npm ci` | Instala las dependencias respetando el package-lock.json. |
| `npm run dev` | Inicia el servidor en desarrollo. |
| `npm run build` | Compila el código TypeScript a JavaScript. |
| `npm start` | Ejecuta el servidor compilado. |
| `npm run lint` | Analiza el código para detectar errores y malas prácticas. |
| `npm test` | Ejecuta los tests automatizados una sola vez. |
| `npm run test:watch` | Vuelve a ejecutar los tests cuando se detectan cambios en el código. |

Los tests comprueban el funcionamiento de los endpoints de salud,
animales y refugios, incluyendo operaciones CRUD, filtros,
validaciones y errores.

## Endpoints principales

| Método | Endpoint | Descripción |
| --- | --- | --- |
| GET | `/api/health` | Comprueba el estado del servidor. |
| GET | `/api/v1/health` | Comprueba el estado de la API V1. |
| GET | `/api/v1/animales` | Obtiene el listado de animales. |
| GET | `/api/v1/refugios` | Obtiene el listado de refugios. |

Los endpoints de animales y refugios permiten realizar operaciones
CRUD mediante los métodos GET, POST, PUT, PATCH y DELETE.

## Estructura del proyecto

```text
huellas-del-sur-backend/
├── docs/
├── src/
│   ├── controllers/
│   ├── middlewares/
│   ├── mocks/
│   ├── routes/
│   ├── services/
│   ├── test/
│   │   └── routes/
│   ├── types/
│   ├── app.ts
│   └── server.ts
├── .env.example
├── .gitignore
├── eslint.config.mjs
├── package-lock.json
├── package.json
├── tsconfig.json
└── README.md
```

Esta es la estructura utilizada para el Prototipo V1.
A medida que avancemos con el proyecto, podremos modificarla
para organizar mejor el código.

## Control de versiones

Utilizamos Git y GitHub para trabajar en equipo y Jira para
organizar y realizar el seguimiento de las tareas.

Trabajamos con las siguientes ramas:

- `main`: versión estable del proyecto.
- `dev`: integración de los cambios.
- `feature/*`: nuevas funcionalidades.
- `fix/*`: corrección de errores.
- `docs/*`: cambios en la documentación.

Utilizamos commits y Pull Requests para registrar y revisar
los cambios antes de integrarlos al proyecto.

## Despliegue

El backend se publica en Render.

| Configuración | Valor |
| --- | --- |
| Plataforma | Render |
| Entorno | Production |
| Rama | `main` |
| Node.js | 22.23.2 |
| Build Command | `npm ci --include=dev && npm run build` |
| Start Command | `npm start` |
| Health Check | `/api/health` |
| Auto-Deploy | On Commit |

**URL del backend:**

https://huellas-del-sur-backend.onrender.com

**URL base de la API:**

https://huellas-del-sur-backend.onrender.com/api/v1

El backend se encuentra desplegado desde la rama `main`.
Render realiza un nuevo despliegue automáticamente cuando
se integran cambios en esta rama.

Las variables de entorno de producción se configuran en Render.

### Repositorios y tablero

- [Repositorio frontend](https://github.com/valenvitale/huellas-del-sur-frontend)
- [Repositorio backend](https://github.com/valenvitale/huellas-del-sur-backend)
- [Tablero de Jira](https://huellasdelsur.atlassian.net/jira/software/projects/HDS/boards/1?filter=&groupBy=none)

## Limitaciones del prototipo

- Utiliza datos simulados (mocks).
- No cuenta con una base de datos.
- Los cambios en los datos se pierden al reiniciar el servidor.
- No cuenta con autenticación ni autorización reales.
- El plan gratuito de Render puede tardar en responder
  después de un período de inactividad.

## Documentación

| Documento | Descripción |
| --- | --- |
| [Contratos iniciales de la API](docs/contratos-api.md) | Diseño inicial de los endpoints de la API. |
| [Diagrama de entidad-relación](docs/DER-Huellas-del-S.png) | Diagrama de las tablas y sus relaciones. |
| [Modelo de base de datos](docs/modelo-base-de-datos.dbml) | Diseño de la base de datos en formato DBML. |

Los contratos iniciales pueden tener diferencias con los
endpoints actuales.

La base de datos está diseñada, pero todavía no se encuentra
implementada en el proyecto.

## Evolución del proyecto

Después de la entrega universitaria, nuestra idea es continuar
desarrollando Huellas del Sur e incorporar:

- Base de datos PostgreSQL mediante Supabase.
- Autenticación y autorización reales.
- Gestión de usuarios, solicitudes y encuestas desde el backend.
- Almacenamiento de fotografías.
- Mejoras en la seguridad y organización del código.
- Incorporación de refugios reales.
- Lanzamiento público de la plataforma.

---

**Huellas del Sur — Grupo 13**

Conectamos huellas con hogares. 🐾