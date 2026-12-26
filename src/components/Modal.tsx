import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  eyebrow?: string;
  children: ReactNode;
  size?: "sm" | "md";
}

/** Diálogo modal nativo: atrapa el foco, admite Escape y devuelve el foco al cerrar. */
export function Modal({ open, onClose, title, eyebrow, children, size = "md" }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className={`modal modal-${size}`}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      aria-labelledby="modal-title"
    >
      <div className="modal-card">
        <button type="button" className="icon-btn modal-close" onClick={onClose} aria-label="Cerrar">
          <X size={18} aria-hidden="true" />
        </button>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h2 id="modal-title">{title}</h2>
        <div className="modal-body">{children}</div>
      </div>
    </dialog>
  );
}
