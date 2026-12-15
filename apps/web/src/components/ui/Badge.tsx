
import type { HTMLAttributes } from "react";

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  variant?: "default" | "new" | "limited" | "founder";
};

export function Badge({
  children,
  variant = "default",
  className = "",
  ...props
}: BadgeProps) {
  const styles = {
    default: "bg-stone text-sumi",
    new: "bg-indigo text-white",
    limited: "bg-shu text-white",
    founder: "bg-sumi text-washi"
  };

  return (
    <span
      {...props}
      className={[
        "inline-flex rounded-brand px-2.5 py-1 text-xs font-medium leading-none",
        styles[variant],
        className
      ].join(" ")}
    >
      {children}
    </span>
  );
}
