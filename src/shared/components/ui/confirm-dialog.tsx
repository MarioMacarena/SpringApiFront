import { AlertTriangle } from "lucide-react";
import { Button } from "@/shared/components/ui/button";

type ConfirmDialogProps = {
  cancelLabel?: string;
  confirmLabel?: string;
  description: string;
  isConfirming?: boolean;
  onConfirm: () => void;
  onOpenChange: (open: boolean) => void;
  open: boolean;
  title: string;
};

export function ConfirmDialog({
  cancelLabel = "Cancel",
  confirmLabel = "Confirm",
  description,
  isConfirming = false,
  onConfirm,
  onOpenChange,
  open,
  title,
}: ConfirmDialogProps) {
  if (!open) {
    return null;
  }

  return (
    <div
      aria-modal="true"
      className="fixed inset-0 z-50 grid place-items-center bg-[#172026]/45 px-4"
      role="alertdialog"
    >
      <section className="w-full max-w-md rounded-md border border-[#dbe3e6] bg-white p-5 shadow-xl">
        <div className="flex gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-[#fde2df] text-[#8f1f18]">
            <AlertTriangle size={20} aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-[#172026]">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-[#52616b]">{description}</p>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <Button
            disabled={isConfirming}
            onClick={() => onOpenChange(false)}
            type="button"
            variant="secondary"
          >
            {cancelLabel}
          </Button>
          <Button disabled={isConfirming} onClick={onConfirm} type="button" variant="danger">
            {confirmLabel}
          </Button>
        </div>
      </section>
    </div>
  );
}
