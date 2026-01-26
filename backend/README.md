# Backend do Bot WhatsApp

Este é o servidor backend responsável por conectar ao WhatsApp e processar pedidos usando Inteligência Artificial.

## Como Iniciar

1. Abra um terminal nesta pasta `backend`.
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Inicie o servidor:
   ```bash
   npm start
   ```

## Configuração

- O servidor rodará na porta `3000`.
- O QR Code para conexão será exibido no terminal (e enviado para o frontend via Socket.io).
- Para configurar a OpenAI, edite o arquivo `bot.js` e insira sua API Key ou use um arquivo `.env`.

## Estrutura

- `index.js`: Servidor Express e Socket.io.
- `bot.js`: Lógica de conexão do WhatsApp (whatsapp-web.js) e processamento de mensagens.
