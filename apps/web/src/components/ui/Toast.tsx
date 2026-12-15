
import type { ReactNode } from "react";

type ToastProps = {
  message: ReactNode;
  type?: "success" | "error" | "info";
};

export function Toast({
  message,
  type = "info"
}: ToastProps) {
  const colors = {
    success: "border-success",
    error: "border-shu",
    info: "border-indigo"
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className={[
        "fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-[max(1.25rem,env(safe-area-inset-right))] z-100",
        "bg-washi border-l-4 shadow-lg p-4 max-w-sm",
        colors[type]
      ].join(" ")}
    >
      {message}
    </div>
  );
}
