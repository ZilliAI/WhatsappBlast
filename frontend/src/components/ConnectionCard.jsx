// ARQUIVO: /whatsapp-blast/frontend/src/components/ConnectionCard.jsx

const STATUS_CONFIG = {
  connected:   { color: '#16a34a', bg: '#dcfce7', label: 'Conectado' },
  qr:          { color: '#b45309', bg: '#fef9c3', label: 'Aguardando QR' },
  connecting:  { color: '#1d4ed8', bg: '#dbeafe', label: 'Conectando...' },
  disconnected:{ color: '#dc2626', bg: '#fee2e2', label: 'Desconectado' },
  not_found:   { color: '#6b7280', bg: '#f3f4f6', label: 'Não encontrado' },
};

export default function ConnectionCard({ connection, onScanQR, onDelete }) {
  const cfg = STATUS_CONFIG[connection.status] || STATUS_CONFIG.not_found;

  return (
    <div style={{
      background: '#fff',
      border: '1px solid #e5e7eb',
      borderRadius: 10,
      padding: 16,
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      marginBottom: 12,
    }}>
      {/* Indicador de status */}
      <div style={{
        width: 12, height: 12, borderRadius: '50%',
        background: cfg.color, flexShrink: 0,
      }} />

      {/* Info */}
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 700, fontSize: 15 }}>{connection.id}</div>
        <span style={{
          display: 'inline-block',
          marginTop: 4,
          padding: '2px 8px',
          borderRadius: 99,
          fontSize: 12,
          fontWeight: 600,
          color: cfg.color,
          background: cfg.bg,
        }}>
          {cfg.label}
        </span>
      </div>

      {/* Ações */}
      <div style={{ display: 'flex', gap: 8 }}>
        {(connection.status === 'qr' || connection.status === 'disconnected' || connection.status === 'connecting') && (
          <button onClick={onScanQR} style={{ background: '#f59e0b', color: '#fff' }}>
            Ver QR
          </button>
        )}
        <button onClick={onDelete} style={{ background: '#ef4444', color: '#fff' }}>
          Remover
        </button>
      </div>
    </div>
  );
}
