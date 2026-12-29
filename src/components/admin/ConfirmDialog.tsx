"use client";

import { GlassModal } from "@/components/glass/GlassModal";
import { GlassButton } from "@/components/glass/GlassButton";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  onConfirm,
  onCancel,
  loading = false,
}: ConfirmDialogProps) {
  return (
    <GlassModal open={open} onClose={onCancel} title={title}>
      <p className="text-sm leading-relaxed text-graphite-500">{message}</p>
      <div className="mt-6 flex justify-end gap-2.5">
        <GlassButton variant="secondary" size="sm" onClick={onCancel} disabled={loading}>
          Cancel
        </GlassButton>
        <GlassButton variant="danger" size="sm" onClick={onConfirm} disabled={loading}>
          {loading ? "Processing..." : confirmLabel}
        </GlassButton>
      </div>
    </GlassModal>
  );
}
