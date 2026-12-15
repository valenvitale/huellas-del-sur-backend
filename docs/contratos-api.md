# Huellas del Sur — Contratos de API

## 1. Introducción

Este documento define los contratos de comunicación entre
el frontend y el backend de Huellas del Sur.

La API utilizará arquitectura REST y respuestas JSON.

En el prototipo V1, las operaciones se simularán mediante
mocks, sin utilizar una base de datos persistente.

Las secciones 1 a 6 corresponden al diseño inicial de los contratos de la API.

La sección 7 documenta el contrato vigente del módulo de refugios después de las refactorizaciones realizadas durante HDS-43 y HDS-51.

La sección 8 documenta las protecciones HTTP transversales incorporadas durante HDS-108.

En caso de diferencias con el diseño inicial, la sección 7 representa el contrato funcional de refugios y la sección 8 complementa dicho contrato con las reglas de seguridad HTTP vigentes en el código.

**URL base:** `/api`

## 2. Endpoints REST

Los endpoints permitirán consultar, crear, modificar
y eliminar registros.

### 2.1 Refugios

| Método | Endpoint | Descripción |
| --- | --- | --- |
| GET | /api/refugios | Listar refugios |
| GET | /api/refugios/:id | Obtener refugio por ID |
| POST | /api/refugios | Crear refugio |
| PUT | /api/refugios/:id | Reemplazar refugio |
| PATCH | /api/refugios/:id | Modificar parcialmente |
| DELETE | /api/refugios/:id | Eliminar refugio |

**Ejemplo POST — Request Body:**

```json
{
  "nombre": "Patitas Felices",
  "direccion": "Bahía Blanca",
  "telefono": "2911234567",
  "descripcion": "Refugio dedicado al rescate de animales",
  "estado": "activo"
}
```

Campos obligatorios: nombre, direccion, telefono,
descripcion y estado.

Campo opcional: email.

El backend genera automáticamente el id.

Para PUT se envían todos los campos obligatorios.
Para PATCH se envían solamente los campos a modificar.
El id se indica en la URL y no se modifica.

DELETE no requiere cuerpo JSON.

### 2.2 Animales

| Método | Endpoint | Descripción |
| --- | --- | --- |
| GET | /api/animales | Listar animales |
| GET | /api/animales/:id | Obtener animal por ID |
| POST | /api/animales | Crear animal |
| PUT | /api/animales/:id | Reemplazar animal |
| PATCH | /api/animales/:id | Modificar parcialmente |
| DELETE | /api/animales/:id | Eliminar animal |

**Ejemplo POST — Request Body:**

```json
{
  "refugioId": "1",
  "nombre": "Luna",
  "especie": "perro",
  "edad": 2,
  "sexo": "hembra",
  "tamanio": "mediano",
  "descripcion": "Perra sociable",
  "estado": "disponible"
}
```

Campos obligatorios: refugioId, nombre, especie,
edad, sexo, tamanio, descripcion y estado.

Campos opcionales: raza e imagenUrl.

El backend genera id, fechaCreacion y
fechaActualizacion.

PUT requiere todos los campos obligatorios.
PATCH permite modificar campos individuales.

### 2.3 Otras entidades

Se definen los siguientes endpoints para las
demás entidades del prototipo.

| Entidad | Endpoint base | Métodos |
| --- | --- | --- |
| Usuarios | /api/usuarios | GET, POST, PUT, PATCH, DELETE |
| Solicitudes | /api/solicitudes | GET, POST, PUT, PATCH, DELETE |
| Encuestas | /api/encuestas | GET, POST, PUT, PATCH, DELETE |
| Preguntas | /api/preguntas | GET, POST, PUT, PATCH, DELETE |
| Respuestas | /api/respuestas | GET, POST, PUT, PATCH, DELETE |

Para cada entidad se utilizarán:

- GET /api/{entidad}: obtener listado.
- GET /api/{entidad}/:id: obtener por ID.
- POST /api/{entidad}: crear registro.
- PUT /api/{entidad}/:id: reemplazar registro.
- PATCH /api/{entidad}/:id: modificar parcialmente.
- DELETE /api/{entidad}/:id: eliminar registro.

### 2.4 Datos de las otras entidades

Los cuerpos JSON deberán respetar las interfaces
definidas en src/types/.

**Usuario:**

POST requiere nombre, telefono, email y rol.
refugioId es opcional según el rol.
El backend genera id.

**Solicitud:**

POST requiere usuarioId y animalId.
El backend genera id y asigna estado "pendiente".

**Encuesta:**

POST requiere titulo y estado.
El backend genera id.

**Pregunta:**

POST requiere encuestaId y contenido.
El backend genera id.

**Respuesta:**

POST requiere encuestaId, preguntaId,
usuarioId y contenido.
El backend genera id.

En todos los casos, PUT requiere los campos
obligatorios editables y PATCH permite enviar
solamente los campos que se desean modificar.

Los identificadores no se modifican.

## 3. Parámetros de consulta

Los endpoints de listado utilizarán los siguientes
parámetros opcionales:

| Parámetro | Tipo | Descripción |
| --- | --- | --- |
| page | number | Número de página |
| limit | number | Registros por página |
| sortBy | string | Campo de ordenamiento |
| order | string | asc o desc |
| search | string | Búsqueda por texto |

Valores predeterminados:

- page: 1
- limit: 10
- order: asc

page debe ser mayor o igual a 1.
limit debe estar entre 1 y 100.

**Filtros para Refugios:**

- estado: activo o inactivo.

sortBy permite: nombre, direccion o estado.

**Filtros para Animales:**

- especie
- sexo
- tamanio
- estado
- refugioId

sortBy permite: nombre, edad o fechaCreacion.

**Filtros para otras entidades:**

- Usuarios: rol.
- Solicitudes: usuarioId, animalId, estado.
- Encuestas: estado.
- Preguntas: encuestaId.
- Respuestas: encuestaId, preguntaId, usuarioId.

El valor de sortBy deberá corresponder a un campo
válido de la entidad consultada.

**Ejemplo:**

GET /api/refugios?page=1&limit=10&sortBy=nombre&order=asc&estado=activo

## 4. Respuestas de la API

### 4.1 Respuesta exitosa — GET por ID

Código HTTP: 200 OK.

```json
{
  "success": true,
  "data": {
    "id": "1",
    "nombre": "Patitas Felices",
    "direccion": "Bahía Blanca",
    "telefono": "2911234567",
    "descripcion": "Refugio dedicado al rescate de animales",
    "estado": "activo"
  }
}
```

### 4.2 Respuesta exitosa — GET listado

Código HTTP: 200 OK.

```json
{
  "success": true,
  "data": [
    {
      "id": "1",
      "nombre": "Patitas Felices",
      "direccion": "Bahía Blanca",
      "telefono": "2911234567",
      "descripcion": "Refugio dedicado al rescate de animales",
      "estado": "activo"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1
  }
}
```

### 4.3 Respuesta exitosa — POST

Código HTTP: 201 Created.

Devuelve el registro creado dentro de data,
incluyendo el id generado por el backend.

### 4.4 Respuesta exitosa — PUT y PATCH

Código HTTP: 200 OK.

Devuelven el registro completo actualizado
dentro de data.

### 4.5 Respuesta exitosa — DELETE

Código HTTP: 200 OK.

```json
{
  "success": true,
  "message": "Registro eliminado correctamente"
}
```

### 4.6 Respuesta de error

```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "No se encontró el recurso solicitado"
  }
}
```

### 4.7 Códigos HTTP

| Código | Descripción |
| --- | --- |
| 200 OK | Operación exitosa |
| 201 Created | Registro creado |
| 400 Bad Request | Datos o parámetros inválidos |
| 404 Not Found | Recurso inexistente |
| 409 Conflict | Conflicto con datos relacionados |
| 500 Internal Server Error | Error interno del servidor |

## 5. Modelos y relaciones

Las interfaces TypeScript se encuentran en src/types/.

Los identificadores serán de tipo string.

Las relaciones se establecen mediante identificadores:

| Campo | Relación |
| --- | --- |
| Animal.refugioId | Refugio.id |
| Usuario.refugioId | Refugio.id |
| Solicitud.usuarioId | Usuario.id |
| Solicitud.animalId | Animal.id |
| Pregunta.encuestaId | Encuesta.id |
| Respuesta.encuestaId | Encuesta.id |
| Respuesta.preguntaId | Pregunta.id |
| Respuesta.usuarioId | Usuario.id |

Los estados permitidos son:

- Animal: disponible, en_proceso, adoptado.
- Refugio: activo, inactivo.
- Solicitud: pendiente, aprobada, rechazada.
- Encuesta: activa, inactiva.

Los roles de Usuario son:

- adoptante
- refugio
- administrador

## 6. Consideraciones del prototipo V1

La API utilizará mocks sin base de datos persistente.

Las operaciones de creación, modificación y
eliminación serán simuladas.

Los cambios realizados en memoria no se
conservarán al reiniciar el servidor.

Los contratos deberán compartirse entre
Valentina Vitale Haag y Alesio Fabián Cragno
antes de implementar las entidades.

La entidad Animal corresponde a Valentina
y la entidad Refugio corresponde a Alesio.

## 7. Contrato vigente de refugios — HDS-51

Durante HDS-51 incorporamos DTOs y esquemas Zod para validar los datos de entrada del módulo de refugios, conservando los contratos existentes de la API.

**URL base:** `/api/v1`

### 7.1 Endpoints

| Método | Endpoint | Descripción |
| --- | --- | --- |
| GET | `/api/v1/refugios` | Listar refugios. |
| GET | `/api/v1/refugios/:id` | Obtener un refugio por ID. |
| POST | `/api/v1/refugios` | Crear un refugio. |
| PUT | `/api/v1/refugios/:id` | Actualizar un refugio. |
| DELETE | `/api/v1/refugios/:id` | Eliminar un refugio. |

Actualmente no se encuentra implementado el método PATCH.

### 7.2 DTOs y esquemas de validación

| DTO | Esquema Zod |
| --- | --- |
| `CrearRefugioDTO` | `crearRefugioSchema` |
| `ActualizarRefugioDTO` | `actualizarRefugioSchema` |
| `FiltrosRefugioDTO` | `filtrosRefugioSchema` |

Los DTOs se definen en `src/dtos/refugio.dto.ts`.

Los esquemas se encuentran en `src/validation/refugio.schema.ts`.

### 7.3 Datos de alta y edición

| Campo | Tipo | Obligatorio | Validación |
| --- | --- | --- | --- |
| nombre | string | Sí | Texto no vacío. |
| direccion | string | Sí | Texto no vacío. |
| localidad | string | Sí | Texto no vacío. |
| telefono | string | Sí | Texto no vacío. |
| email | string | No | Debe ser texto si se proporciona. |
| descripcion | string | Sí | Texto no vacío. |
| estado | string | Sí | activo o inactivo. |

Los campos obligatorios de texto no pueden contener únicamente espacios.

El identificador es generado por el backend.

Los campos ajenos al esquema se descartan durante la validación.

Las operaciones POST y PUT utilizan las mismas reglas de validación.

Actualmente no se verifica un formato específico de email o teléfono.

**Ejemplo de cuerpo JSON:**

```json
{
    "nombre": "Patitas Felices",
    "direccion": "Sarmiento 500",
    "localidad": "Bahía Blanca",
    "telefono": "2911234567",
    "email": "contacto@ejemplo.com",
    "descripcion": "Refugio dedicado al rescate de animales",
    "estado": "activo"
}
```

### 7.4 Filtros, paginación y ordenamiento

Todos los parámetros de consulta son opcionales.

| Parámetro | Tipo recibido | Valor predeterminado |
| --- | --- | --- |
| nombre | string | Sin filtro |
| localidad | string | Sin filtro |
| page | string numérico | 1 |
| limit | string numérico | 10 |
| sortBy | nombre o localidad | nombre |
| order | asc o desc | asc |

Reglas de validación:

- Los filtros nombre y localidad deben ser textos.
- page y limit deben representar números enteros positivos seguros.
- page y limit se convierten a números después de la validación.
- No se aceptan valores decimales, negativos o iguales a cero.
- No se aceptan parámetros repetidos en forma de arrays.
- sortBy y order deben respetar los valores permitidos.
- Actualmente no existe un límite máximo específico de 100 registros por página.

**Ejemplo de consulta:**

```http
GET /api/v1/refugios?localidad=Bahia&page=1&limit=2&sortBy=nombre&order=asc
```

### 7.5 Estructura de respuesta

Las respuestas utilizan la estructura general:

```json
{
    "msg": "Mensaje de respuesta",
    "code": 200,
    "data": {}
}
```

**Listado de refugios — HTTP 200:**

```json
{
    "msg": "Refugios obtenidos correctamente",
    "code": 200,
    "data": {
        "refugios": [],
        "pagination": {
            "page": 1,
            "limit": 10,
            "total": 0,
            "totalPages": 0
        }
    }
}
```

**Detalle de refugio — HTTP 200:**

```json
{
    "msg": "Refugio obtenido correctamente",
    "code": 200,
    "data": {
        "refugio": {
            "id": "1",
            "nombre": "Patitas Felices",
            "direccion": "Sarmiento 500",
            "localidad": "Bahía Blanca",
            "telefono": "2911234567",
            "descripcion": "Refugio dedicado al rescate de animales",
            "estado": "activo"
        }
    }
}
```

Las operaciones POST y PUT devuelven el refugio creado o actualizado dentro de `data.refugio`.

POST devuelve HTTP 201 y PUT devuelve HTTP 200.

**Eliminación exitosa — HTTP 200:**

```json
{
    "msg": "Refugio eliminado correctamente",
    "code": 200,
    "data": null
}
```

### 7.6 Respuestas de error

Los errores se procesan mediante el middleware global `errorHandler.ts`.

| Código HTTP | Mensaje |
| --- | --- |
| 400 | Datos del refugio inválidos o incompletos |
| 400 | Parámetros de búsqueda inválidos |
| 400 | page y limit deben ser números enteros positivos |
| 400 | Parámetros de ordenamiento inválidos |
| 404 | Refugio no encontrado |
| 500 | Error interno del servidor |

**Ejemplo de error de validación:**

```json
{
    "msg": "Datos del refugio inválidos o incompletos",
    "code": 400,
    "data": null
}
```

**Ejemplo de recurso inexistente:**

```json
{
    "msg": "Refugio no encontrado",
    "code": 404,
    "data": null
}
```

En las operaciones PUT se comprueba primero la existencia del refugio y posteriormente se validan los datos recibidos.

### 7.7 Compatibilidad

La incorporación de DTOs y Zod no modifica los endpoints existentes ni las estructuras de respuesta del módulo de refugios.

Los cambios corresponden a la organización interna, validación de entradas y centralización del manejo de errores.

## 8. Seguridad HTTP — HDS-108

Durante HDS-108 incorporamos cabeceras de seguridad mediante Helmet, reforzamos CORS, establecimos límites de solicitudes y sanitizamos los errores HTTP inesperados.

Estas medidas se aplican de manera transversal y conservan los endpoints y las estructuras de respuesta funcionales existentes. Las solicitudes pueden recibir nuevas respuestas de error antes de alcanzar la lógica de negocio.

### 8.1 Cabeceras HTTP de seguridad

Helmet se aplica globalmente, incluyendo las respuestas de error. Entre las cabeceras de seguridad se incluyen `Content-Security-Policy`, `X-Content-Type-Options` y `X-Frame-Options`. También se elimina la cabecera `X-Powered-By`.

### 8.2 Configuración de CORS

| Propiedad | Valor |
| --- | --- |
| Orígenes autorizados | Lista definida mediante `CORS_ORIGIN`, separada por comas. |
| Origen predeterminado | `http://localhost:5173` |
| Métodos permitidos por CORS | GET, HEAD, POST, PUT, DELETE y OPTIONS. |
| Cabeceras de solicitud permitidas | Content-Type y Authorization. |
| Credenciales CORS | Deshabilitadas. |
| Caché de preflight | 600 segundos. |

Las solicitudes preflight gestionadas por CORS reciben HTTP 204 sin cuerpo y finalizan antes de los limitadores. Para un origen no autorizado no se devuelve la cabecera `Access-Control-Allow-Origin` correspondiente.

CORS controla el acceso del navegador a las respuestas; no impide por sí mismo que una solicitud llegue al servidor. Las solicitudes sin cabecera `Origin`, como las realizadas desde Postman, pueden acceder a la API.

La lista de métodos permitidos por CORS no implica que todos esos métodos estén implementados en cada endpoint. CORS no sustituye la autenticación ni la autorización.

### 8.3 Límites de solicitudes

Los límites se aplican mediante express-rate-limit en ventanas de 60 segundos, utilizando la IP del cliente como base de identificación.

| Recurso | Endpoints | Métodos | Solicitudes por ventana |
| --- | --- | --- | ---: |
| Health | `/api/health`, `/api/v1/health` | GET, HEAD | 120 |
| Refugios | `/api/v1/refugios` y sus subrutas | GET, HEAD | 100 |
| Refugios | `/api/v1/refugios` y sus subrutas | POST, PUT, DELETE | 20 |
| Animales | `/api/v1/animales` y sus subrutas | GET, HEAD | 100 |
| Animales | `/api/v1/animales` y sus subrutas | POST, PUT, DELETE | 20 |

Los endpoints de salud comparten un mismo limitador. Los limitadores de lectura y escritura son independientes para cada recurso. Los límites son compartidos entre las rutas del mismo recurso y tipo de operación, no por cada identificador individual.

Los limitadores se ejecutan antes del procesamiento del cuerpo JSON en animales y refugios. Las solicitudes contabilizadas incluyen aquellas que posteriormente reciben errores de validación.

### 8.4 Respuesta por exceso de solicitudes

Código HTTP: 429 Too Many Requests.

```json
{
    "msg": "Demasiadas solicitudes. Intente nuevamente más tarde",
    "code": 429,
    "data": null
}
```

| Cabecera | Finalidad |
| --- | --- |
| `RateLimit` | Información sobre el límite aplicable y su disponibilidad. |
| `RateLimit-Policy` | Información sobre la política de limitación. |
| `Retry-After` | Tiempo de espera en segundos antes de reintentar, en la respuesta 429 del limitador. |

Se utiliza el formato `draft-8` para las cabeceras estándar de express-rate-limit. Las cabeceras antiguas `X-RateLimit-*` están deshabilitadas.

El cliente debe evitar reintentos inmediatos cuando recibe HTTP 429 y respetar el tiempo de espera indicado. Las cabeceras de limitación no se exponen explícitamente mediante CORS al código JavaScript de otro origen; el navegador puede mostrar el estado y el cuerpo de la respuesta cuando el origen está autorizado.

### 8.5 Manejo seguro de errores HTTP

El middleware global `errorHandler.ts` conserva los mensajes de dominio controlados de `RefugioError` documentados en la sección 7.6.

Para los demás errores recibidos por el middleware, se conserva el código HTTP cuando es un entero válido entre 400 y 599. En caso contrario se utiliza HTTP 500.

| Código HTTP | Mensaje seguro |
| --- | --- |
| 400 | Solicitud inválida |
| 401 | No autorizado |
| 403 | Acceso denegado |
| 404 | Recurso no encontrado |
| 413 | Solicitud demasiado grande |
| 429 | Demasiadas solicitudes |
| Otros errores 4xx | Error en la solicitud |
| Errores 5xx | Error interno del servidor |

**Ejemplo de error interno — HTTP 500:**

```json
{
    "msg": "Error interno del servidor",
    "code": 500,
    "data": null
}
```

Los mensajes internos de errores inesperados no se devuelven al cliente. Los errores 5xx gestionados por este middleware se registran únicamente mediante un mensaje genérico y su código HTTP, sin registrar el objeto de error completo.

La respuesta 429 generada directamente por el limitador utiliza el mensaje indicado en la sección 8.4, mientras que un error 429 recibido por el middleware global utiliza el mensaje de la tabla anterior.

Los códigos 401 y 403 describen el tratamiento de errores en el middleware; no implican que exista autenticación o autorización real en el prototipo.

### 8.6 Configuración del proxy inverso y limitaciones

La variable `TRUST_PROXY_HOPS` configura la cantidad de saltos de proxy inverso en los que Express confía. Su valor predeterminado es 0 para desarrollo local.

La configuración efectiva en Render debe validarse antes de considerar comprobada la identificación de clientes y la limitación por IP en producción.

Los contadores se almacenan en memoria, se reinician al reiniciar el servidor y no se comparten entre distintas instancias de la aplicación.

### 8.7 Validación y compatibilidad

Las protecciones de HDS-108 se verificaron localmente mediante 14 pruebas de integración de seguridad HTTP y 4 nuevas pruebas unitarias del middleware de errores.

El backend finalizó las verificaciones con 165 tests aprobados en 9 archivos, sin errores de ESLint ni de compilación. La auditoría final mediante `npm audit` informó cero vulnerabilidades detectadas.

La validación efectiva en producción queda pendiente del despliegue y de la comprobación de la configuración del proxy inverso.

Para consultar la arquitectura y las evidencias de seguridad, ver [Arquitectura backend](arquitectura-backend.md) y [Seguridad HTTP](seguridad-http.md).
