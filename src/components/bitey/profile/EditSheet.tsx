import type { ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";

export function EditSheet({
  open,
  onOpenChange,
  title,
  description,
  children,
  onSave,
  saving,
  saveLabel = "Save changes",
  canSave = true,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  description: string;
  children: ReactNode;
  onSave?: () => void;
  saving?: boolean;
  saveLabel?: string;
  canSave?: boolean;
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="mx-auto max-h-[92dvh] max-w-lg rounded-t-[2rem] border-glass-border">
        <div className="overflow-y-auto px-5 pb-[max(env(safe-area-inset-bottom),1.25rem)] pt-3 sm:px-6">
          <DrawerTitle className="text-heading">{title}</DrawerTitle>
          <DrawerDescription className="mt-1 text-sm text-muted-foreground">{description}</DrawerDescription>
          <div className="mt-6 space-y-6">{children}</div>
          {onSave && (
            <button
              type="button"
              onClick={onSave}
              disabled={saving || !canSave}
              className="press mt-8 flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-4 text-[15px] font-semibold text-primary-foreground shadow-float disabled:opacity-50"
            >
              {saving && <Loader2 className="size-4 animate-spin" />}
              {saveLabel}
            </button>
          )}
        </div>
      </DrawerContent>
    </Drawer>
  );
}

export function Field({ label, hint, children, htmlFor }: { label: string; hint?: string; children: ReactNode; htmlFor?: string }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="block text-sm font-semibold">
        {label}
      </label>
      {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
      <div className="mt-2">{children}</div>
    </div>
  );
}
