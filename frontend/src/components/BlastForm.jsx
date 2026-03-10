// ARQUIVO: /whatsapp-blast/frontend/src/components/BlastForm.jsx
import { useState } from 'react';
import axios from 'axios';

export default function BlastForm({ connections, onBlastStarted }) {
  const [connectionId, setConnectionId] = useState('');
  const [recipients, setRecipients] = useState('');
  const [message, setMessage] = useState('');
  const [file, setFile] = useState(null);
  const [delay, setDelay] = useState(3);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const connectedList = connections.filter((c) => c.status === 'connected');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    if (!connectionId) return setFeedback({ type: 'error', msg: 'Selecione uma conexão.' });
    if (!recipients.trim()) return setFeedback({ type: 'error', msg: 'Informe ao menos um número.' });
    if (!message.trim() && !file) return setFeedback({ type: 'error', msg: 'Informe mensagem ou arquivo.' });

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('connectionId', connectionId);
      formData.append('recipients', recipients.trim());
      formData.append('message', message);
      formData.append('delay', String(delay));
      if (file) formData.append('media', file);

      const { data } = await axios.post('/api/messages/blast', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setFeedback({ type: 'success', msg: `${data.queued} mensagem(ns) enfileirada(s)!` });
      onBlastStarted();
    } catch (err) {
      setFeedback({ type: 'error', msg: err.response?.data?.error || err.message });
    } finally {
      setLoading(false);
    }
  };

  const fieldStyle = { marginBottom: 16 };

  return (
    <form onSubmit={handleSubmit} style={{ background: '#fff', borderRadius: 10, padding: 24, border: '1px solid #e5e7eb' }}>
      <h3 style={{ marginBottom: 20, fontSize: 16 }}>Novo Disparo</h3>

      <div style={fieldStyle}>
        <label>Conexão *</label>
        <select value={connectionId} onChange={(e) => setConnectionId(e.target.value)}>
          <option value="">-- Selecione --</option>
          {connectedList.map((c) => (
            <option key={c.id} value={c.id}>{c.id}</option>
          ))}
        </select>
        {connectedList.length === 0 && (
          <p style={{ fontSize: 12, color: '#dc2626', marginTop: 4 }}>
            Nenhuma conexão ativa. Conecte um WhatsApp primeiro.
          </p>
        )}
      </div>

      <div style={fieldStyle}>
        <label>Números (um por linha, formato: 5511999999999) *</label>
        <textarea
          value={recipients}
          onChange={(e) => setRecipients(e.target.value)}
          rows={5}
          placeholder={'5511999999999\n5521988888888\n5531977777777'}
        />
      </div>

      <div style={fieldStyle}>
        <label>Mensagem</label>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={4}
          placeholder="Digite sua mensagem aqui..."
        />
      </div>

      <div style={fieldStyle}>
        <label>Arquivo de mídia (opcional)</label>
        <input
          type="file"
          accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx"
          onChange={(e) => setFile(e.target.files[0] || null)}
          style={{ border: 'none', padding: 0 }}
        />
        {file && (
          <p style={{ fontSize: 12, color: '#6b7280', marginTop: 4 }}>
            {file.name} ({(file.size / 1024).toFixed(1)} KB)
          </p>
        )}
      </div>

      <div style={{ ...fieldStyle, maxWidth: 180 }}>
        <label>Delay entre mensagens (segundos)</label>
        <input
          type="number"
          min={1}
          max={60}
          value={delay}
          onChange={(e) => setDelay(Number(e.target.value))}
        />
      </div>

      {feedback && (
        <div style={{
          padding: '10px 14px',
          borderRadius: 6,
          marginBottom: 16,
          background: feedback.type === 'success' ? '#dcfce7' : '#fee2e2',
          color: feedback.type === 'success' ? '#16a34a' : '#dc2626',
          fontSize: 14,
          fontWeight: 600,
        }}>
          {feedback.msg}
        </div>
      )}

      <button
        type="submit"
        disabled={loading || connectedList.length === 0}
        style={{ background: '#25d366', color: '#fff', padding: '10px 24px', fontSize: 15 }}
      >
        {loading ? 'Enfileirando...' : 'Disparar'}
      </button>
    </form>
  );
}
