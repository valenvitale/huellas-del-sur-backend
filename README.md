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
  <img src="https://img.shields.io/badge/Zod-3E67B1?style=flat-square&logo=zod&logoColor=white"/>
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
- [Pruebas y calidad del código](#pruebas-y-calidad-del-código)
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
- Validar los datos ingresados mediante esquemas Zod.
- Utilizar DTOs para definir los datos de alta, edición y filtros.

### Funcionalidades generales

- Respuestas en formato JSON.
- Manejo centralizado de errores mediante middleware.
- Configuración de CORS.
- Endpoint para comprobar el estado del servidor.
- Tests automatizados.

## Tecnologías

| Tecnología | Utilización |
| --- | --- |
| Node.js | Ejecutar el backend. |
| Express | Crear las rutas y endpoints de la API. |
| TypeScript | Trabajar con código tipado. |
| Zod | Validar datos de entrada y definir DTOs mediante inferencia de tipos. |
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

## Endpoints principales

| Método | Endpoint | Descripción |
| --- | --- | --- |
| GET | `/api/health` | Comprueba el estado del servidor. |
| GET | `/api/v1/health` | Comprueba el estado de la API V1. |
| GET | `/api/v1/animales` | Obtiene el listado de animales. |
| GET | `/api/v1/refugios` | Obtiene el listado de refugios. |

Los endpoints de animales y refugios permiten realizar operaciones
CRUD mediante los métodos GET, POST, PUT y DELETE.

## Pruebas y calidad del código

Utilizamos Vitest, Supertest y ESLint para verificar el funcionamiento de la API y mantener la calidad del código.

### Pruebas automatizadas

Las pruebas se dividen en:

- **Pruebas unitarias:** verifican de manera independiente las responsabilidades del repositorio, servicio, controlador, esquemas de validación y middleware de errores.
- **Pruebas de integración:** verifican el funcionamiento de los endpoints y la comunicación entre las distintas capas mediante Supertest.

Las pruebas incluyen:

- Estado del servidor.
- Operaciones CRUD de animales y refugios.
- Búsquedas, filtros, ordenamiento y paginación.
- Validaciones de datos y parámetros.
- Generación de identificadores.
- Acceso y modificación de datos en memoria.
- Manejo de errores.
- Códigos de estado y respuestas HTTP.
- Sustitución de dependencias mediante mocks.

### Estado actual del testing

Durante HDS-43 incorporamos 64 nuevas pruebas unitarias correspondientes a la refactorización del módulo de refugios.

Durante HDS-51 incorporamos 35 nuevas pruebas unitarias correspondientes a los esquemas Zod y al middleware de errores. También adaptamos las pruebas del controlador a la nueva distribución de responsabilidades.

Durante HDS-42 incorporamos 108 nuevas pruebas unitarias del módulo de animales: 9 del repositorio, 84 del servicio y 15 del controlador.

| Indicador | Resultado |
| --- | ---: |
| Tests del Prototipo V1 | 48 |
| Tests del repositorio de refugios | 13 |
| Tests del servicio de refugios | 34 |
| Tests del controlador de refugios | 17 |
| Tests incorporados durante HDS-43 | 64 |
| Tests de esquemas Zod | 29 |
| Tests del middleware de errores | 6 |
| Tests incorporados durante HDS-51 | 35 |
| Tests del repositorio de animales | 9 |
| Tests del servicio de animales | 84 |
| Tests del controlador de animales | 15 |
| Tests incorporados durante HDS-42 | 108 |
| Tests aprobados | 255 de 255 |
| Archivos de pruebas aprobados | 11 de 11 |
| ESLint | Sin errores |
| Build | Exitoso |

Para ejecutar las verificaciones:

```bash
npm test
npm run lint
npm run build
```

### Pruebas funcionales manuales

Utilizamos Postman para verificar el comportamiento de la API mediante solicitudes HTTP al servidor local.

Durante HDS-43 realizamos 12 verificaciones manuales que incluyeron:

- Listado de refugios.
- Búsqueda por nombre.
- Filtro por localidad.
- Paginación.
- Ordenamiento.
- Consulta por ID.
- Creación de refugios.
- Actualización de refugios.
- Eliminación de refugios.
- Respuestas de error 400.
- Respuestas de error 404.
- Listado de animales.

Todas las verificaciones manuales realizadas finalizaron correctamente.

La colección de Postman se encuentra en la carpeta [docs/postman](docs/postman/).

La aprobación de las pruebas no garantiza la ausencia de errores ni reemplaza futuras pruebas de seguridad, persistencia y rendimiento.

## Estructura del proyecto

```text
huellas-del-sur-backend/
├── docs/
│   ├── postman/
│   ├── arquitectura-backend.md
│   ├── contratos-api.md
│   ├── DER-Huellas-del-S.png
│   └── modelo-base-de-datos.dbml
├── src/
│   ├── assets/
│   ├── controllers/
│   ├── dtos/
│   ├── errors/
│   ├── interfaces/
│   ├── middlewares/
│   ├── mocks/
│   ├── repositories/
│   ├── routes/
│   ├── services/
│   ├── test/
│   │   ├── controllers/
│   │   ├── fixtures/
│   │   ├── middlewares/
│   │   ├── repositories/
│   │   ├── routes/
│   │   ├── services/
│   │   └── validation/
│   ├── types/
│   ├── validation/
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

Organizamos el proyecto en distintas carpetas para separar las responsabilidades y facilitar la comprensión, el mantenimiento y la ampliación del código.

### Arquitectura backend

Durante HDS-43 implementamos una arquitectura por capas en el módulo de refugios.
Durante HDS-51 consolidamos esta arquitectura de Refugios mediante DTOs, esquemas Zod y el manejo centralizado de errores. Durante HDS-42 aplicamos la arquitectura por capas al módulo de Animales.

| Carpeta | Responsabilidad |
| --- | --- |
| `assets/` | Recursos gráficos. |
| `controllers/` | Procesamiento de solicitudes y respuestas HTTP. |
| `dtos/` | DTOs de entrada inferidos a partir de los esquemas Zod. |
| `errors/` | Errores personalizados. |
| `interfaces/` | Contratos entre componentes. |
| `middlewares/` | Procesamiento transversal de solicitudes y gestión de errores. |
| `mocks/` | Datos simulados. |
| `repositories/` | Acceso y modificación de datos. |
| `routes/` | Definición de endpoints y composición de dependencias. |
| `services/` | Lógica de negocio y validaciones. |
| `test/` | Pruebas automatizadas y fixtures. |
| `types/` | Tipos e interfaces de TypeScript. |
| `validation/` | Esquemas Zod para validar datos de entrada. |

El flujo habitual de una solicitud HTTP en el módulo de refugios es el siguiente:

```mermaid
flowchart LR
    A[Cliente HTTP] --> B[Routes]
    B --> C[Controller]
    C --> D[Service]
    D --> E[Repository]
    E --> F[Datos en memoria]
    D --> G[Esquemas Zod]
    G -. DTO validado .-> D
    C -->|next error| H[Error Handler]
    H --> I[Respuesta HTTP de error]
```

Aplicamos los principios de responsabilidad única (SRP) e inversión de dependencias (DIP), utilizando inyección de dependencias mediante constructores.

Esta separación permite probar las capas de manera independiente y facilita la futura sustitución del repositorio mock por una implementación con persistencia real.

Ambos módulos utilizan controladores, servicios, interfaces y repositorios mock. Animales utiliza validaciones manuales y consulta el refugio asociado mediante operaciones de lectura de su interfaz. Sus DTOs formales y esquemas Zod quedan pendientes de HDS-50.

Para conocer en detalle las responsabilidades, los flujos de datos, los principios de diseño y las convenciones de desarrollo, consultar [Arquitectura backend](docs/arquitectura-backend.md).

## Control de versiones

Utilizamos Git y GitHub para trabajar en equipo y Jira para
organizar y realizar el seguimiento de las tareas.

Trabajamos con las siguientes ramas:

- `main`: versión estable del proyecto.
- `dev`: integración de los cambios.
- `release/v1`: preservación de la versión entregada del Prototipo V1.
- Ramas individuales por tarea: permiten identificar el trabajo de cada integrante.
- `feature/*`: nuevas funcionalidades y refactorizaciones.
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
| [Contratos de la API](docs/contratos-api.md) | Diseño inicial de la API y contrato vigente del módulo de refugios. |
| [Diagrama de entidad-relación](docs/DER-Huellas-del-S.png) | Diagrama de las tablas y sus relaciones. |
| [Modelo de base de datos](docs/modelo-base-de-datos.dbml) | Diseño de la base de datos en formato DBML. |
| [Arquitectura backend](docs/arquitectura-backend.md) | Arquitectura por capas, responsabilidades, principios de diseño y convenciones de desarrollo. |
| [Colección de Postman](docs/postman/) | Solicitudes HTTP para realizar pruebas manuales de la API. |

El documento de contratos conserva el diseño inicial de la API e incluye una sección actualizada con el contrato vigente del módulo de refugios.

La base de datos está diseñada, pero todavía no se encuentra
implementada en el proyecto.


## Evolución del proyecto

Nuestra intención es continuar desarrollando Huellas del Sur después de la entrega académica y convertirlo en una plataforma que pueda ser utilizada por refugios y adoptantes reales.

### Evolución posterior al Prototipo V1

Durante HDS-43 iniciamos la evolución arquitectónica del backend mediante las siguientes modificaciones:

- Separación del módulo de refugios en Controller, Service y Repository.
- Definición de una interfaz para el acceso a datos.
- Implementación de un repositorio mock.
- Aplicación de responsabilidad única (SRP).
- Aplicación de inversión de dependencias (DIP).
- Inyección de dependencias mediante constructores.
- Centralización de las validaciones.
- Incorporación de errores personalizados.
- Incorporación de 64 nuevas pruebas unitarias.
- Documentación de la arquitectura backend.
- Preservación del Prototipo V1 mediante la rama `release/v1`.

Estas modificaciones buscan mejorar la mantenibilidad, reducir el acoplamiento y facilitar la incorporación de persistencia real, conservando las funcionalidades y los contratos existentes de la API.

### Validaciones y DTOs — HDS-51

Durante HDS-51 continuamos la evolución del backend mediante las siguientes modificaciones:

- Incorporación de Zod como dependencia de producción.
- Definición de DTOs de alta, edición y filtros de refugios.
- Inferencia automática de tipos mediante `z.infer`.
- Sustitución de las validaciones manuales por esquemas Zod.
- Centralización del manejo de errores en `errorHandler.ts`.
- Adaptación de las pruebas unitarias del controlador.
- Eliminación de tipos redundantes.
- Incorporación de 35 nuevas pruebas unitarias.
- Conservación de los endpoints y contratos existentes de refugios.

Las verificaciones de ESLint, compilación y los 147 tests automatizados finalizaron correctamente.

### Testing y documentación de refugios — HDS-47

Durante HDS-47 realizamos una revisión de las pruebas automatizadas y de la documentación del módulo de refugios.

Las actividades incluyeron:

- Revisión de las pruebas unitarias del repositorio, servicio y controlador.
- Verificación de la utilización de repositorios simulados mediante inyección de dependencias.
- Revisión de las pruebas de integración con Supertest.
- Comprobación de las operaciones CRUD, filtros, paginación, validaciones y recursos inexistentes.
- Comparación de los contratos HTTP entre las ramas `release/v1` y `dev`.
- Verificación de que las 18 pruebas originales de integración de refugios se conservaron sin modificaciones.
- Ampliación de la documentación de SRP, DIP, Repository e inyección de dependencias mediante ejemplos de testing.
- Verificación de los 147 tests existentes, ESLint y compilación.

No fue necesario incorporar nuevas pruebas ni modificar el código de producción del backend, debido a que las pruebas existentes satisfacen los criterios de testing establecidos para esta tarea.

El detalle de la revisión se encuentra documentado en [Arquitectura backend](docs/arquitectura-backend.md).

### Refactorización de animales — HDS-42 y HDS-48

Continuamos la evolución del backend aplicando al módulo de Animales las convenciones arquitectónicas establecidas en Refugios:

- Separación en Controller, Service y Repository.
- Contrato de acceso a datos mediante `IAnimalRepository`.
- Inyección de dependencias mediante constructores y aplicación de SRP y DIP.
- Consulta de refugios mediante las operaciones de lectura de `IRefugioRepository`.
- Reutilización de los datos mock compartidos de Refugios.
- Conservación del CRUD, filtros, ordenamiento, paginación y contratos HTTP.
- Incorporación de 108 pruebas unitarias de repositorio, servicio y controlador.
- Actualización de la documentación arquitectónica.

Las verificaciones finalizaron con 255 de 255 tests aprobados en 11 archivos, ESLint sin errores y compilación exitosa. Todavía no incorporamos persistencia real ni los DTOs y esquemas Zod de Animales.

Para conocer las responsabilidades de las capas y la relación entre módulos, consultar [Arquitectura backend](docs/arquitectura-backend.md).

### Mejoras previstas

Para la versión definitiva tenemos previsto:

- Incorporar DTOs y esquemas Zod de Animales (HDS-50).
- Incorporar PostgreSQL mediante Supabase.
- Utilizar Sequelize para gestionar la base de datos.
- Implementar repositorios con persistencia real.
- Incorporar autenticación mediante Supabase Auth.
- Implementar autorización y permisos desde el backend.
- Gestionar usuarios, solicitudes y encuestas desde el backend.
- Incorporar almacenamiento de fotografías mediante Supabase Storage.
- Mejorar la seguridad y organización del código.
- Ampliar las pruebas automatizadas.
- Incorporar refugios reales.
- Realizar un lanzamiento público de la plataforma.

---

**Huellas del Sur — Grupo 13**

Conectamos huellas con hogares. 🐾