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
10. [Refactorización de los módulos](#10-refactorización-de-los-módulos)
11. [Manejo de errores](#11-manejo-de-errores)
12. [Pruebas y calidad del código](#12-pruebas-y-calidad-del-código)
13. [Convenciones de desarrollo](#13-convenciones-de-desarrollo)
14. [Seguridad](#14-seguridad)
15. [Evolución de la arquitectura](#15-evolución-de-la-arquitectura)

## 1. Introducción

Este documento describe la arquitectura backend de Huellas del Sur, establecida durante la evolución del Prototipo V1 mediante la tarea HDS-43.

La arquitectura se basa en la separación de responsabilidades mediante capas, la inversión de dependencias, la inyección de dependencias y la utilización de interfaces para definir contratos de acceso a datos.

Durante HDS-43 aplicamos esta arquitectura al módulo de refugios, conservando los endpoints, los contratos de respuesta y las funcionalidades existentes.

Durante HDS-51 ampliamos la arquitectura del módulo de refugios mediante la incorporación de DTOs, esquemas de validación Zod y la centralización de sus errores en el middleware global.

Durante HDS-42 aplicamos la misma arquitectura por capas al módulo de animales, conservando los endpoints y el comportamiento del prototipo. En HDS-48 documentamos esta incorporación. Los DTOs formales y los esquemas Zod de animales quedan pendientes de HDS-50.

Durante HDS-108 incorporamos mecanismos transversales de seguridad HTTP mediante Helmet, CORS restrictivo, limitación de solicitudes, configuración del proxy inverso y sanitización de errores. También incorporamos pruebas automatizadas de seguridad y realizamos una auditoría de las dependencias del proyecto.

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
- Centralizar los mecanismos de seguridad HTTP.
- Limitar el abuso de los endpoints mediante restricciones de solicitudes.
- Evitar la exposición de información sensible en logs y respuestas HTTP.
- Facilitar las pruebas automatizadas de seguridad.
- Mantener una revisión periódica de las dependencias.

## 3. Tecnologías

| Tecnología | Finalidad |
| --- | --- |
| Node.js | Entorno de ejecución del backend. |
| Express | Gestión de solicitudes HTTP, rutas y middlewares. |
| TypeScript | Tipado estático y definición de contratos. |
| Zod | Validación de datos durante la ejecución e inferencia de DTOs. |
| CORS | Restricción de los orígenes, métodos y cabeceras permitidos en solicitudes CORS. |
| Helmet | Configuración de cabeceras HTTP de seguridad. |
| Express Rate Limit | Limitación de solicitudes por IP, recurso y tipo de operación. |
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
│   ├── animal.controller.ts
│   └── refugio.controller.ts
├── dtos/
│   └── refugio.dto.ts
├── errors/
│   ├── animal.error.ts
│   └── refugio.error.ts
├── interfaces/
│   ├── animal.repository.interface.ts
│   └── refugio.repository.interface.ts
├── middlewares/
│   ├── errorHandler.ts
│   └── rateLimiter.ts
├── mocks/
│   ├── animales.mock.ts
│   └── refugios.mock.ts
├── repositories/
│   ├── animal.mock.repository.ts
│   └── refugio.mock.repository.ts
├── routes/
│   ├── animales.routes.ts
│   └── refugios.routes.ts
├── services/
│   ├── animal.service.ts
│   └── refugio.service.ts
├── test/
│   ├── controllers/
│   ├── fixtures/
│   ├── middlewares/
│   │   └── errorHandler.test.ts
│   ├── repositories/
│   ├── routes/
│   │   ├── animales.test.ts
│   │   ├── health.test.ts
│   │   ├── refugios.test.ts
│   │   └── security.test.ts
│   ├── services/
│   └── validation/
├── types/
├── validation/
│   └── refugio.schema.ts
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
| `dtos/` | Definición de contratos de entrada inferidos mediante Zod. |
| `errors/` | Definición de errores personalizados. |
| `interfaces/` | Contratos entre componentes y capas. |
| `middlewares/` | Procesamiento transversal de solicitudes, limitación de solicitudes y manejo seguro de errores. |
| `mocks/` | Datos simulados utilizados durante el desarrollo. |
| `repositories/` | Acceso, almacenamiento y modificación de datos. |
| `routes/` | Definición de endpoints y composición de dependencias. |
| `services/` | Lógica de negocio, validaciones y coordinación de operaciones. |
| `test/` | Pruebas automatizadas y fixtures. |
| `types/` | Tipos, interfaces y estructuras de datos. |
| `validation/` | Esquemas de validación de datos y parámetros. |
| `app.ts` | Creación y configuración de instancias de Express, middlewares de seguridad, rutas y manejo global de errores. |
| `server.ts` | Inicialización del servidor HTTP. |

## 6. Arquitectura por capas

### Routes

Las rutas definen los endpoints disponibles y los vinculan con los métodos correspondientes del controlador.

En ambos módulos también se encargan de crear las instancias necesarias y componer las dependencias. Las rutas no contienen directamente las validaciones, las reglas de negocio ni las operaciones de acceso a datos.

### Controller

Los controladores reciben las solicitudes HTTP, recuperan sus parámetros y ejecutan las operaciones del servicio correspondiente.

Sus responsabilidades incluyen:

- Procesar los parámetros de la solicitud.
- Enviar los datos recibidos al servicio.
- Construir las respuestas HTTP.
- Establecer los códigos de estado correspondientes.
- Gestionar los errores de acuerdo con el módulo: Refugios delega los errores mediante `next(error)`; Animales responde los errores de negocio conocidos y delega los inesperados al middleware global.

### Service

Los servicios contienen la lógica y las reglas de negocio de las funcionalidades.

Sus responsabilidades incluyen:

- Validar los datos de entrada y los parámetros de búsqueda, paginación y ordenamiento.
- Utilizar esquemas Zod y DTOs en Refugios y validaciones manuales con tipos internos en Animales hasta HDS-50.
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

Actualmente ambos módulos utilizan repositorios mock que trabajan con datos almacenados en memoria.

### Interfaces

Las interfaces establecen los contratos que deben respetar las implementaciones.

El servicio de refugios depende de `IRefugioRepository` y el de animales depende de `IAnimalRepository`. Animales también utiliza las operaciones de lectura necesarias de `IRefugioRepository`. Estas abstracciones permiten sustituir las implementaciones respetando sus contratos.

### DTOs

Los DTOs (Data Transfer Objects) definen la estructura de los datos de entrada utilizados por las operaciones del módulo de refugios.

Actualmente utilizamos:

| DTO | Responsabilidad |
| --- | --- |
| `CrearRefugioDTO` | Datos validados para crear un refugio. |
| `ActualizarRefugioDTO` | Datos validados para actualizar un refugio. |
| `FiltrosRefugioDTO` | Parámetros validados de búsqueda, paginación y ordenamiento. |

Los DTOs se infieren automáticamente mediante `z.infer` a partir de los esquemas Zod, evitando mantener definiciones duplicadas.

### Validation

Los esquemas Zod se encuentran en `src/validation/refugio.schema.ts`.

El servicio utiliza `safeParse()` para validar los datos recibidos antes de ejecutar las operaciones correspondientes.

Cuando los datos son inválidos, el servicio genera un `RefugioError` de tipo `VALIDACION`.

Las operaciones de alta y edición comparten las mismas reglas de validación, debido a que la actualización mediante PUT requiere todos los campos obligatorios.

El tipo `RefugioInput` se conserva como contrato interno del repositorio, evitando que esta capa dependa directamente de los DTOs de la API.

## 7. Flujo de datos

El flujo habitual de una solicitud HTTP en el módulo de refugios es el siguiente:

```mermaid
flowchart TD
    A[Cliente HTTP] --> B[Routes]
    B --> C[Controller]
    C --> D[Service]
    D --> E[Repository]
    D --> H[Esquemas Zod]
    H -. DTO validado .-> D
    E --> F[Datos en memoria]
    F --> E
    E --> D
    D --> C
    C --> G[Respuesta HTTP]
    G --> A
    C -->|next error| I[Error Handler]
    I --> G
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
    C --> D[crearRefugioSchema]
    D --> E{Datos válidos}
    E -->|No| F[RefugioError]
    F --> G[Controller]
    G -->|next error| H[Error Handler]
    H --> I[Respuesta 400]
    E -->|Sí| J[CrearRefugioDTO]
    J --> K[RefugioMockRepository]
    K --> L[Generar ID]
    L --> M[Guardar en memoria]
    M --> N[Devolver refugio]
    N --> O[Respuesta 201]
```

### Flujo de seguridad HTTP — HDS-108

Durante HDS-108 incorporamos mecanismos de seguridad HTTP que se ejecutan antes de la lógica de negocio de los módulos.

El siguiente diagrama representa el flujo de una solicitud a los endpoints de animales y refugios:

```mermaid
flowchart TD
    A[Cliente HTTP] --> B[Helmet]
    B --> C[CORS]
    C --> D{Solicitud preflight}
    D -->|Si| E[Respuesta CORS 204]
    D -->|No| F[Rate limiting]
    F --> G{Limite superado}
    G -->|Si| H[Respuesta HTTP 429]
    G -->|No| I[Express JSON]
    I --> J[Routes]
    J --> K[Procesamiento de la solicitud]
    K --> L[Respuesta HTTP]
    I -->|Error| M[Error Handler]
    K -->|Error| M
    M --> N[Respuesta de error sanitizada]
```

Helmet incorpora las cabeceras HTTP de seguridad y CORS determina las cabeceras de autorización correspondientes al origen de la solicitud.

Las solicitudes preflight gestionadas por el middleware CORS finalizan antes de alcanzar los limitadores.

Los limitadores de solicitudes se ejecutan antes del procesamiento del cuerpo JSON en los endpoints de animales y refugios.

Esta organización permite rechazar solicitudes que exceden los límites establecidos antes de utilizar recursos para procesar sus datos.

La lógica de negocio permanece separada de los mecanismos de seguridad HTTP.

## 8. Principios de diseño

### Responsabilidad única (SRP)

Cada capa tiene una responsabilidad principal claramente definida.

Las rutas establecen los endpoints, los controladores gestionan las solicitudes y respuestas HTTP, los servicios contienen la lógica de negocio y los repositorios acceden a los datos.

### Inversión de dependencias (DIP)

Los servicios dependen de abstracciones y no directamente de implementaciones concretas.

`RefugioService` depende de `IRefugioRepository`, en lugar de depender directamente de `RefugioMockRepository`.

Esto permite sustituir la implementación del repositorio respetando su contrato.

### Segregación de interfaces (ISP)

En Animales utilizamos `Pick<IRefugioRepository, "listar" | "obtenerPorId">` para depender únicamente de las operaciones de lectura de refugios que necesita el servicio. No necesita conocer las operaciones de alta, edición ni eliminación de refugios.

### Inyección de dependencias (DI)

Las dependencias se proporcionan mediante los constructores de las clases.

Los servicios y controladores no necesitan crear internamente las instancias de sus dependencias.

### Encapsulamiento

Los detalles internos de implementación permanecen dentro de cada capa.

Por ejemplo, los métodos de validación del servicio de refugios son privados y se utilizan internamente durante las operaciones correspondientes.

### DRY

Centralizamos las validaciones mediante esquemas Zod y reutilizamos las reglas de creación y actualización de refugios.

La inferencia de DTOs mediante `z.infer` evita duplicar las definiciones de los datos de entrada.

En Refugios centralizamos el procesamiento de errores en el middleware global. En Animales reutilizamos las validaciones de alta y edición, la construcción del catálogo y el manejo de errores conocidos mediante métodos privados.

### Bajo acoplamiento y alta cohesión

Buscamos reducir las dependencias innecesarias entre componentes y agrupar las operaciones relacionadas con una misma responsabilidad.

### Testeabilidad

La separación de responsabilidades y la inyección de dependencias permiten probar los repositorios, servicios y controladores de manera independiente.

Durante HDS-108 incorporamos la función `crearApp()` para generar instancias independientes de la aplicación Express.

```typescript
const appTest = crearApp();
```

Cada instancia dispone de sus propios limitadores de solicitudes, evitando que los contadores utilizados durante una prueba afecten a otras pruebas.

La exportación predeterminada de la aplicación se conserva para mantener la compatibilidad con `server.ts` y las pruebas existentes.

Esta estrategia permite verificar los mecanismos de seguridad sin deshabilitarlos durante las pruebas automatizadas.

El aislamiento corresponde a los limitadores. Los datos mock de animales y refugios continúan siendo compartidos por las instancias.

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

### Sustitución de dependencias durante las pruebas

La inversión e inyección de dependencias permiten probar la lógica de negocio del servicio de refugios sin utilizar el repositorio concreto de la aplicación.

Durante las pruebas unitarias del servicio se utiliza una implementación simulada de `IRefugioRepository` mediante funciones de Vitest.

El siguiente ejemplo simplificado representa esta estrategia:

```typescript
const repositoryMock: IRefugioRepository = {
    listar: vi.fn(),
    obtenerPorId: vi.fn(),
    crear: vi.fn(),
    actualizar: vi.fn(),
    eliminar: vi.fn()
};

const service = new RefugioService(repositoryMock);
```

Este ejemplo permite identificar los principios y patrones aplicados:

- **SRP:** el servicio contiene la lógica de negocio y el repositorio se encarga del acceso a datos.
- **DIP:** el servicio depende de la interfaz `IRefugioRepository` y no de una implementación concreta.
- **Repository:** las operaciones de acceso a datos se encuentran encapsuladas detrás de un contrato.
- **Inyección de dependencias:** el repositorio se proporciona al servicio mediante su constructor.

La sustitución del repositorio permite controlar los resultados de las operaciones, simular recursos inexistentes y verificar las reglas de negocio de manera aislada.

Esta estrategia facilita la incorporación futura de repositorios con persistencia real sin acoplar directamente la lógica de negocio al mecanismo de almacenamiento.

## 10. Refactorización de los módulos

### Módulo de refugios — HDS-43

Antes de HDS-43, el archivo `refugios.routes.ts` concentraba la definición de endpoints, las validaciones, las operaciones de acceso a datos y la construcción de respuestas HTTP.

Durante la refactorización distribuimos estas responsabilidades entre las distintas capas.

| Archivo | Responsabilidad |
| --- | --- |
| `routes/refugios.routes.ts` | Endpoints y composición de dependencias. |
| `controllers/refugio.controller.ts` | Solicitudes y respuestas HTTP. |
| `services/refugio.service.ts` | Validaciones, filtros, ordenamiento, paginación y operaciones de negocio. |
| `dtos/refugio.dto.ts` | DTOs de alta, edición y filtros inferidos desde Zod. |
| `validation/refugio.schema.ts` | Esquemas de validación de datos y parámetros. |
| `interfaces/refugio.repository.interface.ts` | Contrato de acceso a datos. |
| `repositories/refugio.mock.repository.ts` | Implementación del acceso a datos en memoria. |
| `errors/refugio.error.ts` | Errores personalizados del módulo. |
| `middlewares/errorHandler.ts` | Procesamiento centralizado de errores HTTP. |
| `mocks/refugios.mock.ts` | Datos iniciales simulados. |
| `types/Refugio.ts` | Entidades, contratos internos del repositorio y resultados paginados. |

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

### Evolución mediante HDS-51

Durante HDS-51 sustituimos las validaciones manuales por esquemas Zod, incorporamos DTOs y centralizamos el manejo de errores.

La interfaz del repositorio y su implementación mock se conservaron sin modificaciones.

Los endpoints, códigos HTTP, mensajes y estructuras de respuesta existentes se mantuvieron durante la refactorización.

### Módulo de animales — HDS-42

Antes de HDS-42, `animales.routes.ts` concentraba las rutas, las validaciones, los filtros, la paginación, el acceso a los datos y la construcción de respuestas HTTP. Distribuimos estas responsabilidades siguiendo las convenciones del módulo de refugios.

| Archivo | Responsabilidad |
| --- | --- |
| `routes/animales.routes.ts` | Endpoints y composición de dependencias. |
| `controllers/animal.controller.ts` | Solicitudes, respuestas y manejo de errores conocidos. |
| `services/animal.service.ts` | Validaciones manuales, normalización, filtros, ordenamiento, paginación y construcción del catálogo. |
| `interfaces/animal.repository.interface.ts` | Contrato de acceso a datos. |
| `repositories/animal.mock.repository.ts` | Operaciones CRUD, identificadores y fechas en memoria. |
| `errors/animal.error.ts` | Errores de negocio del módulo. |
| `types/Animal.ts` | Entidad Animal, AnimalCatalogo, AnimalInput y AnimalesPaginados. |
| `mocks/animales.mock.ts` | Datos iniciales simulados. |

`AnimalInput` excluye el identificador y las fechas administradas por el repositorio mediante `Omit`. El servicio valida los datos recibidos y construye explícitamente los campos permitidos. Los DTOs formales y Zod corresponden a HDS-50.

#### Composición de dependencias

```typescript
const repository = new AnimalMockRepository(animalesMock);
const refugiosRepository = new RefugioMockRepository(refugiosMock);
const service = new AnimalService(repository, refugiosRepository);
const controller = new AnimalController(service);
```

`AnimalService` depende de `IAnimalRepository` y de `Pick<IRefugioRepository, "listar" | "obtenerPorId">`. El segundo contrato permite validar el refugio asociado, filtrar por localidad y construir la información del catálogo sin acceder directamente a los mocks.

```mermaid
flowchart TD
    A[Cliente HTTP] --> B[animales.routes.ts]
    B --> C[AnimalController]
    C --> D[AnimalService]
    D --> E[IAnimalRepository]
    F[AnimalMockRepository] -. Implementa .-> E
    F --> G[animalesMock]
    D --> H[Lecturas de IRefugioRepository]
    I[RefugioMockRepository] -. Implementa .-> H
    I --> J[refugiosMock]
    C -->|AnimalError| K[Respuesta 400 o 404]
    C -->|Error inesperado| L[Error Handler]
```

Ambos módulos utilizan el mismo arreglo `refugiosMock`. Aunque las instancias del repositorio son distintas, comparten la referencia de los datos en memoria. Los cambios realizados en Refugios se reflejan en el catálogo de Animales mientras se ejecuta la misma instancia del backend.

Si se elimina un refugio, los animales existentes conservan su identificador de refugio y su catálogo devuelve `refugio: null`. No se permite crear o actualizar un animal con un refugio inexistente.

#### Endpoints conservados

| Método | Endpoint | Operación |
| --- | --- | --- |
| GET | `/api/v1/animales` | Listar animales. |
| GET | `/api/v1/animales/:id` | Obtener un animal. |
| POST | `/api/v1/animales` | Crear un animal. |
| PUT | `/api/v1/animales/:id` | Actualizar un animal. |
| DELETE | `/api/v1/animales/:id` | Eliminar un animal. |

Conservamos los siete filtros, el ordenamiento por nombre, edad y fecha de creación, los valores predeterminados de paginación y el límite máximo de 100. El PUT conserva la exigencia de los campos obligatorios y el reemplazo de los valores opcionales omitidos.

La separación facilita incorporar persistencia real mediante Sequelize en HDS-57. En esa etapa habrá que adaptar el acceso a datos para realizar los filtros y la paginación mediante consultas y evitar consultas repetitivas de refugios asociados.

## 11. Manejo de errores

El servicio de refugios utiliza una clase de error personalizada denominada `RefugioError`.

Esta clase permite identificar errores de validación y recursos inexistentes sin depender directamente de los códigos HTTP.

El controlador delega los errores mediante `next(error)` al middleware global `errorHandler.ts`, que se encarga de traducirlos a las respuestas HTTP correspondientes.

| Tipo de error | Código HTTP | Descripción |
| --- | ---: | --- |
| `VALIDACION` | 400 | Datos o parámetros inválidos. |
| `NO_ENCONTRADO` | 404 | Animal o refugio inexistente, según el módulo. |
| Error inesperado | 500 | Error interno gestionado por el middleware global. |

En Animales, `AnimalError` representa los mismos dos tipos de error. El método privado `manejarError()` de `AnimalController` traduce sus errores conocidos a respuestas 400 y 404 y delega los inesperados mediante `next(error)`. No modificamos el middleware compartido durante HDS-42.

El middleware centraliza el procesamiento de los errores de Refugios y los errores inesperados que recibe.

Los errores de validación se traducen a respuestas HTTP 400 y los errores de recursos inexistentes a respuestas HTTP 404.

Los errores inesperados sin un código HTTP válido generan una respuesta HTTP 500 con un mensaje genérico.

Durante HDS-108 reforzamos el middleware global de errores para evitar la exposición de información sensible.

Los errores de dominio controlados mediante `RefugioError` conservan sus mensajes y códigos HTTP correspondientes.

Los demás errores HTTP se procesan mediante mensajes seguros:

| Código HTTP | Mensaje |
| --- | --- |
| 400 | Solicitud inválida |
| 401 | No autorizado |
| 403 | Acceso denegado |
| 404 | Recurso no encontrado |
| 413 | Solicitud demasiado grande |
| 429 | Demasiadas solicitudes |
| Otros errores 4xx | Error en la solicitud |
| Errores 5xx | Error interno del servidor |

Los errores de servidor se registran utilizando únicamente un mensaje genérico y el código HTTP correspondiente.

```typescript
console.error("Error interno del servidor", {
    status
});
```

No se registran objetos de error completos, mensajes internos, stack traces, contraseñas ni tokens mediante este middleware.

Los mensajes internos de errores inesperados tampoco se devuelven al cliente.

Conservamos la estructura general de respuesta de la API:

```json
{
    "msg": "Mensaje de respuesta",
    "code": 400,
    "data": null
}
```

En las operaciones de actualización se comprueba primero la existencia del animal o refugio y posteriormente se validan los datos recibidos, conservando la prioridad del error 404 del comportamiento original.

## 12. Pruebas y calidad del código

Utilizamos Vitest, Supertest y ESLint para verificar el comportamiento de las funcionalidades y mantener la calidad del código.

### Pruebas unitarias

Las pruebas unitarias verifican las responsabilidades de cada capa de manera independiente.

| Capa | Estrategia |
| --- | --- |
| Repository | Instancias independientes con datos de prueba. |
| Service | Repositorio simulado mediante `vi.fn()`. |
| Controller | Métodos del servicio simulados mediante `vi.spyOn()` y objetos HTTP simulados. |
| Validation | Validación directa de los esquemas Zod mediante `parse()` y `safeParse()`. |
| Middleware | Simulación de objetos HTTP y verificación de respuestas de error. |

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

### Pruebas incorporadas durante HDS-51

| Archivo | Cantidad de tests |
| --- | ---: |
| `refugio.schema.test.ts` | 29 |
| `errorHandler.test.ts` | 6 |
| **Total** | **35** |

También adaptamos seis pruebas existentes del controlador para verificar la delegación de errores mediante `next(error)`.

### Revisión de pruebas de regresión durante HDS-47

Durante HDS-47 revisamos las pruebas unitarias y de integración existentes del módulo de refugios para verificar su adecuación a la arquitectura refactorizada.

| Archivo | Cantidad de tests | Cobertura principal |
| --- | ---: | --- |
| `refugio.mock.repository.test.ts` | 13 | Operaciones CRUD y acceso a datos en memoria. |
| `refugio.service.test.ts` | 34 | Lógica de negocio, validaciones y repositorios simulados. |
| `refugio.controller.test.ts` | 17 | Respuestas HTTP y delegación de errores. |
| `refugio.schema.test.ts` | 29 | Validación de datos y parámetros mediante Zod. |
| `errorHandler.test.ts` | 6 | Procesamiento centralizado de errores. |
| `refugios.test.ts` | 18 | Integración de endpoints mediante Supertest. |
| **Total de pruebas relacionadas** | **117** | |

Verificamos que las pruebas existentes cubren los criterios de testing establecidos para HDS-47, por lo que no fue necesario incorporar nuevos casos en el backend.

También comprobamos mediante Git que el archivo `src/test/routes/refugios.test.ts` no presenta modificaciones respecto de la rama `release/v1`.

La comparación entre las implementaciones de `release/v1` y `dev` permitió verificar la conservación de los endpoints, códigos HTTP, estructuras de respuesta, filtros, ordenamiento, paginación y reglas de validación revisadas.

Las pruebas existentes finalizaron correctamente, con un total de 147 tests aprobados distribuidos en 8 archivos de pruebas.

Esta revisión aporta evidencia de compatibilidad con el Prototipo V1, sin garantizar la ausencia de regresiones en comportamientos no cubiertos por las pruebas. La centralización de errores inesperados puede modificar respuestas fuera de los casos de negocio revisados.

### Pruebas incorporadas durante HDS-42

| Archivo | Cantidad de tests |
| --- | ---: |
| `animal.mock.repository.test.ts` | 9 |
| `animal.service.test.ts` | 84 |
| `animal.controller.test.ts` | 15 |
| **Total** | **108** |

Las pruebas comprueban las operaciones CRUD, los filtros, el ordenamiento, la paginación, las validaciones, los campos opcionales, la generación de identificadores y fechas y los códigos HTTP. También verifican la colaboración entre Animales y Refugios mediante dos repositorios que comparten datos de prueba.

Se ejecutó la suite existente junto con las nuevas pruebas. La revisión específica de integración y regresión de Animales corresponde a HDS-46.

### Pruebas incorporadas durante HDS-108

Durante HDS-108 incorporamos pruebas automatizadas para verificar los mecanismos de seguridad HTTP y la protección de datos sensibles.

| Archivo | Nuevos tests | Cobertura principal |
| --- | ---: | --- |
| `security.test.ts` | 3 | Cabeceras de seguridad mediante Helmet. |
| `security.test.ts` | 5 | Orígenes autorizados, preflight y configuración CORS. |
| `security.test.ts` | 6 | Rate limiting e independencia de los contadores. |
| `errorHandler.test.ts` | 4 | Sanitización de logs y respuestas HTTP. |
| **Total** | **18** | |

Las pruebas de rate limiting verifican:

- El límite compartido de los endpoints de salud.
- El límite de solicitudes de lectura de refugios.
- El límite de solicitudes de escritura de animales.
- La independencia entre los limitadores de animales y refugios.
- La independencia entre las operaciones de lectura y escritura.
- Las respuestas HTTP 429 al superar los límites establecidos.

Para las pruebas de rate limiting utilizamos instancias independientes generadas mediante `crearApp()`.

Las pruebas del middleware de errores verifican que los datos sensibles ficticios utilizados durante las pruebas no aparezcan en los logs ni en las respuestas HTTP.

Para ejecutar específicamente las pruebas de seguridad:

```bash
npm test -- src/test/routes/security.test.ts
npm test -- src/test/middlewares/errorHandler.test.ts
```

Las 18 nuevas pruebas finalizaron correctamente, conservando las 147 pruebas anteriores.


### Estado del testing

| Indicador | Resultado |
| --- | ---: |
| Tests del Prototipo V1 | 48 |
| Tests incorporados durante HDS-43 | 64 |
| Tests incorporados durante HDS-51 | 35 |
| Tests incorporados durante HDS-42 | 108 |
| Tests incorporados durante HDS-108 | 18 |
| Total de tests esperados tras la integración | 273 |
| Total de archivos de pruebas esperados | 12 |
| ESLint | Sin errores |
| Build | Exitoso |
| Vulnerabilidades detectadas mediante npm audit | 0 |

### Fixtures

Los fixtures permiten reutilizar datos de prueba y mantener conjuntos de datos controlados.

Actualmente utilizamos `src/test/fixtures/refugios.ts` y `src/test/fixtures/animales.ts` para preparar datos de prueba. Los repositorios reciben copias independientes mediante `structuredClone()` para evitar modificar los datos originales. Las pruebas de fechas del repositorio de animales utilizan relojes simulados.

### Verificaciones

```bash
npm test
npm run lint
npm run build
npm audit
npm audit --omit=dev
```

Al finalizar las refactorizaciones de Refugios y Animales, las tres verificaciones finalizaron correctamente. Los resultados de HDS-42 fueron 255 tests aprobados, ESLint sin errores y compilación exitosa.

Durante HDS-108 volvimos a ejecutar las verificaciones de pruebas automatizadas, análisis estático y compilación, con resultados satisfactorios.

La auditoría de dependencias también finalizó con cero vulnerabilidades detectadas.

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
- Evitar registrar credenciales, tokens, datos personales y objetos de error completos.
- Utilizar mensajes seguros para errores HTTP inesperados.
- Revisar los mecanismos de seguridad al incorporar nuevos endpoints.
- Configurar los orígenes autorizados mediante variables de entorno.
- Revisar periódicamente las dependencias mediante npm audit.
- Evaluar las actualizaciones de dependencias antes de aplicarlas.
- Ejecutar las pruebas automatizadas de seguridad antes de integrar cambios.

Evitaremos incorporar patrones o abstracciones que no aporten beneficios concretos al proyecto.

## 14. Seguridad

La arquitectura por capas facilita la incorporación progresiva de mecanismos de seguridad.

Sin embargo, la separación de responsabilidades no garantiza por sí misma que la aplicación sea segura.

Actualmente el backend utiliza datos simulados y no cuenta con mecanismos reales de autenticación y autorización.

Durante HDS-51 incorporamos validaciones de entrada mediante Zod en el módulo de refugios y centralizamos el procesamiento de errores.

Durante HDS-108 reforzamos la configuración HTTP, incorporamos mecanismos de limitación de solicitudes, protegimos los mensajes de error y realizamos una auditoría de las dependencias.

### Cabeceras HTTP de seguridad

Utilizamos Helmet como middleware global de Express.

Sus responsabilidades incluyen:

- Incorporar cabeceras HTTP de seguridad.
- Reducir la exposición de información sobre el servidor.
- Mitigar determinados riesgos asociados al procesamiento de contenido por parte de los navegadores.
- Incorporar protecciones también en las respuestas de error.

### Configuración restrictiva de CORS

Los orígenes permitidos se configuran mediante la variable de entorno `CORS_ORIGIN`.

La configuración establece:

| Propiedad | Valor |
| --- | --- |
| Orígenes | Lista definida mediante CORS_ORIGIN |
| Métodos | GET, HEAD, POST, PUT, DELETE y OPTIONS |
| Cabeceras | Content-Type y Authorization |
| Credenciales CORS | Deshabilitadas |
| Caché de preflight | 600 segundos |

CORS controla el acceso del navegador a las respuestas de la API y no reemplaza la autenticación ni la autorización.

### Limitación de solicitudes

Utilizamos express-rate-limit para establecer límites por IP, recurso y tipo de operación.

Los limitadores se encuentran definidos en `src/middlewares/rateLimiter.ts`.

| Recurso | Métodos | Solicitudes por minuto |
| --- | --- | ---: |
| Health | GET y HEAD | 120 |
| Refugios | GET y HEAD | 100 |
| Refugios | POST, PUT y DELETE | 20 |
| Animales | GET y HEAD | 100 |
| Animales | POST, PUT y DELETE | 20 |

Los endpoints `/api/health` y `/api/v1/health` comparten un mismo limitador.

Los recursos de animales y refugios poseen limitadores independientes para las operaciones de lectura y escritura.

Las solicitudes que superan los límites establecidos reciben una respuesta HTTP 429.

Los contadores se almacenan en memoria, se reinician al reiniciar el servidor y no se comparten entre diferentes instancias de la aplicación.

Los límites actuales constituyen una configuración inicial y podrán ajustarse según las necesidades del proyecto.

### Configuración del proxy inverso

La variable `TRUST_PROXY_HOPS` permite configurar la cantidad de saltos de proxy inverso en los que Express confía.

En desarrollo local se utiliza el valor predeterminado 0.

En producción, esta configuración debe ajustarse a la infraestructura de despliegue para evitar que distintos clientes compartan incorrectamente el mismo límite de solicitudes o puedan manipular su IP aparente.

La configuración efectiva del proxy inverso en Render queda pendiente de validación.

### Protección de datos sensibles

Durante HDS-108 revisamos las llamadas a los métodos de consola presentes en el código fuente.

Conservamos el mensaje informativo de inicialización del servidor.

Modificamos el middleware global de errores para evitar registrar objetos de error completos o devolver mensajes internos de errores inesperados.

Los errores de servidor se registran mediante un mensaje genérico y su código HTTP.

### Auditoría de dependencias

Utilizamos npm audit para identificar vulnerabilidades conocidas en las dependencias del proyecto.

Durante HDS-108 detectamos una vulnerabilidad de severidad baja en minimatch, una dependencia indirecta de las herramientas de desarrollo.

Actualizamos minimatch de la versión 11.0.9 a la versión 11.0.13 mediante npm audit fix, sin utilizar --force.

La auditoría final del backend no detectó vulnerabilidades.

También revisamos el estado de Dependabot y CodeQL en GitHub.

Dependabot se encuentra deshabilitado y CodeQL no está configurado. No se ejecutaron análisis mediante estas herramientas.

Su habilitación requiere una revisión de disponibilidad y permisos del repositorio.

### Limitaciones y mejoras pendientes

Los mecanismos incorporados mejoran la seguridad del prototipo, pero no garantizan por sí mismos la seguridad integral de la aplicación.

Para la versión definitiva será necesario incorporar o continuar fortaleciendo:

- Autenticación real.
- Autorización basada en roles y pertenencia de recursos.
- Validaciones de entradas en todos los módulos del servidor.
- Gestión segura de variables de entorno.
- Protección de credenciales.
- Revisión periódica de la configuración de CORS.
- Ajuste de los límites de solicitudes según los nuevos endpoints.
- Validación de la configuración del proxy inverso en producción.
- Almacenamiento compartido de los contadores si se utilizan múltiples instancias.
- Revisión periódica de vulnerabilidades y dependencias.
- Registro y gestión segura de errores.
- Ampliación de las pruebas de seguridad.
- Evaluación de la incorporación de Dependabot y CodeQL.

Los controles de permisos implementados en el frontend no reemplazan la autorización del lado del servidor.

El prototipo no está destinado al tratamiento de datos personales reales.

Las protecciones incorporadas durante HDS-108 fueron verificadas mediante pruebas automatizadas locales. Su funcionamiento efectivo en producción queda pendiente del despliegue y la validación correspondiente.

Para consultar las evidencias y el detalle de la auditoría, ver [Seguridad HTTP](seguridad-http.md).

## 15. Evolución de la arquitectura

La arquitectura implementada durante HDS-43, ampliada mediante HDS-51, revisada durante HDS-47, aplicada al módulo de animales durante HDS-42, documentada mediante HDS-48 y reforzada mediante los mecanismos de seguridad HTTP de HDS-108 constituye una base para continuar desarrollando el backend de Huellas del Sur.

Contemplamos las siguientes mejoras futuras:

- Incorporar DTOs y esquemas Zod de Animales (HDS-50).
- Incorporar los módulos de usuarios, solicitudes y encuestas.
- Incorporar PostgreSQL mediante Supabase.
- Utilizar Sequelize para gestionar modelos, relaciones y consultas.
- Implementar repositorios con persistencia real.
- Incorporar migraciones y restricciones de integridad.
- Optimizar los filtros, el ordenamiento y la paginación mediante consultas a la base de datos.
- Extender progresivamente los esquemas Zod y los DTOs a los demás módulos del backend.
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