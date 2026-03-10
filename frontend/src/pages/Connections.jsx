// ARQUIVO: /whatsapp-blast/frontend/src/pages/Connections.jsx
import { useState, useEffect } from 'react';
import axios from 'axios';
import ConnectionCard from '../components/ConnectionCard';
import QRCodeModal from '../components/QRCodeModal';

export default function Connections() {
  const [connections, setConnections] = useState([]);
  const [qrModal, setQrModal] = useState(null); // connectionId ou null
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState(null);

  const fetchConnections = async () => {
    try {
      const { data } = await axios.get('/api/connections');
      setConnections(data);
    } catch (_) {}
  };

  // Polling a cada 3s
  useEffect(() => {
    fetchConnections();
    const interval = setInterval(fetchConnections, 3000);
    return () => clearInterval(interval);
  }, []);

  const createConnection = async () => {
    setCreating(true);
    setError(null);
    try {
      const { data } = await axios.post('/api/connections');
      setQrModal(data.connectionId);
      await fetchConnections();
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setCreating(false);
    }
  };

  const deleteConnection = async (id) => {
    if (!confirm(`Remover conexão ${id}?`)) return;
    try {
      await axios.delete(`/api/connections/${id}`);
      await fetchConnections();
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 20, gap: 12 }}>
        <h2 style={{ flex: 1, fontSize: 20 }}>Conexões WhatsApp</h2>
        <button
          onClick={createConnection}
          disabled={creating}
          style={{ background: '#25d366', color: '#fff' }}
        >
          {creating ? 'Criando...' : '+ Nova Conexão'}
        </button>
      </div>

      {error && (
        <div style={{ background: '#fee2e2', color: '#dc2626', padding: '10px 14px', borderRadius: 6, marginBottom: 16, fontSize: 14 }}>
          {error}
        </div>
      )}

      {connections.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 60, color: '#9ca3af' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>📱</div>
          <p>Nenhuma conexão criada ainda.</p>
          <p style={{ fontSize: 13, marginTop: 4 }}>Clique em "Nova Conexão" para começar.</p>
        </div>
      ) : (
        connections.map((conn) => (
          <ConnectionCard
            key={conn.id}
            connection={conn}
            onScanQR={() => setQrModal(conn.id)}
            onDelete={() => deleteConnection(conn.id)}
          />
        ))
      )}

      {qrModal && (
        <QRCodeModal
          connectionId={qrModal}
          onClose={() => setQrModal(null)}
          onConnected={() => {
            setQrModal(null);
            fetchConnections();
          }}
        />
      )}
    </div>
  );
}
