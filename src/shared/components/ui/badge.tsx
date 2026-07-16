import type { HTMLAttributes } from "react";
import { cn } from "@/shared/lib/utils";

type BadgeTone = "neutral" | "success" | "warning" | "danger";

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: BadgeTone;
};

const toneClasses: Record<BadgeTone, string> = {
  neutral: "bg-[#edf1f2] text-[#52616b]",
  success: "bg-[#dff3ea] text-[#176348]",
  warning: "bg-[#fff3d6] text-[#7a5400]",
  danger: "bg-[#fde2df] text-[#8f1f18]",
};

export function Badge({ className, tone = "neutral", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex h-7 items-center rounded-full px-3 text-xs font-medium",
        toneClasses[tone],
        className,
      )}
      {...props}
    />
  );
}
