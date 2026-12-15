# Dharma Market Demo

> **Demo 100 % en el navegador:** esta aplicación guarda todo su estado en `localStorage` (clave `dharma:v1:store`) y utiliza un PIN de demostración (`1234`) para entrar a `/admin`. **No cuenta con backend, base de datos, autenticación real ni pagos reales.**

Prototipo de tienda deportiva y panel administrativo desarrollado como monorepo TypeScript con catálogo filtrable, selección de variantes por color y talla, carrito lateral con cálculo de despacho/cupones simulados y gestión operativa de productos, inventario e historial.

## Capturas

| Catálogo en escritorio | Catálogo en móvil | Panel de administración |
|---|---|---|
| ![Catálogo Dharma Market en escritorio](docs/capturas/marketplace-escritorio.webp) | ![Catálogo Dharma Market en móvil](docs/capturas/marketplace-movil.webp) | ![Panel administrativo de Dharma Market](docs/capturas/admin-dashboard.webp) |

## Funcionalidades implementadas

- **Marketplace público (`/`, `/producto/:slug`):** búsqueda por nombre/descripción/material sin distinción de tildes, filtros sincronizados en la URL (actividad, tipo, talla, color, rango CLP, stock y orden), vista rápida, guía de tallas, productos relacionados y vistos recientemente.
- **Carrito y checkout simulado:** validación de RUT chileno (`validateRut` / `formatRut`), cupones porcentuales, fijos o de despacho gratis (`validateCoupon`), tarifas de envío simuladas por región (`calculateShipping`) y descuento automático de stock al confirmar el pedido.
- **Panel administrativo (`/admin/*`, PIN `1234`):** resumen con KPIs de ventas, valor de inventario y alertas de stock bajo, editor CRUD de productos con optimización local de fotos (`canvas` WebP), ajuste/reposición de inventario, transiciones validadas de estado de pedido con reposición atómica de stock al cancelar o devolver, y exportación CSV con neutralización de fórmulas.
- **Migración v1 → v2 en `@dharma/core`:** separación inequívoca de IDs de variantes por `productId + colorId + size` (`getVariantId`) y ajuste seguro de cantidades del carrito frente a cambios de inventario.

## Arquitectura y stack

| Paquete / Archivo | Rol | Tecnologías |
|---|---|---|
| [`packages/core`](packages/core) | Dominio, catálogo semilla, historial determinístico, servicios (`catalogo`, `kpis`, `cupones`, `envio`, `variantes`), utilidades de RUT/moneda y store persistido | TypeScript, Zustand 5, Vitest |
| [`apps/web`](apps/web) | Aplicación web del marketplace y panel administrativo | React 19, Vite 8, React Router 7, Tailwind CSS 4, Vitest |
| [`apps/mobile`](apps/mobile) | Plantilla inicial de Expo (no implementa la tienda ni el panel admin) | Expo 58, React Native, NativeWind |
| [`packages/config`](packages/config) | Espacio reservado para configuración compartida | — |
| [`vercel.json`](vercel.json) | Configuración de build estático y rewrites SPA para `/admin`, `/admin/*`, `/producto/:slug` y fallback | Vercel |

## Requisitos y comandos

- **Node.js:** `>= 22.13.0` (`.nvmrc`: `22`)
- **pnpm:** `10.24.0`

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

Proyecto colaborativo en el repositorio [`noagame/dharma-market-demo`](https://github.com/noagame/dharma-market-demo) (coordinación de alcance y licencia en [#2](https://github.com/noagame/dharma-market-demo/issues/2)):

- **`@noagame`**: dueño del repositorio y autor de la estructura base del monorepo, configuración estricta de `pnpm`, paleta de diseño y componentes UI base (`apps/web/src/components/ui/**`), plantilla móvil Expo (`apps/mobile/**`) y modelo inicial de `@dharma/core` ([`30b3da6`](https://github.com/noagame/dharma-market-demo/commit/30b3da6), [`d760f31`](https://github.com/noagame/dharma-market-demo/commit/d760f31), [`2c446f8`](https://github.com/noagame/dharma-market-demo/commit/2c446f8)).
- **`@BorBP` (Boris Baier)**: implementación y endurecimiento del panel administrativo, marketplace completo con filtros en URL, ficha de producto, carrito/checkout simulado, corrección de colisión de variantes y migración v1→v2, pruebas unitarias y CI ([PR #1](https://github.com/noagame/dharma-market-demo/pull/1) dividido para revisión en [#3](https://github.com/noagame/dharma-market-demo/pull/3), [#4](https://github.com/noagame/dharma-market-demo/pull/4), [#5](https://github.com/noagame/dharma-market-demo/pull/5), [#6](https://github.com/noagame/dharma-market-demo/pull/6), [#7](https://github.com/noagame/dharma-market-demo/pull/7) y este PR).

## Uso de IA

Se utilizó asistencia de IA (Claude y agentes de ingeniería) para acelerar la implementación de vistas, la división en PRs encadenados, la redacción de pruebas unitarias y el endurecimiento de bordes. Todo el código y los cambios fueron verificados ejecutando `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build:web` y escaneo de secretos con `gitleaks`.

## Límites conocidos

- **Sin backend ni persistencia compartida:** todo el estado vive en `localStorage` (`dharma:v1:store`) del navegador actual.
- **Sin autenticación real:** el ingreso a `/admin` usa un PIN demostrativo (`1234`) guardado en `sessionStorage`, no apto para producción.
- **Pagos, cupones y envíos simulados:** no existen integraciones con pasarelas de pago ni couriers reales.
- **Aplicación móvil en plantilla:** `apps/mobile` conserva la plantilla base de Expo y no replica las vistas de tienda o administración.
- **Licencia propuesta:** el archivo [`LICENSE`](LICENSE) (MIT) queda sujeto a confirmación conjunta entre `@noagame` y `@BorBP` en el issue [#2](https://github.com/noagame/dharma-market-demo/issues/2).
