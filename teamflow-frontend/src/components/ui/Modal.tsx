
import {
  useEffect,
  useRef,
  type ReactNode,
} from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

const sizes = {
  sm: 'max-w-sm',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
};

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="teamflow-modal-title"
      aria-describedby={
        description ? 'teamflow-modal-description' : undefined
      }
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          onClose();
        }
      }}
      className={[
        'm-auto w-[calc(100%-2rem)] rounded-xl border-0',
        'bg-white p-0 shadow-xl backdrop:bg-slate-900/40',
        'backdrop:backdrop-blur-[2px]',
        sizes[size],
      ].join(' ')}
    >
      <div className="flex items-start justify-between border-b border-slate-100 px-5 py-4">
        <div>
          <h2
            id="teamflow-modal-title"
            className="text-lg font-semibold text-slate-900"
          >
            {title}
          </h2>

          {description && (
            <p
              id="teamflow-modal-description"
              className="mt-1 text-sm text-slate-500"
            >
              {description}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        >
          <X size={18} />
        </button>
      </div>

      <div className="p-5">
        {children}
      </div>

      {footer && (
        <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-4">
          {footer}
        </div>
      )}
    </dialog>
  );
}
