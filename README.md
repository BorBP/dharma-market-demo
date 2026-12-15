# Dharma Market Demo

> Demo 100 % en el navegador: el estado vive en `localStorage` (`dharma:v1:store`) y `/admin` usa el PIN de demostración `1234`. No incluye backend, base de datos, autenticación real ni pasarelas de pago.

Prototipo de tienda deportiva y panel administrativo en un monorepo TypeScript, con catálogo filtrable por URL, variantes por color y talla, carrito lateral con despacho y cupones simulados, y gestión operativa de productos, inventario e historial.

## Capturas

| Catálogo en escritorio | Catálogo en móvil | Panel de administración |
|---|---|---|
| ![Catálogo Dharma Market en escritorio](docs/capturas/marketplace-escritorio.webp) | ![Catálogo Dharma Market en móvil](docs/capturas/marketplace-movil.webp) | ![Panel administrativo de Dharma Market](docs/capturas/admin-dashboard.webp) |

## Funcionalidades implementadas

- **Marketplace público (`/`, `/producto/:slug`)**: búsqueda tolerante a tildes, filtros sincronizados en la URL (actividad, tipo, talla, color, rango CLP, stock y orden), vista rápida, guía de tallas, productos relacionados y vistos recientemente.
- **Carrito y checkout simulado**: validación y formato de RUT chileno (`validateRut` y `formatRut`), cupones porcentuales, fijos o de despacho gratis (`validateCoupon`), tarifas por región (`calculateShipping`) y descuento automático de stock al confirmar.
- **Panel administrativo (`/admin/*`, PIN `1234`)**: resumen con KPIs de ventas, valor de inventario y alertas de stock bajo, editor CRUD de productos con optimización local de fotos a WebP en `canvas`, reposición y ajuste de inventario, transiciones validadas de pedidos con reposición de stock al cancelar o devolver, y exportación CSV con neutralización de fórmulas.
- **Migración v1 a v2 en `@dharma/core`**: identidad compuesta `getVariantId(productId, colorId, size)` sin colisiones entre productos y ajuste seguro de cantidades en el carrito frente a cambios de stock ([ADR-001](docs/adr/001-variantes-y-persistencia-local.md)).

## Arquitectura y stack

| Paquete / Archivo | Rol | Tecnologías |
|---|---|---|
| [`packages/core`](packages/core) | Dominio, catálogo semilla, historial determinístico, servicios (`catalogo`, `kpis`, `cupones`, `envio`, `variantes`), utilidades de RUT/moneda y store persistido | TypeScript, Zustand 5, Vitest |
| [`apps/web`](apps/web) | Aplicación web del marketplace y panel administrativo | React 19, Vite 8, React Router 7, Tailwind CSS 4, Vitest |
| [`apps/mobile`](apps/mobile) | Plantilla inicial de Expo (no implementa la tienda ni el panel admin) | Expo 58, React Native, NativeWind |
| [`packages/config`](packages/config) | Espacio reservado para configuración compartida | Sin paquetes compartidos activos |
| [`apps/web/vercel.json`](apps/web/vercel.json) | Rewrites SPA para `/admin`, `/admin/*`, `/producto/:slug` y fallback bajo `rootDirectory: apps/web` | Vercel |

## Requisitos y comandos

- **Node.js**: `>= 22.13.0` (`.nvmrc`: `22`)
- **pnpm**: `10.24.0`

```bash
# Instalar dependencias exactas del lockfile
pnpm install --frozen-lockfile

# Ejecutar la aplicación web en desarrollo
pnpm dev:web

# Verificaciones de calidad (las mismas ejecutadas en CI)
pnpm lint
pnpm typecheck
pnpm test
pnpm build:web
```

## Equipo y aportes

Proyecto colaborativo en [`noagame/dharma-market-demo`](https://github.com/noagame/dharma-market-demo) (coordinación de alcance y licencia en el issue [#2](https://github.com/noagame/dharma-market-demo/issues/2)):

- **`@noagame`**: dueño del repositorio y autor de la estructura del monorepo, configuración estricta de `pnpm`, paleta de diseño y componentes base (`apps/web/src/components/ui/**`), plantilla móvil Expo (`apps/mobile/**`) y modelo inicial de `@dharma/core` ([`30b3da6`](https://github.com/noagame/dharma-market-demo/commit/30b3da6), [`d760f31`](https://github.com/noagame/dharma-market-demo/commit/d760f31), [`2c446f8`](https://github.com/noagame/dharma-market-demo/commit/2c446f8)).
- **`@BorBP` (Boris Baier)**: implementación y endurecimiento del panel administrativo, marketplace completo con filtros en URL, ficha de producto, carrito/checkout simulado, corrección de colisión de variantes y migración v1 a v2, pulido de accesibilidad y móvil, pruebas unitarias y CI ([PR #1](https://github.com/noagame/dharma-market-demo/pull/1) dividido para revisión en [#3](https://github.com/noagame/dharma-market-demo/pull/3), [#4](https://github.com/noagame/dharma-market-demo/pull/4), [#5](https://github.com/noagame/dharma-market-demo/pull/5), [#6](https://github.com/noagame/dharma-market-demo/pull/6), [#7](https://github.com/noagame/dharma-market-demo/pull/7), [#8](https://github.com/noagame/dharma-market-demo/pull/8) y [#9](https://github.com/noagame/dharma-market-demo/pull/9)).

## Uso de IA

Durante el desarrollo se usaron Codex y Claude como apoyo para acelerar vistas, refactorizaciones y pruebas unitarias. Todo el código resultante se verificó con `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build:web` y escaneo de secretos con `gitleaks`.

## Límites conocidos

- Todo el estado persiste únicamente en `localStorage` (`dharma:v1:store`) dentro del navegador actual, sin sincronización entre dispositivos.
- El acceso a `/admin` usa un PIN demostrativo (`1234`) en `sessionStorage`, no apto para producción.
- Los pagos, cupones y tarifas de despacho son simulados y no conectan con pasarelas ni couriers reales.
- `apps/mobile` conserva la plantilla base de Expo y no replica la tienda ni el panel administrativo.
- El archivo [`LICENSE`](LICENSE) (MIT) queda sujeto a confirmación conjunta entre `@noagame` y `@BorBP` en el issue [#2](https://github.com/noagame/dharma-market-demo/issues/2).
