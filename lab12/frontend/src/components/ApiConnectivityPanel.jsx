import React, { useEffect, useState } from 'react';
import { clearApiLogs, subscribeApiLogs } from '../api/shopnestApi';
import { useShop } from '../context/ShopContext';

/**
 * Interactive API Connectivity Console showing:
 * - Backend health & PostgreSQL latency / table counts
 * - Live HTTP request/response telemetry (Method, Path, Status, Duration, X-Request-Id)
 * - Live REST API contract fetched from GET /api/health/endpoints
 */
export default function ApiConnectivityPanel() {
  const {
    showApiConsole,
    toggleApiConsole,
    dbStatus,
    dbInfo,
    apiEndpoints,
    checkDatabaseHealth,
    loadApiEndpoints,
    loadProducts,
    loadReviews,
  } = useShop();

  const [logs, setLogs] = useState([]);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    return subscribeApiLogs(setLogs);
  }, []);

  if (!showApiConsole) return null;

  const handleRunConnectivityCheck = async () => {
    setTesting(true);
    try {
      await Promise.all([
        checkDatabaseHealth(),
        loadApiEndpoints(),
        loadProducts(''),
        loadReviews(),
      ]);
    } finally {
      setTesting(false);
    }
  };

  return (
    <section className="container mt-4" aria-label="API Connectivity Console">
      <div className="state-inspector-card p-3 p-md-4 shadow-sm">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <div>
            <h2 className="h6 fw-bold mb-0 text-primary">
              Backend &amp; Frontend API Connectivity Console (Lab 12)
            </h2>
            <small className="text-secondary">
              Live HTTP telemetry between React SPA (<code>/api/*</code>) and NestJS + Neon PostgreSQL
            </small>
          </div>
          <div className="d-flex gap-2">
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={handleRunConnectivityCheck}
              disabled={testing}
            >
              {testing ? 'Testing...' : 'Ping Backend & Sync'}
            </button>
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary"
              onClick={clearApiLogs}
            >
              Clear Logs
            </button>
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary"
              onClick={toggleApiConsole}
            >
              Close
            </button>
          </div>
        </div>

        <div className="row g-3 mb-3 small">
          <div className="col-md-4">
            <div className="p-3 bg-light rounded h-100">
              <div className="fw-bold mb-1">Connection Status</div>
              <div>
                API:{' '}
                <span
                  className={`badge ${
                    dbStatus === 'connected'
                      ? 'text-bg-success'
                      : dbStatus === 'checking'
                        ? 'text-bg-secondary'
                        : 'text-bg-warning text-dark'
                  }`}
                >
                  {dbStatus}
                </span>
              </div>
              <div>
                Provider: {dbInfo?.provider || 'Offline fallback'}
              </div>
              <div>
                DB Latency:{' '}
                <strong>
                  {dbInfo?.dbLatencyMs !== undefined
                    ? `${dbInfo.dbLatencyMs} ms`
                    : 'n/a'}
                </strong>{' '}
                | Version: <code>{dbInfo?.apiVersion || 'n/a'}</code>
              </div>
            </div>
          </div>

          <div className="col-md-8">
            <div className="p-3 bg-light rounded h-100">
              <div className="fw-bold mb-1">
                PostgreSQL Table Counts (<code>GET /api/health</code>)
              </div>
              {dbInfo?.tables ? (
                <div className="d-flex flex-wrap gap-3 mt-2">
                  <span>
                    Products: <strong>{dbInfo.tables.products}</strong>
                  </span>
                  <span>
                    Users: <strong>{dbInfo.tables.users}</strong>
                  </span>
                  <span>
                    Cart Items: <strong>{dbInfo.tables.cartItems}</strong>
                  </span>
                  <span>
                    Orders: <strong>{dbInfo.tables.orders}</strong>
                  </span>
                  <span>
                    Reviews: <strong>{dbInfo.tables.reviews}</strong>
                  </span>
                </div>
              ) : (
                <span className="text-secondary">
                  Start the NestJS backend on port 3000 to view live PostgreSQL metrics.
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="row g-3 small">
          <div className="col-lg-7">
            <div className="fw-bold mb-2">
              Recent HTTP Requests ({logs.length})
            </div>
            <div
              className="table-responsive border rounded"
              style={{ maxHeight: '240px', overflowY: 'auto' }}
            >
              <table className="table table-sm table-hover mb-0 align-middle">
                <thead className="table-light">
                  <tr>
                    <th>Method</th>
                    <th>Endpoint</th>
                    <th>Status</th>
                    <th>Time</th>
                    <th>X-Request-Id</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center text-secondary py-3">
                        No API requests recorded yet.
                      </td>
                    </tr>
                  ) : (
                    logs.map((entry) => (
                      <tr key={`${entry.id}-${entry.timestamp}`}>
                        <td>
                          <span className="badge text-bg-dark">{entry.method}</span>
                        </td>
                        <td>
                          <code>{entry.path}</code>
                          {entry.error && (
                            <div className="text-danger">{entry.error}</div>
                          )}
                        </td>
                        <td>
                          <span
                            className={`badge ${
                              entry.ok ? 'text-bg-success' : 'text-bg-danger'
                            }`}
                          >
                            {entry.status || 'NET_ERR'}
                          </span>
                        </td>
                        <td className="text-nowrap">{entry.durationMs} ms</td>
                        <td>
                          <code className="text-secondary">
                            {entry.serverRequestId
                              ? entry.serverRequestId.slice(0, 8)
                              : '—'}
                          </code>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="col-lg-5">
            <div className="fw-bold mb-2">
              REST API Contract ({apiEndpoints.length})
            </div>
            <div
              className="border rounded p-2 bg-light"
              style={{ maxHeight: '240px', overflowY: 'auto' }}
            >
              {apiEndpoints.length === 0 ? (
                <p className="text-secondary mb-0 p-2">
                  Contract unavailable while backend is offline.
                </p>
              ) : (
                <ul className="list-unstyled mb-0 d-flex flex-column gap-1">
                  {apiEndpoints.map((ep) => (
                    <li
                      key={`${ep.method}-${ep.path}`}
                      className="d-flex justify-content-between align-items-center bg-white px-2 py-1 rounded border"
                    >
                      <span>
                        <span className="badge text-bg-secondary me-1">
                          {ep.method}
                        </span>
                        <code>{ep.path}</code>
                      </span>
                      <span
                        className={`badge ${
                          ep.auth
                            ? 'text-bg-warning text-dark'
                            : 'text-bg-light border text-dark'
                        }`}
                      >
                        {ep.auth ? 'JWT' : 'Public'}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
