// ARQUIVO: /whatsapp-blast/frontend/src/components/QRCodeModal.jsx
import { useState, useEffect, useRef } from 'react';
import axios from 'axios';

export default function QRCodeModal({ connectionId, onClose, onConnected }) {
  const [qrCode, setQrCode] = useState(null);
  const [status, setStatus] = useState('connecting');
  const intervalRef = useRef(null);

  useEffect(() => {
    const poll = async () => {
      try {
        const { data: statusData } = await axios.get(`/api/connections/${connectionId}/status`);
        setStatus(statusData.status);

        if (statusData.status === 'connected') {
          clearInterval(intervalRef.current);
          onConnected();
          return;
        }

        if (statusData.status === 'qr') {
          const { data: qrData } = await axios.get(`/api/connections/${connectionId}/qr`);
          if (qrData.qrCode) setQrCode(qrData.qrCode);
        }
      } catch (_) {}
    };

    poll();
    intervalRef.current = setInterval(poll, 2000);
    return () => clearInterval(intervalRef.current);
  }, [connectionId]);

  const overlay = {
    position: 'fixed', inset: 0,
    background: 'rgba(0,0,0,0.55)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    zIndex: 1000,
  };

  const modal = {
    background: '#fff',
    borderRadius: 12,
    padding: 32,
    minWidth: 320,
    textAlign: 'center',
    boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
  };

  return (
    <div style={overlay} onClick={onClose}>
      <div style={modal} onClick={(e) => e.stopPropagation()}>
        <h3 style={{ marginBottom: 8, fontSize: 18 }}>Escanear QR Code</h3>
        <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 20 }}>
          Conexão: <strong>{connectionId}</strong>
        </p>

        {status === 'connected' ? (
          <p style={{ color: '#16a34a', fontWeight: 700 }}>✓ Conectado!</p>
        ) : qrCode ? (
          <>
            <img
              src={qrCode}
              alt="QR Code"
              style={{ width: 240, height: 240, display: 'block', margin: '0 auto 16px' }}
            />
            <p style={{ fontSize: 12, color: '#6b7280' }}>
              Abra o WhatsApp → Dispositivos Vinculados → Vincular dispositivo
            </p>
          </>
        ) : (
          <div style={{ padding: 40, color: '#9ca3af' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>⏳</div>
            <p>Aguardando geração do QR...</p>
          </div>
        )}

        <button
          onClick={onClose}
          style={{ marginTop: 20, background: '#e5e7eb', color: '#374151' }}
        >
          Fechar
        </button>
      </div>
    </div>
  );
}
