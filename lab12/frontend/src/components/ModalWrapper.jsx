import React, { useEffect } from 'react';

/**
 * Reusable accessible React modal shell driven purely by declarative state.
 */
export default function ModalWrapper({
  isOpen,
  title,
  size = '',
  onClose,
  children,
  footer,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="react-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={`react-modal-dialog ${size ? `modal-${size}` : ''}`}>
        <div className="modal-content bg-white rounded-3 shadow-lg border-0 overflow-hidden">
          <div className="modal-header p-3 border-bottom d-flex justify-content-between align-items-center">
            <h2 className="modal-title fs-5 fw-bold mb-0">{title}</h2>
            <button
              type="button"
              className="btn-close"
              aria-label="Close modal"
              onClick={onClose}
            />
          </div>

          <div className="modal-body p-3 p-md-4">{children}</div>

          {footer && (
            <div className="modal-footer p-3 border-top bg-light d-flex justify-content-end gap-2">
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
