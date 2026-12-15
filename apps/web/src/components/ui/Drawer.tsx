
import type { ReactNode } from "react";
import { useEffect } from "react";
import { createPortal } from "react-dom";

type DrawerProps = {
  open: boolean;
  children: ReactNode;
  onClose: () => void;
};

export function Drawer({
  open,
  children,
  onClose
}: DrawerProps) {
  useEffect(() => {
    if (!open) return;

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-50">
      <button
        aria-label="Cerrar carrito"
        className="absolute inset-0 bg-sumi/60"
        onClick={onClose}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Carrito de compras"
        className="
          absolute right-0 top-0 h-dvh w-full max-w-md
          bg-washi shadow-2xl p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]
          overflow-y-auto overscroll-contain
        "
      >
        {children}
      </aside>
    </div>,
    document.body
  );
}
