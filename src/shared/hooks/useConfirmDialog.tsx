import { useCallback, useMemo, useState } from "react";
import { ConfirmDialog } from "@/shared/components/ui/confirm-dialog";

type ConfirmDialogOptions = {
  cancelLabel?: string;
  confirmLabel?: string;
  description: string;
  title: string;
};

type ConfirmDialogState = ConfirmDialogOptions & {
  resolve: (value: boolean) => void;
};

export function useConfirmDialog() {
  const [state, setState] = useState<ConfirmDialogState | null>(null);

  const confirm = useCallback((options: ConfirmDialogOptions) => {
    return new Promise<boolean>((resolve) => {
      setState({ ...options, resolve });
    });
  }, []);

  const closeDialog = useCallback(
    (confirmed: boolean) => {
      state?.resolve(confirmed);
      setState(null);
    },
    [state],
  );

  const confirmDialog = useMemo(
    () => (
      <ConfirmDialog
        cancelLabel={state?.cancelLabel}
        confirmLabel={state?.confirmLabel}
        description={state?.description ?? ""}
        onConfirm={() => closeDialog(true)}
        onOpenChange={(open) => {
          if (!open) {
            closeDialog(false);
          }
        }}
        open={Boolean(state)}
        title={state?.title ?? ""}
      />
    ),
    [closeDialog, state],
  );

  return { confirm, confirmDialog };
}
