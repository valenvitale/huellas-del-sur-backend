# Huellas del Sur — Seguridad HTTP y auditoría de dependencias

## 1. Información de la tarea

| Campo | Detalle |
| --- | --- |
| Tarea | HDS-108 |
| Responsable | Alesio Fabián Cragno |
| Proyecto | Huellas del Sur |
| Grupo | 13 |
| Fecha de verificación local | 15/12/2026 |
| Repositorios | Backend y frontend |
| Rama de trabajo | feature/HDS-108 |

## 2. Objetivos

- Reforzar la configuración HTTP del backend.
- Incorporar cabeceras HTTP de seguridad.
- Configurar CORS mediante una lista de orígenes autorizados.
- Limitar solicitudes según recurso y tipo de operación.
- Evitar la exposición de datos sensibles en logs y respuestas.
- Auditar las dependencias de ambos repositorios.
- Corregir las vulnerabilidades detectadas.
- Revisar la disponibilidad de Dependabot y CodeQL.
- Incorporar pruebas automatizadas de seguridad.
- Documentar las modificaciones, evidencias y limitaciones.

## 3. Seguridad HTTP del backend

### 3.1 Helmet

Incorporamos Helmet como dependencia de producción para
establecer cabeceras HTTP de seguridad.

La configuración se aplica globalmente desde `src/app.ts`.

```typescript
app.use(helmet());
```

Las protecciones también se aplican a las respuestas de error
procesadas por la aplicación.

Las pruebas automatizadas verifican la presencia de cabeceras
de seguridad y la eliminación de la cabecera X-Powered-By.

### 3.2 Configuración restrictiva de CORS

Los orígenes autorizados se establecen mediante la variable
de entorno `CORS_ORIGIN`.

La configuración admite múltiples orígenes separados por comas.

| Propiedad | Configuración |
| --- | --- |
| Origen predeterminado | http://localhost:5173 |
| Métodos permitidos | GET, HEAD, POST, PUT, DELETE y OPTIONS |
| Cabeceras permitidas | Content-Type y Authorization |
| Credenciales CORS | Deshabilitadas |
| Caché de preflight | 600 segundos |

Las solicitudes procedentes de orígenes no autorizados
no reciben las cabeceras CORS necesarias para permitir
el acceso a la respuesta desde el navegador.

Las solicitudes sin cabecera Origin pueden continuar
siendo procesadas por la API.

CORS no constituye un mecanismo de autenticación
ni autorización del lado del servidor.

### 3.3 Rate limiting

Incorporamos express-rate-limit como dependencia de producción.

Los limitadores se encuentran definidos en:

`src/middlewares/rateLimiter.ts`

Establecimos una ventana de 60 segundos y límites
independientes según el recurso y el tipo de operación.

| Recurso | Métodos | Solicitudes por ventana |
| --- | --- | ---: |
| Health | GET y HEAD | 120 |
| Refugios | GET y HEAD | 100 |
| Refugios | POST, PUT y DELETE | 20 |
| Animales | GET y HEAD | 100 |
| Animales | POST, PUT y DELETE | 20 |

Los endpoints `/api/health` y `/api/v1/health` comparten
un mismo limitador.

Los recursos de animales y refugios tienen limitadores
independientes para operaciones de lectura y escritura.

Los limitadores se ejecutan antes del procesamiento
del cuerpo JSON en animales y refugios.

La configuración utiliza las cabeceras estándar
de rate limiting correspondientes a draft-8 y deshabilita
las cabeceras legacy.

Cuando se supera el límite establecido, la API devuelve
HTTP 429 Too Many Requests.

```json
{
    "msg": "Demasiadas solicitudes. Intente nuevamente más tarde",
    "code": 429,
    "data": null
}
```

La respuesta incluye la cabecera Retry-After.

Los contadores se almacenan en memoria y no se comparten
entre diferentes instancias de la aplicación.

### 3.4 Configuración del proxy inverso

Incorporamos la variable de entorno `TRUST_PROXY_HOPS`
para configurar la cantidad de saltos de proxy inverso
en los que Express confía.

El archivo `.env.example` contiene:

```env
PORT=3000
CORS_ORIGIN=http://localhost:5173
TRUST_PROXY_HOPS=0
```

El valor predeterminado de TRUST_PROXY_HOPS es 0,
adecuado para el desarrollo local sin proxy inverso.

La aplicación verifica que el valor configurado
sea un número entero seguro y no negativo.

En producción, este valor debe ajustarse a la infraestructura
de despliegue para identificar correctamente a los clientes.

Revisamos las variables de entorno existentes en Render,
sin modificar su configuración.

CORS_ORIGIN contempla el frontend local y el frontend
desplegado en Vercel.

La configuración efectiva de TRUST_PROXY_HOPS queda
pendiente de validación antes del despliegue de HDS-108
en producción.

### 3.5 Orden de procesamiento HTTP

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

El diagrama representa el procesamiento de solicitudes
a los recursos de animales y refugios.

## 4. Protección de datos sensibles

Revisamos las llamadas a los métodos de consola
presentes en el código fuente de ambos repositorios.

Para realizar la revisión utilizamos:

```bash
git grep -n -E 'console\.(log|error|warn|info|debug|trace|dir)' -- src
```

### 4.1 Backend

Identificamos que el middleware global de errores registraba
el objeto de error completo.

Esta práctica podía exponer mensajes internos,
stack traces u otra información sensible.

Modificamos `src/middlewares/errorHandler.ts` para registrar
únicamente un mensaje genérico y el código HTTP
en los errores de servidor.

```typescript
console.error("Error interno del servidor", {
    status
});
```

Los errores inesperados no devuelven sus mensajes
internos al cliente.

Los errores de dominio controlados mediante RefugioError
conservan sus mensajes y códigos HTTP correspondientes.

Conservamos el mensaje informativo de inicialización
del servidor.

### 4.2 Frontend

La búsqueda realizada no encontró llamadas a los métodos
de consola revisados dentro del directorio `src/`.

No fue necesario modificar el código fuente del frontend
como parte de esta revisión.

## 5. Auditoría de dependencias

Realizamos una auditoría inicial de ambos repositorios
mediante los siguientes comandos:

```bash
npm audit
npm audit --omit=dev
```

El segundo comando permite revisar específicamente
las dependencias de producción.

### 5.1 Resultados iniciales

| Repositorio | Críticas | Altas | Moderadas | Bajas | Total |
| --- | ---: | ---: | ---: | ---: | ---: |
| Backend | 0 | 0 | 0 | 1 | 1 |
| Frontend | 1 | 0 | 0 | 1 | 2 |

Las vulnerabilidades detectadas correspondían
a dependencias indirectas de las herramientas de desarrollo.

La auditoría inicial de las dependencias de producción
no detectó vulnerabilidades en ninguno de los repositorios.

### 5.2 Dependencias afectadas

| Repositorio | Dependencia | Versión inicial | Severidad |
| --- | --- | --- | --- |
| Backend | minimatch | 11.0.9 | Baja |
| Frontend | cross-spawn | 7.0.6 | Crítica |
| Frontend | minimatch | 11.0.9 | Baja |

### 5.3 Correcciones aplicadas

Utilizamos el siguiente comando en ambos repositorios:

```bash
npm audit fix
```

No utilizamos la opción `--force`.

Las actualizaciones quedaron registradas en los archivos
package-lock.json correspondientes.

| Repositorio | Dependencia | Versión inicial | Versión actualizada |
| --- | --- | --- | --- |
| Backend | minimatch | 11.0.9 | 11.0.13 |
| Frontend | cross-spawn | 7.0.6 | 7.1.2 |
| Frontend | minimatch | 11.0.9 | 11.0.13 |

### 5.4 Resultados posteriores a las correcciones

| Repositorio | Vulnerabilidades iniciales | Vulnerabilidades finales |
| --- | ---: | ---: |
| Backend | 1 | 0 |
| Frontend | 2 | 0 |
| Total | 3 | 0 |

La auditoría posterior a las correcciones finalizó
con el siguiente resultado en ambos repositorios:

```text
found 0 vulnerabilities
```

Este resultado corresponde al momento de la auditoría
y no garantiza la ausencia de vulnerabilidades desconocidas
o detectadas posteriormente.

## 6. Dependabot y CodeQL

Revisamos la configuración de seguridad de ambos
repositorios en GitHub.

| Herramienta | Backend | Frontend |
| --- | --- | --- |
| Dependabot Alerts | Deshabilitado | Deshabilitado |
| Code scanning / CodeQL | No configurado | No configurado |

No se ejecutaron análisis mediante Dependabot o CodeQL.

La habilitación de estas herramientas requiere revisar
la disponibilidad de las funcionalidades y contar
con los permisos correspondientes en los repositorios.

El responsable de esta tarea no dispone de los permisos
necesarios para habilitarlas desde la configuración revisada.

Se recomienda evaluar su incorporación junto con
la propietaria de los repositorios.

## 7. Pruebas automatizadas de seguridad

### 7.1 Pruebas de integración

Incorporamos el archivo:

`src/test/routes/security.test.ts`

| Categoría | Nuevos tests |
| --- | ---: |
| Helmet | 3 |
| CORS | 5 |
| Rate limiting | 6 |
| Total | 14 |

Las pruebas verifican:

- Presencia de cabeceras HTTP de seguridad.
- Ausencia de la cabecera X-Powered-By.
- Cabeceras de seguridad en respuestas de error 404.
- Solicitudes desde orígenes autorizados.
- Solicitudes desde orígenes no autorizados.
- Solicitudes sin cabecera Origin.
- Configuración de las solicitudes preflight.
- Ausencia de credenciales CORS habilitadas.
- Límites de solicitudes de los endpoints de salud.
- Límites de lectura de refugios.
- Límites de escritura de animales.
- Independencia de limitadores entre recursos.
- Independencia entre operaciones de lectura y escritura.
- Respuestas HTTP 429 al superar los límites.

### 7.2 Pruebas unitarias del middleware de errores

Ampliamos el archivo:

`src/test/middlewares/errorHandler.test.ts`

Incorporamos cuatro nuevas pruebas:

- No exposición de datos sensibles en logs ni respuestas.
- Ocultamiento de mensajes internos de otros errores 5xx.
- Sanitización de mensajes de errores HTTP 4xx.
- Mensajes seguros para errores 4xx no contemplados.

El archivo pasó de 6 a 10 pruebas automatizadas.

Los datos sensibles utilizados durante las pruebas
son ficticios y no corresponden a credenciales reales.

### 7.3 Aislamiento de limitadores

Incorporamos la función `crearApp()` en `src/app.ts`.

Esta función permite generar instancias independientes
de Express con sus propios limitadores.

```typescript
const appTest = crearApp();
```

De esta manera, los contadores utilizados durante
una prueba no afectan a los de otras instancias.

Se conserva la exportación predeterminada de la aplicación
para mantener la compatibilidad con el servidor
y las pruebas existentes.

El aislamiento corresponde a los limitadores
y no implica el aislamiento de los datos mock.

### 7.4 Ejecución de pruebas específicas

```bash
npm test -- src/test/routes/security.test.ts
npm test -- src/test/middlewares/errorHandler.test.ts
```

## 8. Evidencias de verificación

### 8.1 Backend

| Indicador | Resultado |
| --- | --- |
| Tests anteriores a HDS-108 | 147 |
| Nuevos tests de seguridad HTTP | 14 |
| Nuevos tests del middleware de errores | 4 |
| Total de nuevos tests | 18 |
| Tests aprobados | 165 de 165 |
| Archivos de pruebas aprobados | 9 de 9 |
| ESLint | Sin errores |
| Build | Exitoso |
| npm audit | 0 vulnerabilidades |

Resultado de la ejecución:

```text
Test Files  9 passed (9)
Tests       165 passed (165)

found 0 vulnerabilities
```

### 8.2 Frontend

| Indicador | Resultado |
| --- | --- |
| Tests anteriores a HDS-108 | 226 |
| Nuevos tests | 0 |
| Tests aprobados | 226 de 226 |
| Archivos de pruebas aprobados | 21 de 21 |
| ESLint | Sin errores |
| Build | Exitoso |
| npm audit | 0 vulnerabilidades |

La corrección de dependencias no requirió modificaciones
en el código fuente del frontend.

Durante la compilación se conservó una advertencia
de Vite relacionada con el tamaño de los archivos generados.

Esta advertencia no impidió la compilación y su optimización
no forma parte del alcance de HDS-108.

### 8.3 Resumen general

| Indicador | Backend | Frontend |
| --- | ---: | ---: |
| Tests iniciales | 147 | 226 |
| Nuevos tests | 18 | 0 |
| Tests aprobados | 165 | 226 |
| Vulnerabilidades iniciales | 1 | 2 |
| Vulnerabilidades finales | 0 | 0 |

En total se aprobaron 391 pruebas automatizadas
entre ambos repositorios.

## 9. Archivos afectados

### 9.1 Backend

Archivos de configuración y producción:

- `.env.example`
- `package.json`
- `package-lock.json`
- `src/app.ts`
- `src/middlewares/errorHandler.ts`
- `src/middlewares/rateLimiter.ts`

Archivos de pruebas:

- `src/test/middlewares/errorHandler.test.ts`
- `src/test/routes/security.test.ts`

Documentación:

- `README.md`
- `docs/arquitectura-backend.md`
- `docs/contratos-api.md`
- `docs/seguridad-http.md`

### 9.2 Frontend

- `package-lock.json`
- `README.md`

## 10. Verificaciones antes de la integración

Ejecutar en ambos repositorios:

```bash
npm run lint
npm run build
npm test
npm audit
npm audit --omit=dev
git diff --check
git status
```

Estas verificaciones permiten comprobar el funcionamiento
del proyecto, revisar las dependencias y detectar
problemas antes de integrar los cambios.

## 11. Limitaciones y actividades pendientes

Los mecanismos incorporados durante HDS-108 mejoran
la seguridad HTTP del prototipo, pero no garantizan
la seguridad integral de la aplicación.

Actualmente:

- No existe autenticación real en el backend.
- No existe autorización real del lado del servidor.
- Los datos se almacenan mediante mocks.
- Los contadores de rate limiting se almacenan en memoria.
- Los contadores no se comparten entre instancias.
- Dependabot no está habilitado.
- CodeQL no está configurado.
- La configuración efectiva del proxy inverso en Render
  requiere validación.
- Las nuevas protecciones requieren comprobación
  en el entorno de producción.

Antes de desplegar los cambios en producción deberá
validarse la configuración del proxy inverso.

Después del despliegue deberá comprobarse el funcionamiento
del frontend, CORS, las cabeceras HTTP de seguridad
y la identificación correcta de los clientes
para el rate limiting.

## 12. Trazabilidad

Los cambios de HDS-108 se desarrollan en ramas
individuales de ambos repositorios.

| Repositorio | Rama de trabajo | Rama de integración |
| --- | --- | --- |
| Backend | feature/HDS-108 | dev |
| Frontend | feature/HDS-108 | dev |

Los commits y Pull Requests deben incluir el identificador
HDS-108 para facilitar la trazabilidad con Jira.

La revisión de los Pull Requests y la integración de los
cambios se realizarán después de completar
las verificaciones correspondientes.

## 13. Documentación relacionada

- [README del backend](../README.md)
- [Arquitectura backend](arquitectura-backend.md)
- [Contratos de la API](contratos-api.md)
- [Repositorio frontend](https://github.com/valenvitale/huellas-del-sur-frontend)
- [Tablero de Jira](https://huellasdelsur.atlassian.net/jira/software/projects/HDS/boards/1?filter=&groupBy=none)

## 14. Conclusión

Durante HDS-108 reforzamos la configuración HTTP
del backend, incorporamos mecanismos de limitación
de solicitudes y mejoramos el tratamiento de errores.

También auditamos las dependencias de ambos repositorios
y corregimos las vulnerabilidades detectadas sin utilizar
actualizaciones forzadas.

Incorporamos 18 nuevas pruebas automatizadas de seguridad
y verificamos satisfactoriamente las pruebas existentes,
el análisis estático y la compilación de ambos proyectos.

Las verificaciones locales finalizaron con 391 pruebas
aprobadas y cero vulnerabilidades detectadas mediante
npm audit.

La validación en producción y la evaluación de herramientas
adicionales de seguridad permanecen como actividades
pendientes.

---

**Huellas del Sur — Grupo 13**

Valentina Vitale Haag y Alesio Fabián Cragno.

*Conectamos huellas con hogares.*