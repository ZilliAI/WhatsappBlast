// ARQUIVO: /whatsapp-blast/frontend/src/App.jsx
import { useState } from 'react';
import Connections from './pages/Connections';
import Blast from './pages/Blast';

const navStyle = {
  display: 'flex',
  gap: 8,
  padding: '12px 24px',
  background: '#075e54',
  alignItems: 'center',
};

const logoStyle = {
  color: '#fff',
  fontSize: 18,
  fontWeight: 700,
  marginRight: 'auto',
};

export default function App() {
  const [page, setPage] = useState('connections');

  return (
    <div>
      <nav style={navStyle}>
        <span style={logoStyle}>WhatsApp Blast</span>
        <button
          onClick={() => setPage('connections')}
          style={{ background: page === 'connections' ? '#25d366' : 'rgba(255,255,255,0.15)', color: '#fff' }}
        >
          Conexões
        </button>
        <button
          onClick={() => setPage('blast')}
          style={{ background: page === 'blast' ? '#25d366' : 'rgba(255,255,255,0.15)', color: '#fff' }}
        >
          Disparos
        </button>
      </nav>

      <main style={{ padding: 24, maxWidth: 960, margin: '0 auto' }}>
        {page === 'connections' ? <Connections /> : <Blast />}
      </main>
    </div>
  );
}
