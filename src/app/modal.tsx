import { useRef, useEffect, ReactNode } from "react";
import { X } from "lucide-react";
export function Modal({
  close,
  children,
}: {
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="stack">
        <button className="round close" aria-label="Закрыть" onClick={close}>
          <X />
        </button>
        {children}
      </div>
    </dialog>
  );
}
