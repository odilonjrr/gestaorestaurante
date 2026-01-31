const { Client, LocalAuth } = require('whatsapp-web.js');
const OpenAI = require('openai');
const axios = require('axios');
const db = require('./db');

// Estado do bot em memória
let client;
let lastQr = null;
let botStatus = 'disconnected';

// Armazenamento de sessões (pode ser movido para banco externo em produção)
const sessions = {};

// Configurações
const EVOLUTION_API_URL = process.env.EVOLUTION_API_URL;
const EVOLUTION_API_KEY = process.env.EVOLUTION_API_KEY;
const EVOLUTION_INSTANCE = process.env.EVOLUTION_INSTANCE_NAME;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const ASSISTANT_ID = process.env.OPENAI_ASSISTANT_ID;

// Inicializa o cliente do OpenAI
const openai = new OpenAI({ apiKey: OPENAI_API_KEY });

// Verifica se está rodando em modo Evolution API ou Local
const isEvolutionMode = () => !!(EVOLUTION_API_URL && EVOLUTION_API_KEY);

// Inicializa o bot
const initBot = (io, onNewOrder) => {
  if (isEvolutionMode()) {
    console.log('🤖 Inicializando em modo Evolution API...');
    botStatus = 'connected'; // Assume conectado se configurado, o webhook atualizará status real se necessário
    io.emit('status', 'connected');
    return;
  }

  console.log('📱 Inicializando em modo Local (whatsapp-web.js)...');
  
  client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
    },
  });

  botStatus = 'connecting';

  client.on('qr', (qr) => {
    console.log('QR Code recebido!');
    lastQr = qr;
    io.emit('qr', qr);
    botStatus = 'disconnected';
    io.emit('status', 'disconnected');
  });

  client.on('ready', () => {
    console.log('WhatsApp Conectado!');
    botStatus = 'connected';
    io.emit('status', 'connected');
    lastQr = null;
  });

  client.on('message', async (msg) => {
    const text = msg.body || '';
    const from = msg.from.replace('@c.us', '');
    await handleIncomingMessage(from, text, msg, io, onNewOrder);
  });

  client.initialize();
};

// Envia mensagem (Abstração para suportar ambos os modos)
const sendMessage = async (to, text) => {
  if (isEvolutionMode()) {
    try {
        const url = `${EVOLUTION_API_URL}/message/sendText/${EVOLUTION_INSTANCE}`;
        await axios.post(url, {
            number: to,
            options: { delay: 1200, presence: "composing", linkPreview: false },
            textMessage: { text: text }
        }, {
            headers: { 'apikey': EVOLUTION_API_KEY }
        });
    } catch (error) {
        console.error('Erro ao enviar mensagem via Evolution API:', error.response?.data || error.message);
    }
  } else {
    if (client) {
      const chatId = `${to}@c.us`;
      await client.sendMessage(chatId, text);
    }
  }
};

// Processa mensagens recebidas (Webhook ou Local)
const handleIncomingMessage = async (from, text, rawMsg, io, onNewOrder) => {
  console.log(`Mensagem de ${from}:`, text);

  // Lógica principal do Bot (IA ou Fluxo)
  const response = await processMessageLogic(from, text);

  // Envia resposta
  if (response.text) {
    await sendMessage(from, response.text);
  }

  // Se gerou pedido
  if (response.order) {
    const fullOrder = {
      ...response.order,
      cliente: response.clienteName || from, // Tenta pegar nome se disponível
      telefone: from,
      origem: 'Bot WhatsApp',
    };

    io.emit('new-order', fullOrder);
    if (onNewOrder) onNewOrder(fullOrder);
    
    await sendMessage(from, '✅ Pedido confirmado! Enviando para a cozinha. Obrigado pela preferência!');
  }
};

// Webhook Handler para Evolution API
const handleEvolutionWebhook = async (req, io, onNewOrder) => {
    try {
        const data = req.body;
        // Verifica o tipo de evento (adapte conforme o payload do Evolution)
        if (data.type === 'messages.upsert') {
            const messageData = data.data;
            if (!messageData.key.fromMe) {
                const from = messageData.key.remoteJid.replace('@s.whatsapp.net', '');
                const text = messageData.message?.conversation || messageData.message?.extendedTextMessage?.text || '';
                
                if (text) {
                    await handleIncomingMessage(from, text, null, io, onNewOrder);
                }
            }
        }
    } catch (error) {
        console.error('Erro ao processar webhook:', error);
    }
};

// Lógica de Processamento (IA / Regras)
// Esta função é agnóstica à plataforma (Local ou Evolution)
const processMessageLogic = async (from, text) => {
    // Busca configurações dinâmicas (prioridade: Banco de Dados > Variável de Ambiente)
    const settings = db.getSettings() || {};
    const currentApiKey = settings.apiKey || OPENAI_API_KEY;
    const currentAssistantId = settings.assistantId || ASSISTANT_ID; // Se quiser permitir configurar ID também
    const systemPrompt = settings.prompt || "Você é um assistente virtual de um restaurante.";

    // Se tivermos IA configurada
    if (currentApiKey && currentAssistantId) {
        try {
            // Cria thread se não existir
            if (!sessions[from]) sessions[from] = { threadId: null };
            
            if (!sessions[from].threadId) {
                const thread = await openai.beta.threads.create(); // Nota: Precisamos instanciar OpenAI com a key dinâmica se mudar
                sessions[from].threadId = thread.id;
            }
            
            // ATENÇÃO: A instância 'openai' foi criada no topo com a ENV VAR.
            // Precisamos recriar a instância se a chave vier do banco.
            const currentOpenAI = new OpenAI({ apiKey: currentApiKey });

            // Adiciona mensagem
            await currentOpenAI.beta.threads.messages.create(sessions[from].threadId, {
                role: "user",
                content: text
            });

            // Roda o assistente
            const run = await currentOpenAI.beta.threads.runs.create(sessions[from].threadId, {
                assistant_id: currentAssistantId,
                instructions: systemPrompt // Sobrescreve instruções se fornecido
            });

            // Aguarda conclusão (polling simples)
            let runStatus = await currentOpenAI.beta.threads.runs.retrieve(sessions[from].threadId, run.id);
            while (runStatus.status !== 'completed') {
                await new Promise(resolve => setTimeout(resolve, 1000));
                runStatus = await currentOpenAI.beta.threads.runs.retrieve(sessions[from].threadId, run.id);
                
                if (runStatus.status === 'failed') throw new Error('Falha na execução do assistente');
            }

            // Pega mensagens
            const messages = await currentOpenAI.beta.threads.messages.list(sessions[from].threadId);
            const lastMessage = messages.data[0].content[0].text.value;

            return { text: lastMessage };

        } catch (error) {
            console.error('Erro na IA:', error);
            return { text: 'Desculpe, estou com dificuldades técnicas no momento.' };
        }
    }

    // Fallback simples se sem IA
    return { text: `Você disse: ${text}. (Configure a OpenAI no Menu ou Variáveis de Ambiente para inteligência real)` };
};

// Getters
const getLastQr = () => lastQr;
const getStatus = () => botStatus;

module.exports = {
  initBot,
  getLastQr,
  getStatus,
  handleEvolutionWebhook
};
