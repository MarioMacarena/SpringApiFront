import type { TextareaHTMLAttributes } from "react";
import { cn } from "@/shared/lib/utils";

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement>;

export function Textarea({ className, ...props }: TextareaProps) {
  return (
    <textarea
      className={cn(
        "min-h-24 w-full resize-y rounded-md border border-[#cbd5d9] px-3 py-2 text-sm outline-none transition focus:border-[#1f7a6d] focus:ring-2 focus:ring-[#1f7a6d]/15 disabled:cursor-not-allowed disabled:bg-[#f3f6f7] disabled:text-[#8a98a0] aria-invalid:border-[#b3261e] aria-invalid:focus:border-[#b3261e] aria-invalid:focus:ring-[#b3261e]/15",
        className,
      )}
      {...props}
    />
  );
}
