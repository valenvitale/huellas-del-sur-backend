# Arquitectura backend

## Índice

1. [Introducción](#1-introducción)
2. [Objetivos](#2-objetivos)
3. [Tecnologías](#3-tecnologías)
4. [Estructura del proyecto](#4-estructura-del-proyecto)
5. [Responsabilidades](#5-responsabilidades)
6. [Arquitectura por capas](#6-arquitectura-por-capas)
7. [Flujo de datos](#7-flujo-de-datos)
8. [Principios de diseño](#8-principios-de-diseño)
9. [Inyección de dependencias](#9-inyección-de-dependencias)
10. [Refactorización del módulo de refugios](#10-refactorización-del-módulo-de-refugios)
11. [Manejo de errores](#11-manejo-de-errores)
12. [Pruebas y calidad del código](#12-pruebas-y-calidad-del-código)
13. [Convenciones de desarrollo](#13-convenciones-de-desarrollo)
14. [Seguridad](#14-seguridad)
15. [Evolución de la arquitectura](#15-evolución-de-la-arquitectura)

## 1. Introducción

Este documento describe la arquitectura backend de Huellas del Sur, establecida durante la evolución del Prototipo V1 mediante la tarea HDS-43.

La arquitectura se basa en la separación de responsabilidades mediante capas, la inversión de dependencias, la inyección de dependencias y la utilización de interfaces para definir contratos de acceso a datos.

Durante HDS-43 aplicamos esta arquitectura al módulo de refugios, conservando los endpoints, los contratos de respuesta y las funcionalidades existentes.

El módulo de animales conserva por el momento su implementación anterior y será refactorizado progresivamente.

## 2. Objetivos

- Separar el procesamiento de solicitudes HTTP de la lógica de negocio.
- Separar la lógica de negocio del acceso a datos.
- Reducir el acoplamiento entre las distintas capas.
- Centralizar las validaciones.
- Evitar duplicaciones innecesarias.
- Facilitar las pruebas unitarias y de integración.
- Conservar los contratos existentes de la API.
- Facilitar la sustitución de los repositorios mock por repositorios con persistencia real.
- Mejorar la legibilidad y mantenibilidad del código.
- Preparar el backend para la incorporación de PostgreSQL y Sequelize.

## 3. Tecnologías

| Tecnología | Finalidad |
| --- | --- |
| Node.js | Entorno de ejecución del backend. |
| Express | Gestión de solicitudes HTTP, rutas y middlewares. |
| TypeScript | Tipado estático y definición de contratos. |
| CORS | Configuración de los orígenes permitidos. |
| TSX | Ejecución de TypeScript durante el desarrollo. |
| Vitest | Ejecución de pruebas automatizadas. |
| Supertest | Pruebas de integración de la API. |
| ESLint | Análisis estático y calidad del código. |
| Postman | Pruebas manuales de los endpoints. |
| Render | Despliegue del backend. |

Actualmente utilizamos datos simulados almacenados en memoria. PostgreSQL y Sequelize corresponden a etapas futuras del desarrollo.

## 4. Estructura del proyecto

```text
src/
├── assets/
├── controllers/
│   └── refugio.controller.ts
├── errors/
│   └── refugio.error.ts
├── interfaces/
│   └── refugio.repository.interface.ts
├── middlewares/
│   └── errorHandler.ts
├── mocks/
│   ├── animales.mock.ts
│   └── refugios.mock.ts
├── repositories/
│   └── refugio.mock.repository.ts
├── routes/
│   ├── animales.routes.ts
│   └── refugios.routes.ts
├── services/
│   └── refugio.service.ts
├── test/
│   ├── controllers/
│   ├── fixtures/
│   ├── repositories/
│   ├── routes/
│   └── services/
├── types/
├── app.ts
└── server.ts
```

La organización se basa en carpetas definidas según sus responsabilidades.

Esta estructura constituye una base para incorporar progresivamente nuevos módulos y mecanismos de persistencia.

## 5. Responsabilidades

| Carpeta o archivo | Responsabilidad |
| --- | --- |
| `assets/` | Recursos gráficos del proyecto. |
| `controllers/` | Procesamiento de solicitudes y construcción de respuestas HTTP. |
| `errors/` | Definición de errores personalizados. |
| `interfaces/` | Contratos entre componentes y capas. |
| `middlewares/` | Procesamiento transversal de solicitudes y gestión de errores. |
| `mocks/` | Datos simulados utilizados durante el desarrollo. |
| `repositories/` | Acceso, almacenamiento y modificación de datos. |
| `routes/` | Definición de endpoints y composición de dependencias. |
| `services/` | Lógica de negocio, validaciones y coordinación de operaciones. |
| `test/` | Pruebas automatizadas y fixtures. |
| `types/` | Tipos, interfaces y estructuras de datos. |
| `app.ts` | Configuración de la aplicación Express. |
| `server.ts` | Inicialización del servidor HTTP. |

## 6. Arquitectura por capas

### Routes

Las rutas definen los endpoints disponibles y los vinculan con los métodos correspondientes del controlador.

En el módulo de refugios también se encargan de crear las instancias necesarias y componer las dependencias.

En el módulo de refugios, las rutas no contienen directamente las validaciones, las reglas de negocio ni las operaciones de acceso a datos.

### Controller

Los controladores reciben las solicitudes HTTP, recuperan sus parámetros y ejecutan las operaciones del servicio correspondiente.

Sus responsabilidades incluyen:

- Procesar los parámetros de la solicitud.
- Enviar los datos recibidos al servicio.
- Construir las respuestas HTTP.
- Establecer los códigos de estado correspondientes.
- Traducir los errores conocidos.
- Delegar los errores inesperados al middleware global.

### Service

Los servicios contienen la lógica y las reglas de negocio de las funcionalidades.

Sus responsabilidades incluyen:

- Validar los datos de entrada.
- Validar parámetros de búsqueda, paginación y ordenamiento.
- Aplicar filtros.
- Ordenar y paginar resultados.
- Coordinar operaciones CRUD.
- Gestionar errores relacionados con las reglas de negocio.

Los servicios no dependen directamente de Express ni conocen los mecanismos concretos de almacenamiento de datos.

### Repository

Los repositorios encapsulan las operaciones de acceso a datos.

Sus responsabilidades incluyen:

- Recuperar registros.
- Buscar registros por identificador.
- Crear registros.
- Actualizar registros.
- Eliminar registros.
- Gestionar los identificadores según el mecanismo de persistencia.

Actualmente utilizamos un repositorio mock que trabaja con datos almacenados en memoria.

### Interfaces

Las interfaces establecen los contratos que deben respetar las implementaciones.

El servicio de refugios depende de `IRefugioRepository`, permitiendo utilizar diferentes implementaciones del repositorio sin modificar el contrato del servicio.

## 7. Flujo de datos

El flujo habitual de una solicitud HTTP en el módulo de refugios es el siguiente:

```mermaid
flowchart TD
    A[Cliente HTTP] --> B[Routes]
    B --> C[Controller]
    C --> D[Service]
    D --> E[Repository]
    E --> F[Datos en memoria]
    F --> E
    E --> D
    D --> C
    C --> G[Respuesta HTTP]
    G --> A
```

El cliente realiza una solicitud HTTP a la API.

La ruta correspondiente ejecuta el método del controlador, que obtiene los parámetros de la solicitud y delega la operación al servicio.

El servicio valida los datos y ejecuta las operaciones necesarias mediante el repositorio.

El resultado se devuelve al controlador, que construye la respuesta HTTP correspondiente.

### Flujo de creación de refugios

```mermaid
flowchart TD
    A[POST refugios] --> B[RefugioController]
    B --> C[RefugioService]
    C --> D{Datos válidos}
    D -->|No| E[RefugioError]
    E --> F[Respuesta 400]
    D -->|Sí| G[RefugioMockRepository]
    G --> H[Generar ID]
    H --> I[Guardar en memoria]
    I --> J[Devolver refugio]
    J --> K[Respuesta 201]
```

## 8. Principios de diseño

### Responsabilidad única (SRP)

Cada capa tiene una responsabilidad principal claramente definida.

Las rutas establecen los endpoints, los controladores gestionan las solicitudes y respuestas HTTP, los servicios contienen la lógica de negocio y los repositorios acceden a los datos.

### Inversión de dependencias (DIP)

Los servicios dependen de abstracciones y no directamente de implementaciones concretas.

`RefugioService` depende de `IRefugioRepository`, en lugar de depender directamente de `RefugioMockRepository`.

Esto permite sustituir la implementación del repositorio respetando su contrato.

### Inyección de dependencias (DI)

Las dependencias se proporcionan mediante los constructores de las clases.

Los servicios y controladores no necesitan crear internamente las instancias de sus dependencias.

### Encapsulamiento

Los detalles internos de implementación permanecen dentro de cada capa.

Por ejemplo, los métodos de validación del servicio de refugios son privados y se utilizan internamente durante las operaciones correspondientes.

### DRY

Centralizamos las validaciones de creación y actualización de refugios para evitar duplicaciones.

### Bajo acoplamiento y alta cohesión

Buscamos reducir las dependencias innecesarias entre componentes y agrupar las operaciones relacionadas con una misma responsabilidad.

### Testeabilidad

La separación de responsabilidades y la inyección de dependencias permiten probar los repositorios, servicios y controladores de manera independiente.

## 9. Inyección de dependencias

Durante HDS-43 utilizamos inyección de dependencias mediante constructores.

La composición de las dependencias del módulo de refugios se realiza en `refugios.routes.ts`.

```typescript
const repository = new RefugioMockRepository(refugiosMock);
const service = new RefugioService(repository);
const controller = new RefugioController(service);
```

El repositorio recibe los datos simulados.

El servicio recibe una implementación de `IRefugioRepository`.

El controlador recibe una instancia del servicio.

Finalmente, las rutas vinculan los endpoints con los métodos del controlador.

### Sustitución de implementaciones

```mermaid
flowchart TD
    A[RefugioService] --> B[IRefugioRepository]
    C[RefugioMockRepository] -. Implementa .-> B
    D[Repositorio PostgreSQL futuro] -. Implementaría .-> B
```

El contrato del repositorio define operaciones asíncronas mediante `Promise`, aunque actualmente los datos se almacenan en memoria.

Esta decisión facilita la incorporación futura de operaciones asíncronas de acceso a una base de datos.

La implementación futura deberá respetar los contratos existentes y podrá requerir adaptaciones para optimizar las consultas, los filtros y la paginación.

## 10. Refactorización del módulo de refugios

Antes de HDS-43, el archivo `refugios.routes.ts` concentraba la definición de endpoints, las validaciones, las operaciones de acceso a datos y la construcción de respuestas HTTP.

Durante la refactorización distribuimos estas responsabilidades entre las distintas capas.

| Archivo | Responsabilidad |
| --- | --- |
| `routes/refugios.routes.ts` | Endpoints y composición de dependencias. |
| `controllers/refugio.controller.ts` | Solicitudes y respuestas HTTP. |
| `services/refugio.service.ts` | Validaciones, filtros, ordenamiento, paginación y operaciones de negocio. |
| `interfaces/refugio.repository.interface.ts` | Contrato de acceso a datos. |
| `repositories/refugio.mock.repository.ts` | Implementación del acceso a datos en memoria. |
| `errors/refugio.error.ts` | Errores personalizados del módulo. |
| `mocks/refugios.mock.ts` | Datos iniciales simulados. |
| `types/Refugio.ts` | Entidades, datos de entrada, filtros y resultados paginados. |

### Contrato del repositorio

```typescript
export interface IRefugioRepository {
    listar(): Promise<Refugio[]>;

    obtenerPorId(id: string): Promise<Refugio | undefined>;

    crear(datos: RefugioInput): Promise<Refugio>;

    actualizar(
        id: string,
        datos: RefugioInput
    ): Promise<Refugio | undefined>;

    eliminar(id: string): Promise<boolean>;
}
```

### Endpoints conservados

| Método | Endpoint | Operación |
| --- | --- | --- |
| GET | `/api/v1/refugios` | Listar refugios. |
| GET | `/api/v1/refugios/:id` | Obtener un refugio. |
| POST | `/api/v1/refugios` | Crear un refugio. |
| PUT | `/api/v1/refugios/:id` | Actualizar un refugio. |
| DELETE | `/api/v1/refugios/:id` | Eliminar un refugio. |

La refactorización conserva las operaciones CRUD, los filtros por nombre y localidad, el ordenamiento, la paginación y las estructuras de respuesta existentes.

No incorporamos nuevas funcionalidades ni modificamos intencionalmente los contratos de la API durante esta etapa.

## 11. Manejo de errores

El servicio de refugios utiliza una clase de error personalizada denominada `RefugioError`.

Esta clase permite identificar errores de validación y recursos inexistentes sin depender directamente de los códigos HTTP.

El controlador traduce estos errores a las respuestas correspondientes.

| Tipo de error | Código HTTP | Descripción |
| --- | ---: | --- |
| `VALIDACION` | 400 | Datos o parámetros inválidos. |
| `NO_ENCONTRADO` | 404 | Refugio inexistente. |
| Error inesperado | 500 | Error interno gestionado por el middleware global. |

Los errores inesperados se delegan mediante `next(error)` al middleware `errorHandler.ts`.

Conservamos la estructura general de respuesta de la API:

```json
{
    "msg": "Mensaje de respuesta",
    "code": 400,
    "data": null
}
```

En las operaciones de actualización se comprueba primero la existencia del refugio y posteriormente se validan los datos recibidos, conservando el comportamiento original.

## 12. Pruebas y calidad del código

Utilizamos Vitest, Supertest y ESLint para verificar el comportamiento de las funcionalidades y mantener la calidad del código.

### Pruebas unitarias

Las pruebas unitarias verifican las responsabilidades de cada capa de manera independiente.

| Capa | Estrategia |
| --- | --- |
| Repository | Instancias independientes con datos de prueba. |
| Service | Repositorio simulado mediante `vi.fn()`. |
| Controller | Métodos del servicio simulados mediante `vi.spyOn()` y objetos HTTP simulados. |

### Pruebas de integración

Utilizamos Supertest para realizar solicitudes HTTP sobre la aplicación Express y verificar el funcionamiento conjunto de las capas.

Las pruebas existentes del Prototipo V1 fueron conservadas durante la refactorización.

### Pruebas incorporadas durante HDS-43

| Archivo | Cantidad de tests |
| --- | ---: |
| `refugio.mock.repository.test.ts` | 13 |
| `refugio.service.test.ts` | 34 |
| `refugio.controller.test.ts` | 17 |
| **Total** | **64** |

### Estado del testing

| Indicador | Resultado |
| --- | ---: |
| Tests del Prototipo V1 | 48 |
| Tests incorporados durante HDS-43 | 64 |
| Tests aprobados | 112 de 112 |
| Archivos de pruebas aprobados | 6 de 6 |
| ESLint | Sin errores |
| Build | Exitoso |

### Fixtures

Los fixtures permiten reutilizar datos de prueba y mantener conjuntos de datos controlados.

Actualmente utilizamos `src/test/fixtures/refugios.ts` para las pruebas del repositorio, servicio y controlador.

### Verificaciones

```bash
npm test
npm run lint
npm run build
```

Al finalizar la refactorización del módulo de refugios, las tres verificaciones finalizaron correctamente.

### Pruebas funcionales manuales

También realizamos pruebas mediante Postman utilizando el backend local.

Verificamos:

- Listado de refugios.
- Filtros por nombre y localidad.
- Paginación.
- Ordenamiento.
- Consulta por identificador.
- Creación de refugios.
- Actualización de refugios.
- Eliminación de refugios.
- Respuestas de error 400.
- Respuestas de error 404.
- Listado de animales.

Las 12 verificaciones manuales realizadas finalizaron correctamente.

La cantidad de pruebas aprobadas no garantiza la ausencia de errores ni reemplaza futuras pruebas de persistencia, seguridad y rendimiento.

## 13. Convenciones de desarrollo

Para las próximas funcionalidades tendremos en cuenta los siguientes criterios:

- Mantener responsabilidades claramente definidas.
- Utilizar nombres descriptivos y coherentes.
- Mantener el tipado de TypeScript.
- Evitar incorporar lógica de negocio directamente en las rutas.
- Evitar el acceso directo a los datos desde los controladores.
- Utilizar interfaces para definir contratos de acceso a datos.
- Proporcionar las dependencias mediante constructores cuando corresponda.
- Centralizar las validaciones y evitar duplicaciones.
- Mantener respuestas HTTP coherentes.
- Incorporar pruebas unitarias para las nuevas capas.
- Incorporar pruebas de integración para los endpoints.
- Ejecutar tests, lint y build antes de integrar cambios.
- Relacionar ramas, commits y pull requests con las tareas de Jira.
- Realizar revisiones de código entre los integrantes del equipo.

Evitaremos incorporar patrones o abstracciones que no aporten beneficios concretos al proyecto.

## 14. Seguridad

La arquitectura por capas facilita la incorporación progresiva de mecanismos de seguridad.

Sin embargo, la separación de responsabilidades no garantiza por sí misma que la aplicación sea segura.

Actualmente el backend utiliza datos simulados y no cuenta con mecanismos reales de autenticación y autorización.

Para la versión definitiva será necesario incorporar:

- Autenticación real.
- Autorización basada en roles y pertenencia de recursos.
- Fortalecimiento y ampliación de las validaciones de entradas del lado del servidor.
- Gestión segura de variables de entorno.
- Protección de credenciales.
- Configuración segura de CORS.
- Prevención de vulnerabilidades.
- Registro y gestión segura de errores.
- Pruebas de seguridad.

Los controles de permisos implementados en el frontend no reemplazan la autorización del lado del servidor.

El prototipo no está destinado al tratamiento de datos personales reales.

## 15. Evolución de la arquitectura

La arquitectura implementada durante HDS-43 constituye una base para continuar desarrollando el backend de Huellas del Sur.

Contemplamos las siguientes mejoras futuras:

- Aplicar progresivamente la arquitectura por capas al módulo de animales.
- Incorporar los módulos de usuarios, solicitudes y encuestas.
- Incorporar PostgreSQL mediante Supabase.
- Utilizar Sequelize para gestionar modelos, relaciones y consultas.
- Implementar repositorios con persistencia real.
- Incorporar migraciones y restricciones de integridad.
- Optimizar los filtros, el ordenamiento y la paginación mediante consultas a la base de datos.
- Evaluar mecanismos de validación mediante Zod.
- Incorporar autenticación mediante Supabase Auth.
- Implementar autorización del lado del servidor.
- Incorporar almacenamiento de fotografías mediante Supabase Storage.
- Ampliar las pruebas de integración, persistencia y seguridad.
- Automatizar las verificaciones mediante integración continua.

La arquitectura evolucionará progresivamente según las necesidades del proyecto, priorizando la simplicidad, la mantenibilidad y la seguridad.

---

**Huellas del Sur — Grupo 13**

Valentina Vitale Haag y Alesio Fabián Cragno.

*Conectamos huellas con hogares.*