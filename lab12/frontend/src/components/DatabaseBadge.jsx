import React from 'react';
import { useShop } from '../context/ShopContext';

export default function DatabaseBadge() {
  const { dbStatus, dbInfo, checkDatabaseHealth } = useShop();

  let badgeClass = 'badge text-bg-secondary fw-normal';
  let label = 'Checking API...';

  if (dbStatus === 'connected') {
    badgeClass = 'badge text-bg-success fw-normal';
    const latency =
      dbInfo?.dbLatencyMs !== undefined ? ` · ${dbInfo.dbLatencyMs}ms` : '';
    label = `API + PostgreSQL (${dbInfo?.database || 'neondb'}${latency})`;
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
      title="Click to re-check NestJS API & PostgreSQL connection health"
    >
      {label}
    </button>
  );
}
