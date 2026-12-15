# ADR-001: Identidad de variantes y persistencia local en navegador

**Estado**: aceptado  
**Fecha**: 2026-12-15  
**Autores**: Boris Baier (`@BorBP`) sobre base de `@noagame`

## Contexto

Dharma Market funciona como demostración 100 % en el navegador, sin servidor ni base de datos remota. Al integrar el catálogo público y el panel administrativo aparecieron dos necesidades estructurales:

1. **Colisión de variantes entre productos**: los identificadores anteriores seguían el formato `${colorId}-${size.toLowerCase()}` sin incluir el producto, de modo que dos prendas distintas con el mismo color y talla compartían clave en `inventory` y en el carrito.
2. **Persistencia local resiliente**: el catálogo editado, las compras de reposición, los pedidos y las preferencias viven en `localStorage` (`dharma:v1:store`) mediante Zustand `persist`, mientras que el umbral de stock bajo (`dharma:admin:low-stock`), el historial reciente (`dharma:marketplace:recent`) y la sesión demostrativa (`dharma:admin:role`) usan almacenamiento del navegador. En entornos restringidos (navegación privada o iframes con bloqueo de cookies/storage) o en pruebas locales sobre HTTP sin `crypto.randomUUID`, cualquier lectura directa podía lanzar errores de ejecución.

## Decisión

### 1. Identidad compuesta de variantes (`getVariantId`)

`getVariantId(productId, colorId, size)` en `packages/core/src/servicios/variantes.ts` construye claves deterministas con el formato `${encode(productId)}-${encode(colorId)}-${size.toLowerCase()}`, donde `encode` escapa guiones con `%2D` tras `encodeURIComponent`.

- `normalizeProduct()` en `packages/core/src/estado/catalogo-tienda.ts` recalcula y valida la unicidad de cada `variant.id` al crear o editar productos.
- `catalogState()` reconstruye el mapa derivado `inventory` (`variantId -> stock`) y depura el carrito: descarta ítems de productos archivados o sin stock y ajusta la cantidad al stock vigente cuando la disponibilidad baja parcialmente.
- `ProductEditorPage.tsx` conserva el identificador de color cuando un color existente se quita y vuelve a agregar durante una edición para preservar el vínculo con sus variantes.

### 2. Migración versionada v1 -> v2 (`migrateLegacyCatalog`)

El store (`packages/core/src/estado/tienda-dharma.ts`) fija `storageVersion = 2` y ejecuta `migrate()` cuando encuentra estado persistido de la versión 1:

- Para `inventory`, solo migra existencias de claves heredadas sin ambigüedad (`candidates.length === 1` en `seedProducts`). Cuando una clave antigua (`negro-m`, por ejemplo) correspondía a varios productos a la vez, no adivina el destino y conserva el stock base para evitar asignaciones erróneas.
- Para `cart`, resuelve la variante mediante el par `(productId, legacyVariantId)` (`variantsByProduct`), fusiona duplicados si corresponde y recorta la cantidad al stock disponible.
- Para `orders`, actualiza `items` con el nuevo `variantId` resuelto por `(productId, variantId)` conservando el historial previo.

### 3. Persistencia encapsulada y tolerante a fallos

- `AdaptadorAlmacenamiento` (`packages/core/src/almacenamiento/AdaptadorAlmacenamiento.ts`) desacopla el estado de `@dharma/core` respecto a la plataforma (`webStorage` en `apps/web/src/almacenamiento.ts`, distinto del adaptador móvil).
- Los helpers en `apps/web/src/admin/admin-utils.ts` (`readThreshold`, `saveThreshold`, `readAdminSession`, `writeAdminSession`), `apps/web/src/marketplace/catalog.ts` (`readRecentProducts`, `rememberProduct`) y `createFallbackId()` envuelven el acceso a Web Storage en `try/catch` y proveen respaldo cuando `crypto.randomUUID` no está disponible fuera de contextos seguros HTTPS.
- `hasImageStorageSpace()` (`apps/web/src/admin/product-photos.ts`) acota el peso total de fotografías codificadas en Data URL para no agotar la cuota de `localStorage`.

## Alternativas consideradas

| Opción | Ventajas | Desventajas | Motivo de descarte |
| --- | --- | --- | --- |
| Generar UUID aleatorios para cada variante | Garantiza unicidad sin codificación compuesta | Rompe la trazabilidad determinista de semillas (`seedProducts`) y dificulta reproducir pruebas de migración | Dificulta depurar inventario semilla y migraciones deterministas |
| Descartar todo el `localStorage` anterior en lugar de migrar v1 -> v2 | Implementación mínima sin código de compatibilidad | Borra el carrito y los pedidos existentes en navegadores con estado v1 | Pérdida innecesaria de datos cuando `(productId, variantId)` permite resolver el carrito y pedidos con seguridad |
| Persistir imágenes originales sin recompresión | Máxima fidelidad visual en admin | Agota rápido el límite aproximado de 5 MB de `localStorage` | Bloquea el alta de productos y ventas en el mismo navegador |

## Consecuencias

### Positivas

- Las operaciones de stock, carrito y reposición (`setVariantStock`, `addStock`, `checkout`, `updateOrderStatus`) operan sobre claves únicas por producto, color y talla.
- El storefront y el panel de administración siguen operando en memoria si el navegador bloquea `localStorage` o `sessionStorage`.

### Negativas

- Los datos viven exclusivamente en el navegador actual: no hay sincronización entre dispositivos ni control de concurrencia entre pestañas más allá de la rehidratación al evento `storage`.
- La cuota de `localStorage` limita la cantidad de imágenes locales subidas como archivo frente a URLs externas.

### Mitigaciones

- `MarketplaceLayout.tsx` escucha el evento `window.storage` para rehidratar cambios hechos desde `/admin` en otra pestaña.
- Al migrar a un backend real en fases posteriores, `AdaptadorAlmacenamiento` y los servicios de `@dharma/core` permiten reemplazar el origen de datos sin reescribir la lógica de variantes, cupones ni validación de RUT.
