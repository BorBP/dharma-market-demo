import { products } from "@dharma/core";
import { Link, Navigate, Route, Routes, useParams } from "react-router-dom";
import { useDharmaStore } from "./tienda";

function CatalogPreview() {
  const carrito = useDharmaStore((s) => s.cart);
  const agregar = useDharmaStore((s) => s.addToCart);
  const reiniciar = useDharmaStore((s) => s.resetDemo);

  const totalItems = carrito.reduce((suma, item) => suma + item.quantity, 0);

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-4 py-6 sm:px-8">
        <Link className="font-display text-3xl" to="/">
          Dharma <span className="text-shu">動</span>
        </Link>
        <div className="flex flex-wrap items-center gap-4">
          <Link className="underline" to="/admin">
            Admin
          </Link>
          <span>Carrito: {totalItems}</span>
          <button type="button" className="border border-sumi px-4 py-2" onClick={reiniciar}>
            Reiniciar demo
          </button>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl grid-cols-2 gap-6 p-8 md:grid-cols-4">
        {products.map((producto) => {
          const variante = producto.variants[0];
          return (
            <article key={producto.id} className="border border-border p-4">
              <img
                src={producto.images[0]}
                alt={producto.name}
                className="aspect-square w-full object-cover"
              />
              <h2 className="mt-3 font-display text-lg">
                <Link className="hover:underline" to={`/producto/${encodeURIComponent(producto.slug)}`}>
                  {producto.name}
                </Link>
              </h2>
              <p className="text-muted">${producto.price.toLocaleString("es-CL")}</p>
              <button
                type="button"
                disabled={!variante}
                className="mt-3 w-full bg-sumi py-2 text-washi"
                onClick={() =>
                  variante &&
                  agregar({ productId: producto.id, variantId: variante.id, quantity: 1 })
                }
              >
                Agregar
              </button>
            </article>
          );
        })}
      </main>
    </>
  );
}

function RoutePlaceholder({ title, description }: { title: string; description: string }) {
  return (
    <main className="mx-auto max-w-2xl space-y-4 px-4 py-12 sm:px-8">
      <h1 className="font-display text-3xl">{title}</h1>
      <p className="text-muted">{description}</p>
      <Link className="inline-block underline" to="/">
        Volver al catálogo
      </Link>
    </main>
  );
}

function ProductPlaceholder() {
  const { slug } = useParams<{ slug: string }>();
  return (
    <RoutePlaceholder
      title="Ficha de producto"
      description={`Ruta preparada para ${slug ?? "producto"}; la vista completa se integra en el siguiente PR.`}
    />
  );
}

export default function App() {
  return (
    <div className="min-h-screen bg-washi text-sumi">
      <Routes>
        <Route path="/" element={<CatalogPreview />} />
        <Route path="/producto/:slug" element={<ProductPlaceholder />} />
        <Route
          path="/admin/*"
          element={
            <RoutePlaceholder
              title="Administración"
              description="Ruta SPA preparada; el panel completo se integra en el siguiente PR."
            />
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}
