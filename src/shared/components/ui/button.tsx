import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/shared/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
};

const variantClasses: Record<ButtonVariant, string> = {
  primary: "bg-[#1f7a6d] text-white hover:bg-[#186257]",
  secondary: "border border-[#c9d2d7] bg-white text-[#172026] hover:bg-[#eef3f3]",
  ghost: "text-[#52616b] hover:bg-[#edf2f2] hover:text-[#172026]",
  danger: "bg-[#b3261e] text-white hover:bg-[#8f1f18]",
};

export function Button({
  className,
  variant = "primary",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex h-10 items-center justify-center gap-2 rounded-md px-4 text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50",
        variantClasses[variant],
        className,
      )}
      type={type}
      {...props}
    />
  );
}
