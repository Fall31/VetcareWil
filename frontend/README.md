# Frontend - Estructura Clean Architecture

Este frontend React usa Vite y está organizado siguiendo principios de Clean Architecture adaptados para aplicaciones frontend.

## Estructura de carpetas

```
src/
├── services/        # Adaptadores de infraestructura (HTTP, API clients)
│   ├── httpService.js
│   ├── productosService.js
│   ├── mascotasService.js
│   └── index.js    # Barrel export
├── domain/          # Modelos de dominio (entidades, lógica de negocio pura)
│   ├── Producto.js
│   ├── Mascota.js
│   └── index.js
├── hooks/           # Custom hooks (casos de uso del frontend)
│   ├── useProductos.js
│   ├── useMascotas.js
│   └── index.js
├── pages/           # Componentes de página (presentación)
├── components/      # Componentes reutilizables (presentación)
├── lib/             # Utilidades y configuración externa (Supabase, etc.)
│   ├── api.js      # Legacy API (mantiene compatibilidad)
│   └── supabaseClient.js
└── assets/          # Recursos estáticos
```

## Capas y responsabilidades

### 1. **services/** - Capa de Infraestructura
Adaptadores que comunican con APIs externas (backend). Aíslan la lógica de red del resto de la app.

**Ejemplo:**
```javascript
import { productosService } from '@/services'
const productos = await productosService.getAll()
```

### 2. **domain/** - Capa de Dominio
Modelos/entidades que representan conceptos del negocio. Incluyen validaciones y lógica de transformación.

**Ejemplo:**
```javascript
import { Producto } from '@/domain'
const producto = Producto.fromAPI(data)
console.log(producto.precioFormateado) // "$19.99"
```

### 3. **hooks/** - Capa de Aplicación
Custom hooks que encapsulan casos de uso (lógica de negocio del frontend): fetching, estado, side effects.

**Ejemplo:**
```javascript
import { useProductos } from '@/hooks'
function MiComponente() {
  const { productos, loading, error } = useProductos()
}
```

### 4. **pages/** y **components/** - Capa de Presentación
Componentes React que renderizan UI. Delegan lógica a hooks y servicios.

## Migrando componentes existentes

1. **Reemplazar llamadas API** por servicios
2. **Extraer lógica de estado** a custom hooks
3. **Usar modelos de dominio** cuando añadan valor

## Variables de entorno

Crear `.env` en la raíz de `frontend/`:
```env
VITE_API_BASE=http://localhost:5000/api
```

## Comandos

```powershell
pnpm install
pnpm run dev       # Desarrollo
pnpm run build     # Build producción
pnpm run preview   # Preview build
pnpm run test:unit # Reglas unitarias aplicables a las historias
pnpm run test:unit:coverage # Pruebas unitarias con cobertura
pnpm run test:e2e  # Cypress en modo headless, con Vite iniciado automáticamente
pnpm run test:e2e:open # Abre Cypress y Vite para ejecutar escenarios en el Test Runner
```

Las pruebas unitarias están centralizadas en `tests/unit/userStories.test.js` y ordenadas por las historias con reglas aislables. Ejecuta `pnpm run test:unit:coverage` para generar la cobertura de dominio y utilidades. El reporte HTML queda en `coverage/unit/index.html`. Los 29 flujos de interfaz, autenticación y persistencia se describen en un único archivo Gherkin, `cypress/e2e/vetcare.feature`, y sus pasos Cypress están en `cypress/e2e/vetcare.steps.js`, con autenticación, REST, RPC y Storage simulados. El servidor de pruebas usa el puerto 5174 y no cambia de puerto si ya está ocupado. Ejecuta `pnpm run test:e2e:open` para abrir el Cypress Test Runner con Vite iniciado automáticamente, o `pnpm run test:e2e` para ejecutarlos en modo headless.

Para guardar reservas con `ci_mascota` de tipo texto y persistir `notificacion` y `ci_personal`, aplica `../supabase/migrations/20261207000000_reserva_varchar_mascota.sql` en el SQL Editor de Supabase. Esta migración actualiza el RPC `create_customer_reservation` y conserva la validación del personal asignado y del intervalo mínimo entre reservas.
