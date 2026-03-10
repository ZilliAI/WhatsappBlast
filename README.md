# WhatsApp Blast

Sistema local para disparos em massa via WhatsApp usando Node.js + React + Baileys.

## Pré-requisitos

- Node.js 18+
- npm 9+
- Acesso à rede (para conectar ao WhatsApp)

## Instalação

### Backend
```bash
cd backend
npm install
```

### Frontend
```bash
cd frontend
npm install
```

## Iniciar

### Terminal 1 — Backend
```bash
cd backend
npm start
# Rodando em http://201.89.66.18:3001
```

### Terminal 2 — Frontend
```bash
cd frontend
npm run dev
# Rodando em http://201.89.66.18:5173
```

Acesse no navegador: **http://201.89.66.18:5173**

## Como usar

### 1. Criar conexão
- Acesse a aba **Conexões**
- Clique em **Nova Conexão**
- Escaneie o QR Code com o WhatsApp no celular:
  - WhatsApp → Configurações → Dispositivos Vinculados → Vincular dispositivo

### 2. Disparar mensagens
- Acesse a aba **Disparos**
- Selecione a conexão ativa
- Cole os números (um por linha, formato internacional sem `+`: `5511999999999`)
- Digite a mensagem e/ou selecione um arquivo de mídia
- Ajuste o delay (padrão: 3 segundos entre mensagens)
- Clique em **Disparar**

## Estrutura de pastas

```
whatsapp-blast/
├── backend/
│   ├── server.js
│   ├── routes/
│   │   ├── connections.js
│   │   └── messages.js
│   ├── services/
│   │   ├── baileys.js      # gerencia conexões WhatsApp
│   │   └── queue.js        # fila sequencial de disparos
│   ├── sessions/           # dados de autenticação (gerado automaticamente)
│   ├── uploads/            # arquivos de mídia temporários (gerado automaticamente)
│   └── package.json
└── frontend/
    ├── src/
    │   ├── pages/
    │   │   ├── Connections.jsx
    │   │   └── Blast.jsx
    │   ├── components/
    │   │   ├── ConnectionCard.jsx
    │   │   ├── QRCodeModal.jsx
    │   │   └── BlastForm.jsx
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── vite.config.js
    └── package.json
```

## Notas

- **Sessões** são persistidas em `backend/sessions/` — você não precisará escanear o QR novamente após reiniciar
- **Delay mínimo** entre mensagens: 1 segundo (recomendado: 3–5s para evitar banimentos)
- Arquivos de mídia são deletados automaticamente após o envio
- Múltiplas conexões são suportadas simultaneamente
