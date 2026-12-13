import React from 'react';
import { useNotification } from '../context/NotificationContext';

export default function NotificationBanner() {
  const { notifications, dismissNotification } = useNotification();

  if (!notifications.length) return null;

  return (
    <div className="container mt-3" role="status" aria-live="polite">
      <div className="d-flex flex-column gap-2">
        {notifications.map((n) => (
          <div
            key={n.id}
            className={`alert alert-${n.variant} alert-dismissible fade show mb-0 shadow-sm`}
          >
            <span>{n.message}</span>
            <button
              type="button"
              className="btn-close"
              aria-label="Dismiss notification"
              onClick={() => dismissNotification(n.id)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
