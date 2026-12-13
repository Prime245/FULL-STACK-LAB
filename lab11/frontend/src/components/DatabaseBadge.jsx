import React from 'react';
import { useShop } from '../context/ShopContext';

export default function DatabaseBadge() {
  const { dbStatus, dbInfo, checkDatabaseHealth } = useShop();

  let badgeClass = 'badge text-bg-secondary fw-normal';
  let label = 'Checking DB...';

  if (dbStatus === 'connected') {
    badgeClass = 'badge text-bg-success fw-normal';
    label = `PostgreSQL (${dbInfo?.database || 'neondb'})`;
  } else if (dbStatus === 'offline') {
    badgeClass = 'badge text-bg-warning text-dark fw-normal';
    label = 'Local React State (API Offline)';
  }

  return (
    <button
      type="button"
      onClick={checkDatabaseHealth}
      className={`${badgeClass} border-0`}
      style={{ fontSize: '0.72rem', cursor: 'pointer' }}
      title="Click to re-check PostgreSQL connection health"
    >
      {label}
    </button>
  );
}
