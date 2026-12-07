# Backend (Clean Architecture)

Este backend sigue una estructura inspirada en Clean Architecture:

- src/entities: entidades del dominio (puras)
- src/usecases: casos de uso / lógica de negocio (puros)
- src/repositories: implementaciones concretas (Supabase)
- src/frameworks: adaptadores de infraestructura (mock, supabase clients)
- src/controllers: adaptadores de entrada (Express controllers)
- src/container.js: wiring ligero para inyección de dependencias

Modo mock (sin necesidad de credenciales Supabase):

```powershell
cd Proyecto_Int/backend
pnpm install
pnpm run start:mock
```

Tests:

```powershell
cd Proyecto_Int/backend
pnpm run test:unit
pnpm run test:integration
pnpm run test:coverage
```

`pnpm run test:coverage` genera reportes separados para las suites unitarias y de integración. Los reportes HTML quedan en `coverage/unit/index.html` y `coverage/integration/index.html`; también se muestra el resumen en la terminal.

Desde la raíz del proyecto, `npm run test:coverage` genera además el reporte unitario del frontend. Los archivos HTML se encuentran en `frontend/coverage/unit/index.html`, `backend/coverage/unit/index.html` y `backend/coverage/integration/index.html`.

Las pruebas de integración están en `tests/integration/userStories.integration.test.js` y ordenadas por las historias con rutas o casos de uso del backend: HU-01/02 (parcial, registros de cliente), HU-04 (mascotas), HU-05/14 (servicios), HU-06/07 (reservas), HU-09 (productos) y HU-10 (carrito). Combinan solicitudes HTTP a Express con repositorios mock y pruebas de casos de uso con esos mismos adaptadores. Los mocks aíslan los tests y no reproducen todas las restricciones de producción, como el filtrado de reservas por cliente. El resto de historias depende de la interfaz y/o Supabase y se valida con Cypress; esta suite no sustituye esas pruebas.
