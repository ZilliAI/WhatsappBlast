// ARQUIVO: /whatsapp-blast/frontend/src/pages/Blast.jsx
import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import BlastForm from '../components/BlastForm';

function QueuePanel({ status }) {
  if (!status) return null;

  const { isProcessing, pendingTasks, current, stats } = status;

  const barWidth = stats.total > 0
    ? Math.round(((stats.sent + stats.failed) / stats.total) * 100)
    : 0;

  return (
    <div style={{
      background: '#fff',
      border: '1px solid #e5e7eb',
      borderRadius: 10,
      padding: 20,
      marginTop: 24,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 16, gap: 8 }}>
        <h3 style={{ flex: 1, fontSize: 15 }}>Status da Fila</h3>
        {isProcessing && (
          <span style={{ fontSize: 12, color: '#1d4ed8', fontWeight: 600, background: '#dbeafe', padding: '2px 8px', borderRadius: 99 }}>
            Processando...
          </span>
        )}
        {!isProcessing && stats.total > 0 && (
          <span style={{ fontSize: 12, color: '#16a34a', fontWeight: 600, background: '#dcfce7', padding: '2px 8px', borderRadius: 99 }}>
            Concluído
          </span>
        )}
      </div>

      {/* Barra de progresso */}
      {stats.total > 0 && (
        <div style={{ marginBottom: 16 }}>
          <div style={{ background: '#e5e7eb', borderRadius: 99, height: 8, overflow: 'hidden' }}>
            <div style={{
              width: `${barWidth}%`,
              height: '100%',
              background: '#25d366',
              transition: 'width 0.3s ease',
            }} />
          </div>
          <p style={{ fontSize: 12, color: '#6b7280', marginTop: 4 }}>{barWidth}% concluído</p>
        </div>
      )}

      {/* Estatísticas */}
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: current ? 12 : 0 }}>
        {[
          { label: 'Total', value: stats.total, color: '#374151' },
          { label: 'Enviados', value: stats.sent, color: '#16a34a' },
          { label: 'Falhas', value: stats.failed, color: '#dc2626' },
          { label: 'Tarefas pendentes', value: pendingTasks, color: '#1d4ed8' },
        ].map(({ label, value, color }) => (
          <div key={label} style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 22, fontWeight: 700, color }}>{value}</div>
            <div style={{ fontSize: 11, color: '#9ca3af' }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Mensagem atual */}
      {current && (
        <div style={{ fontSize: 13, color: '#6b7280', marginTop: 8, borderTop: '1px solid #f3f4f6', paddingTop: 10 }}>
          Enviando para <strong>{current.recipient}</strong> ({current.index}/{current.total}) — conexão {current.connectionId}
        </div>
      )}

      {/* Erros */}
      {stats.errors.length > 0 && (
        <details style={{ marginTop: 12 }}>
          <summary style={{ fontSize: 13, color: '#dc2626', cursor: 'pointer', fontWeight: 600 }}>
            {stats.errors.length} erro(s)
          </summary>
          <ul style={{ marginTop: 8, paddingLeft: 20, fontSize: 12, color: '#6b7280' }}>
            {stats.errors.map((e, i) => <li key={i}>{e}</li>)}
          </ul>
        </details>
      )}
    </div>
  );
}

export default function Blast() {
  const [connections, setConnections] = useState([]);
  const [queueStatus, setQueueStatus] = useState(null);
  const [polling, setPolling] = useState(false);
  const pollRef = useRef(null);

  const fetchConnections = async () => {
    try {
      const { data } = await axios.get('/api/connections');
      setConnections(data);
    } catch (_) {}
  };

  const fetchQueue = async () => {
    try {
      const { data } = await axios.get('/api/messages/queue');
      setQueueStatus(data);
      // Para polling quando fila estiver ociosa
      if (!data.isProcessing && polling) {
        setPolling(false);
      }
    } catch (_) {}
  };

  // Polling de conexões a cada 5s
  useEffect(() => {
    fetchConnections();
    const iv = setInterval(fetchConnections, 5000);
    return () => clearInterval(iv);
  }, []);

  // Polling da fila — ativo apenas quando disparando
  useEffect(() => {
    if (polling) {
      fetchQueue();
      pollRef.current = setInterval(fetchQueue, 2000);
    } else {
      clearInterval(pollRef.current);
    }
    return () => clearInterval(pollRef.current);
  }, [polling]);

  const handleBlastStarted = () => {
    setPolling(true);
    fetchQueue();
  };

  const resetStats = async () => {
    await axios.post('/api/messages/queue/reset');
    await fetchQueue();
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={{ flex: 1, fontSize: 20 }}>Disparos em Massa</h2>
        {queueStatus?.stats?.total > 0 && !queueStatus?.isProcessing && (
          <button onClick={resetStats} style={{ background: '#e5e7eb', color: '#374151', fontSize: 13 }}>
            Zerar estatísticas
          </button>
        )}
      </div>

      <BlastForm connections={connections} onBlastStarted={handleBlastStarted} />
      <QueuePanel status={queueStatus} />
    </div>
  );
}
