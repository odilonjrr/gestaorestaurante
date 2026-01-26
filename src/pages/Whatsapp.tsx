import React, { useState, useEffect } from 'react';
import { MessageSquare, Smartphone, Loader2, CheckCircle2, Power, RefreshCw, Terminal } from 'lucide-react';
import { io, Socket } from 'socket.io-client';
import { API_URL } from '../config';

export function Whatsapp() {
  const [status, setStatus] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [logs, setLogs] = useState<string[]>([]);
  const [apiKey, setApiKey] = useState('');
  const [prompt, setPrompt] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    const loadConfig = async () => {
      try {
        const response = await fetch(`${API_URL}/config`);
        if (!response.ok) return;
        const data = await response.json();
        if (typeof data.prompt === 'string') {
          setPrompt(data.prompt);
        }
      } catch {
      }
    };

    loadConfig();
  }, []);

  const addLog = (msg: string) => {
    setLogs(prev => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev]);
  };

  useEffect(() => {
    const newSocket = io(API_URL);
    setSocket(newSocket);

    newSocket.on('connect', () => {
      addLog('Conectado ao servidor Backend.');
      setStatus('connecting');
    });

    newSocket.on('disconnect', () => {
      addLog('Desconectado do servidor Backend.');
      setStatus('disconnected');
    });

    newSocket.on('qr', (qr: unknown) => {
      const qrString = String(qr);
      setQrCode(qrString);
      setStatus('connecting');
      addLog('QR Code recebido. Escaneie agora.');
    });

    newSocket.on('status', (s: string) => {
      if (s === 'connected') {
        setStatus('connected');
        setQrCode(null);
        addLog('WhatsApp autenticado com sucesso!');
      }
    });

    return () => {
      newSocket.disconnect();
    };
  }, []);

  const handleConnect = () => {
    if (socket && !socket.connected) {
      socket.connect();
    }
    addLog('Verificando status do bot...');
  };

  const handleDisconnect = () => {
    setStatus('disconnected');
    setQrCode(null);
    addLog('Desconectado visualmente.');
  };

  const handleSaveConfig = async () => {
    try {
      setIsSaving(true);
      setSaveMessage(null);

      const response = await fetch(`${API_URL}/config`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          apiKey: apiKey || undefined,
          prompt: prompt || undefined
        })
      });

      if (!response.ok) {
        setSaveMessage('Erro ao salvar configurações. Verifique se o servidor está online.');
        return;
      }

      const data = await response.json();
      if (data.success) {
        setSaveMessage('Configurações salvas com sucesso.');
      } else {
        setSaveMessage(data.message || 'Não foi possível salvar as configurações.');
      }
    } catch {
      setSaveMessage('Erro ao salvar configurações. Verifique a conexão com o servidor.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-2">
            WhatsApp Bot IA <span className="text-green-500"><MessageSquare /></span>
          </h1>
          <p className="text-purple-200">Gerencie seu assistente virtual de atendimento</p>
        </div>
        <div className={`px-4 py-2 rounded-full border flex items-center gap-2 ${
          status === 'connected' 
            ? 'bg-green-500/20 border-green-500/50 text-green-400' 
            : status === 'connecting'
            ? 'bg-yellow-500/20 border-yellow-500/50 text-yellow-400'
            : 'bg-red-500/20 border-red-500/50 text-red-400'
        }`}>
          <div className={`w-3 h-3 rounded-full ${
            status === 'connected' ? 'bg-green-500' : status === 'connecting' ? 'bg-yellow-500' : 'bg-red-500'
          } animate-pulse`} />
          <span className="font-bold uppercase text-sm">
            {status === 'connected' ? 'Online' : status === 'connecting' ? 'Conectando' : 'Offline'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#1a1625] border border-purple-700/50 rounded-2xl p-6 flex flex-col items-center justify-center min-h-[400px] relative overflow-hidden">
          {status === 'disconnected' && (
            <div className="text-center space-y-6 z-10">
              <div className="bg-purple-900/50 p-6 rounded-full inline-block">
                <Smartphone className="w-16 h-16 text-purple-300" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Conectar WhatsApp</h3>
                <p className="text-gray-400 max-w-xs mx-auto">
                  Clique abaixo para iniciar o servidor e gerar o QR Code de conexão.
                </p>
              </div>
              <button 
                onClick={handleConnect}
                className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-8 rounded-xl transition-all shadow-lg shadow-green-600/20 flex items-center gap-2 mx-auto"
              >
                <Power className="w-5 h-5" />
                Iniciar Bot
              </button>
            </div>
          )}

          {status === 'connecting' && !qrCode && (
            <div className="text-center space-y-4 z-10">
              <Loader2 className="w-12 h-12 text-orange-500 animate-spin mx-auto" />
              <p className="text-white font-medium">Iniciando serviços...</p>
            </div>
          )}

          {status === 'connecting' && qrCode && (
            <div className="text-center space-y-6 z-10 w-full max-w-sm">
              <div className="bg-white p-4 rounded-xl shadow-2xl mx-auto w-64 h-64 flex items-center justify-center relative group">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=256x256&data=${encodeURIComponent(qrCode)}`}
                  alt="QR Code do WhatsApp"
                  className="w-full h-full"
                />
              </div>
              <div>
                <p className="text-white font-bold mb-1">Escaneie com seu WhatsApp</p>
                <p className="text-gray-400 text-sm">Abra o WhatsApp {'>'} Menu {'>'} Aparelhos conectados {'>'} Conectar aparelho</p>
              </div>
            </div>
          )}

          {status === 'connected' && (
            <div className="text-center space-y-6 z-10">
              <div className="bg-green-500/20 p-6 rounded-full inline-block border border-green-500/50">
                <CheckCircle2 className="w-20 h-20 text-green-500" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white mb-2">Bot Ativo</h3>
                <p className="text-green-400">O sistema está pronto para receber pedidos.</p>
              </div>
              <button 
                onClick={handleDisconnect}
                className="bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/50 font-bold py-2 px-6 rounded-xl transition-all flex items-center gap-2 mx-auto"
              >
                <Power className="w-4 h-4" />
                Desconectar
              </button>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-[#1a1625] border border-purple-700/50 rounded-2xl p-6">
            <h3 className="text-white font-bold mb-4 flex items-center gap-2">
              <Terminal className="w-5 h-5 text-orange-500" />
              Configuração da IA
            </h3>
            <div className="space-y-4">
              <div>
                <label className="text-gray-400 text-xs font-bold uppercase mb-2 block">OpenAI API Key</label>
                <input 
                  type="password" 
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="sk-..."
                  className="w-full bg-purple-900/30 border border-purple-700/50 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500"
                />
                <p className="text-gray-500 text-xs mt-2">
                  Necessário para a inteligência artificial processar os pedidos.
                </p>
              </div>
              <div>
                <label className="text-gray-400 text-xs font-bold uppercase mb-2 block">Prompt do Bot</label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Descreva como o assistente deve se comportar no atendimento..."
                  className="w-full bg-purple-900/30 border border-purple-700/50 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500 min-h-[120px] resize-y"
                />
                <p className="text-gray-500 text-xs mt-2">
                  Esse texto será usado como instrução principal para o modelo da OpenAI.
                </p>
              </div>
              <div className="flex items-center justify-between">
                <button
                  onClick={handleSaveConfig}
                  disabled={isSaving}
                  className="bg-green-600 hover:bg-green-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold py-2 px-6 rounded-xl transition-all"
                >
                  {isSaving ? 'Salvando...' : 'Salvar configurações'}
                </button>
                {saveMessage && (
                  <span className="text-xs text-gray-300">
                    {saveMessage}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="bg-black/40 border border-purple-700/30 rounded-2xl p-4 h-[300px] flex flex-col font-mono text-sm">
            <div className="flex items-center justify-between mb-2 pb-2 border-b border-purple-800/50">
              <span className="text-gray-400 text-xs">System Logs</span>
              <button onClick={() => setLogs([])} className="text-gray-500 hover:text-white">
                <RefreshCw className="w-3 h-3" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto space-y-1 custom-scrollbar">
              {logs.length === 0 && <span className="text-gray-600 italic">Aguardando logs...</span>}
              {logs.map((log, i) => (
                <div key={i} className="text-green-400/80 break-words">
                  {log}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

