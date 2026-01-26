import { useState, useEffect } from 'react'
import { Settings, Bell, Lock, Palette, Globe, DollarSign, ChevronLeft, Save, Moon, Sun, Smartphone, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { API_URL } from '../config'

const settingsSections = [
  { id: 'notificacoes', title: 'Notificações', icon: Bell, description: 'Gerencie alertas e notificações do sistema' },
  { id: 'seguranca', title: 'Segurança', icon: Lock, description: 'Senhas, autenticação e controle de acesso' },
  { id: 'aparencia', title: 'Aparência', icon: Palette, description: 'Temas, cores e personalização visual' },
  { id: 'idioma', title: 'Idioma', icon: Globe, description: 'Configurações de idioma e região' },
  { id: 'pagamentos', title: 'Pagamentos', icon: DollarSign, description: 'Formas de pagamento e integração fiscal' },
  { id: 'geral', title: 'Geral', icon: Settings, description: 'Configurações gerais do restaurante' },
]

export function Configuracoes() {
  const [activeSection, setActiveSection] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  
  // States for forms
  const [restaurantInfo, setRestaurantInfo] = useState({
    nome: 'RestaurantePro',
    cnpj: '',
    telefone: '',
    email: '',
    logo: '',
    logoBackground: ''
  })

  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    sms: false,
    promo: true,
    whatsappClients: false
  })

  const [security, setSecurity] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    twoFactor: false
  })

  const [theme, setTheme] = useState('dark') // dark, light, system
  const [customBackground, setCustomBackground] = useState('')
  const [primaryColor, setPrimaryColor] = useState('')
  const [language, setLanguage] = useState('pt-BR')
  const [payment, setPayment] = useState({
    pixKey: '',
    creditCardGateway: '',
    taxId: ''
  })

  useEffect(() => {
    fetch(`${API_URL}/config`)
      .then(res => res.json())
      .then(data => {
        if (data) {
          if (data.restaurantInfo) setRestaurantInfo(data.restaurantInfo)
          if (data.notifications) setNotifications(data.notifications)
          if (data.security) setSecurity(prev => ({ ...prev, ...data.security }))
          if (data.theme) setTheme(data.theme)
          if (data.customBackground) setCustomBackground(data.customBackground)
          if (data.primaryColor) setPrimaryColor(data.primaryColor)
          if (data.language) setLanguage(data.language)
          if (data.payment) setPayment(data.payment)
        }
      })
      .catch(err => console.error('Erro ao carregar configurações:', err))
      .finally(() => setIsLoading(false))
  }, [])

  const handleSave = async (section: string) => {
    let payload = {}
    switch (section) {
      case 'notificacoes': payload = { notifications }; break;
      case 'seguranca': payload = { security: { twoFactor: security.twoFactor } }; break;
      case 'aparencia': payload = { theme, customBackground, primaryColor, restaurantInfo: { ...restaurantInfo } }; break;
      case 'idioma': payload = { language }; break;
      case 'pagamentos': payload = { payment }; break;
      case 'geral': payload = { restaurantInfo }; break;
    }

    try {
      const res = await fetch(`${API_URL}/config`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      
      if (res.ok) {
        toast.success('Configurações salvas com sucesso!')
        // Trigger update in Layout
        window.dispatchEvent(new Event('settingsUpdated'))
      } else {
        toast.error('Erro ao salvar configurações.')
      }
    } catch (error) {
      console.error('Erro ao salvar:', error)
      toast.error('Erro de conexão ao salvar.')
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full min-h-[400px]">
        <Loader2 className="w-12 h-12 text-purple-500 animate-spin" />
      </div>
    )
  }

  const renderContent = () => {
    switch (activeSection) {
      case 'notificacoes':
        return (
          <div className="space-y-6">
             <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-purple-900/30 rounded-xl border border-purple-500/30">
                  <div>
                    <h3 className="text-white font-semibold">Notificações por Email</h3>
                    <p className="text-purple-300 text-sm">Receba resumos diários e alertas importantes</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" checked={notifications.email} onChange={e => setNotifications({...notifications, email: e.target.checked})} className="sr-only peer" />
                    <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 bg-purple-900/30 rounded-xl border border-purple-500/30">
                  <div>
                    <h3 className="text-white font-semibold">Notificações Push</h3>
                    <p className="text-purple-300 text-sm">Alertas em tempo real no navegador</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" checked={notifications.push} onChange={e => setNotifications({...notifications, push: e.target.checked})} className="sr-only peer" />
                    <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 bg-purple-900/30 rounded-xl border border-purple-500/30">
                  <div>
                    <h3 className="text-white font-semibold">SMS / WhatsApp</h3>
                    <p className="text-purple-300 text-sm">Mensagens urgentes e confirmações</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" checked={notifications.sms} onChange={e => setNotifications({...notifications, sms: e.target.checked})} className="sr-only peer" />
                    <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                  </label>
                </div>
                <div className="flex items-center justify-between p-4 bg-purple-900/30 rounded-xl border border-purple-500/30">
                  <div>
                    <h3 className="text-white font-semibold">Notificações WhatsApp (Clientes)</h3>
                    <p className="text-purple-300 text-sm">Enviar atualizações de status do pedido para o cliente</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" checked={notifications.whatsappClients} onChange={e => setNotifications({...notifications, whatsappClients: e.target.checked})} className="sr-only peer" />
                    <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                  </label>
              </div>
             </div>
             <button 
                onClick={() => handleSave('notificacoes')} 
                className={`px-6 py-3 text-white font-semibold rounded-xl hover:shadow-lg transition-all flex items-center gap-2 ${!primaryColor ? 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:shadow-purple-500/50' : ''}`}
                style={primaryColor ? { backgroundColor: primaryColor, boxShadow: `0 4px 14px 0 ${primaryColor}80` } : {}}
             >
               <Save className="w-5 h-5" /> Salvar Preferências
             </button>
          </div>
        )
      
      case 'seguranca':
        return (
          <div className="space-y-6">
            <div className="bg-purple-900/30 p-6 rounded-2xl border border-purple-500/30">
              <h3 className="text-white font-bold mb-4">Alterar Senha</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-purple-300 text-sm mb-1 block">Senha Atual</label>
                  <input type="password" value={security.currentPassword} onChange={e => setSecurity({...security, currentPassword: e.target.value})} className="w-full bg-purple-950/50 border border-purple-700/30 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500" />
                </div>
                <div>
                  <label className="text-purple-300 text-sm mb-1 block">Nova Senha</label>
                  <input type="password" value={security.newPassword} onChange={e => setSecurity({...security, newPassword: e.target.value})} className="w-full bg-purple-950/50 border border-purple-700/30 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500" />
                </div>
                <div>
                  <label className="text-purple-300 text-sm mb-1 block">Confirmar Nova Senha</label>
                  <input type="password" value={security.confirmPassword} onChange={e => setSecurity({...security, confirmPassword: e.target.value})} className="w-full bg-purple-950/50 border border-purple-700/30 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500" />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between p-6 bg-purple-900/30 rounded-2xl border border-purple-500/30">
               <div>
                  <h3 className="text-white font-semibold">Autenticação em Dois Fatores (2FA)</h3>
                  <p className="text-purple-300 text-sm">Adicione uma camada extra de segurança</p>
               </div>
               <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" checked={security.twoFactor} onChange={e => setSecurity({...security, twoFactor: e.target.checked})} className="sr-only peer" />
                  <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
               </label>
            </div>

            <button 
                onClick={() => handleSave('seguranca')} 
                className={`px-6 py-3 text-white font-semibold rounded-xl hover:shadow-lg transition-all flex items-center gap-2 ${!primaryColor ? 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:shadow-purple-500/50' : ''}`}
                style={primaryColor ? { backgroundColor: primaryColor, boxShadow: `0 4px 14px 0 ${primaryColor}80` } : {}}
            >
               <Save className="w-5 h-5" /> Atualizar Segurança
            </button>
          </div>
        )

      case 'aparencia':
        return (
          <div className="space-y-6">
            <h3 className="text-white font-bold mb-4">Tema do Sistema</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button onClick={() => setTheme('light')} className={`p-4 rounded-xl border-2 flex flex-col items-center gap-3 transition-all ${theme === 'light' ? 'border-purple-500 bg-purple-500/20' : 'border-gray-700 bg-gray-800/50 hover:border-gray-500'}`}>
                <Sun className="w-8 h-8 text-yellow-400" />
                <span className="text-white font-medium">Claro</span>
              </button>
              <button onClick={() => setTheme('dark')} className={`p-4 rounded-xl border-2 flex flex-col items-center gap-3 transition-all ${theme === 'dark' ? 'border-purple-500 bg-purple-500/20' : 'border-gray-700 bg-gray-800/50 hover:border-gray-500'}`}>
                <Moon className="w-8 h-8 text-purple-400" />
                <span className="text-white font-medium">Escuro</span>
              </button>
              <button onClick={() => setTheme('system')} className={`p-4 rounded-xl border-2 flex flex-col items-center gap-3 transition-all ${theme === 'system' ? 'border-purple-500 bg-purple-500/20' : 'border-gray-700 bg-gray-800/50 hover:border-gray-500'}`}>
                <Smartphone className="w-8 h-8 text-blue-400" />
                <span className="text-white font-medium">Sistema</span>
              </button>
            </div>
            
            <div className="bg-purple-900/30 p-6 rounded-2xl border border-purple-500/30">
                <h3 className="text-white font-bold mb-4">Cores de Fundo</h3>
                <label className="text-purple-300 text-sm mb-2 block">Cor Personalizada (Substitui o gradiente padrão)</label>
                <div className="flex items-center gap-4">
                    <input 
                        type="color" 
                        value={customBackground || '#2e1065'} 
                        onChange={(e) => setCustomBackground(e.target.value)}
                        className="h-12 w-24 rounded cursor-pointer border-2 border-purple-500/50"
                    />
                    <div className="flex flex-col">
                        <span className="text-white font-medium">{customBackground || 'Padrão'}</span>
                        <button 
                            onClick={() => setCustomBackground('')}
                            className="text-sm text-purple-300 hover:text-white underline text-left"
                        >
                            Restaurar Padrão
                        </button>
                    </div>
                </div>
                <p className="text-xs text-purple-400 mt-2">Escolha uma cor sólida para o fundo de todo o sistema.</p>
            </div>

            <div className="bg-purple-900/30 p-6 rounded-2xl border border-purple-500/30">
                <h3 className="text-white font-bold mb-4">Cor dos Botões</h3>
                <label className="text-purple-300 text-sm mb-2 block">Cor Principal (Botões e Destaques)</label>
                <div className="flex items-center gap-4">
                    <input 
                        type="color" 
                        value={primaryColor || '#9333ea'} 
                        onChange={(e) => setPrimaryColor(e.target.value)}
                        className="h-12 w-24 rounded cursor-pointer border-2 border-purple-500/50"
                    />
                    <div className="flex flex-col">
                        <span className="text-white font-medium">{primaryColor || 'Padrão (Roxo)'}</span>
                        <button 
                            onClick={() => setPrimaryColor('')}
                            className="text-sm text-purple-300 hover:text-white underline text-left"
                        >
                            Restaurar Padrão
                        </button>
                    </div>
                </div>
            </div>

            <div className="bg-purple-900/30 p-6 rounded-2xl border border-purple-500/30">
                <h3 className="text-white font-bold mb-4">Identidade Visual</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="text-purple-300 text-sm mb-2 block">Nome do Estabelecimento</label>
                        <input
                            type="text"
                            value={restaurantInfo.nome}
                            onChange={e => setRestaurantInfo({...restaurantInfo, nome: e.target.value})}
                            placeholder="Ex: Restaurante do João"
                            className="w-full bg-purple-950/50 border border-purple-700/30 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500 transition-colors"
                        />
                    </div>
                    <div>
                        <label className="text-purple-300 text-sm mb-2 block">URL da Logo</label>
                        <input
                            type="text"
                            value={restaurantInfo.logo}
                            onChange={e => setRestaurantInfo({...restaurantInfo, logo: e.target.value})}
                            placeholder="https://exemplo.com/logo.png"
                            className="w-full bg-purple-950/50 border border-purple-700/30 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500 transition-colors"
                        />
                    </div>
                </div>

                <div className="mt-4">
                    <label className="text-purple-300 text-sm mb-2 block">Cor de Fundo da Logo</label>
                    <div className="flex items-center gap-4">
                        <input 
                            type="color" 
                            value={restaurantInfo.logoBackground || '#f97316'} 
                            onChange={(e) => setRestaurantInfo({...restaurantInfo, logoBackground: e.target.value})}
                            className="h-10 w-20 rounded cursor-pointer border-2 border-purple-500/50"
                        />
                         <div className="flex flex-col">
                            <span className="text-white font-medium">{restaurantInfo.logoBackground || 'Gradiente Padrão'}</span>
                            <button 
                                onClick={() => setRestaurantInfo({...restaurantInfo, logoBackground: ''})}
                                className="text-sm text-purple-300 hover:text-white underline text-left"
                            >
                                Restaurar Gradiente
                            </button>
                        </div>
                    </div>
                </div>
                
                {restaurantInfo.logo && (
                    <div className="mt-4">
                        <p className="text-purple-300 text-sm mb-2">Pré-visualização da Logo:</p>
                        <div 
                            className={`p-4 rounded-xl inline-block ${!restaurantInfo.logoBackground ? 'bg-gradient-to-br from-orange-500 to-red-500' : ''}`}
                            style={restaurantInfo.logoBackground ? { backgroundColor: restaurantInfo.logoBackground } : {}}
                        >
                             <img src={restaurantInfo.logo} alt="Logo Preview" className="h-16 object-contain" onError={(e) => (e.target as HTMLImageElement).style.display = 'none'} />
                        </div>
                    </div>
                )}
            </div>
 
              <button 
                  onClick={() => handleSave('aparencia')} 
                  className={`px-6 py-3 text-white font-semibold rounded-xl hover:shadow-lg transition-all flex items-center gap-2 ${!primaryColor ? 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:shadow-purple-500/50' : ''}`}
                  style={primaryColor ? { backgroundColor: primaryColor, boxShadow: `0 4px 14px 0 ${primaryColor}80` } : {}}
              >
                 <Save className="w-5 h-5" /> Salvar Aparência
            </button>
          </div>
        )

      case 'idioma':
        return (
          <div className="space-y-6">
            <div className="bg-purple-900/30 p-6 rounded-2xl border border-purple-500/30">
               <label className="text-white font-semibold block mb-4">Idioma da Interface</label>
               <select value={language} onChange={e => setLanguage(e.target.value)} className="w-full bg-purple-950/50 border border-purple-700/30 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500">
                 <option value="pt-BR">Português (Brasil)</option>
                 <option value="en-US">English (US)</option>
                 <option value="es-ES">Español</option>
               </select>
            </div>
            <button 
                onClick={() => handleSave('idioma')} 
                className={`px-6 py-3 text-white font-semibold rounded-xl hover:shadow-lg transition-all flex items-center gap-2 ${!primaryColor ? 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:shadow-purple-500/50' : ''}`}
                style={primaryColor ? { backgroundColor: primaryColor, boxShadow: `0 4px 14px 0 ${primaryColor}80` } : {}}
            >
               <Save className="w-5 h-5" /> Salvar Idioma
            </button>
          </div>
        )

      case 'pagamentos':
        return (
          <div className="space-y-6">
             <div className="bg-purple-900/30 p-6 rounded-2xl border border-purple-500/30 space-y-4">
                <h3 className="text-white font-bold mb-4">Configuração de Recebimento</h3>
                <div>
                  <label className="text-purple-300 text-sm mb-1 block">Chave PIX (Padrão)</label>
                  <input type="text" value={payment.pixKey} onChange={e => setPayment({...payment, pixKey: e.target.value})} placeholder="CPF, Email ou Chave Aleatória" className="w-full bg-purple-950/50 border border-purple-700/30 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500" />
                </div>
                <div>
                  <label className="text-purple-300 text-sm mb-1 block">Token do Gateway de Pagamento</label>
                  <input type="password" value={payment.creditCardGateway} onChange={e => setPayment({...payment, creditCardGateway: e.target.value})} placeholder="Ex: stripe_sk_..." className="w-full bg-purple-950/50 border border-purple-700/30 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500" />
                </div>
                <div>
                  <label className="text-purple-300 text-sm mb-1 block">CNPJ para Notas Fiscais</label>
                  <input type="text" value={payment.taxId} onChange={e => setPayment({...payment, taxId: e.target.value})} placeholder="00.000.000/0000-00" className="w-full bg-purple-950/50 border border-purple-700/30 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500" />
                </div>
             </div>
             <button 
                onClick={() => handleSave('pagamentos')} 
                className={`px-6 py-3 text-white font-semibold rounded-xl hover:shadow-lg transition-all flex items-center gap-2 ${!primaryColor ? 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:shadow-purple-500/50' : ''}`}
                style={primaryColor ? { backgroundColor: primaryColor, boxShadow: `0 4px 14px 0 ${primaryColor}80` } : {}}
             >
               <Save className="w-5 h-5" /> Salvar Configurações Financeiras
            </button>
          </div>
        )

      case 'geral':
      default:
        return (
          <div className="bg-purple-900/30 backdrop-blur-sm border border-purple-500/30 rounded-2xl p-8">
            <h2 className="text-white text-2xl font-bold mb-6">Informações do Restaurante</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-purple-300 text-sm mb-2 block">Nome do Restaurante</label>
                <input
                  type="text"
                  value={restaurantInfo.nome}
                  onChange={e => setRestaurantInfo({...restaurantInfo, nome: e.target.value})}
                  className="w-full bg-purple-950/50 border border-purple-700/30 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500 transition-colors"
                />
              </div>
              
              <div>
                <label className="text-purple-300 text-sm mb-2 block">CNPJ</label>
                <input
                  type="text"
                  value={restaurantInfo.cnpj}
                  onChange={e => setRestaurantInfo({...restaurantInfo, cnpj: e.target.value})}
                  placeholder="00.000.000/0000-00"
                  className="w-full bg-purple-950/50 border border-purple-700/30 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500 transition-colors"
                />
              </div>
              
              <div>
                <label className="text-purple-300 text-sm mb-2 block">Telefone</label>
                <input
                  type="text"
                  value={restaurantInfo.telefone}
                  onChange={e => setRestaurantInfo({...restaurantInfo, telefone: e.target.value})}
                  placeholder="(00) 0000-0000"
                  className="w-full bg-purple-950/50 border border-purple-700/30 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500 transition-colors"
                />
              </div>
              
              <div>
                <label className="text-purple-300 text-sm mb-2 block">Email</label>
                <input
                  type="email"
                  value={restaurantInfo.email}
                  onChange={e => setRestaurantInfo({...restaurantInfo, email: e.target.value})}
                  placeholder="contato@restaurante.com"
                  className="w-full bg-purple-950/50 border border-purple-700/30 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500 transition-colors"
                />
              </div>
            </div>

            <button 
                onClick={() => handleSave('geral')} 
                className={`mt-6 px-8 py-3 text-white font-semibold rounded-xl hover:shadow-lg transition-all flex items-center gap-2 ${!primaryColor ? 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:shadow-purple-500/50' : ''}`}
                style={primaryColor ? { backgroundColor: primaryColor, boxShadow: `0 4px 14px 0 ${primaryColor}80` } : {}}
            >
              <Save className="w-5 h-5" /> Salvar Alterações
            </button>
          </div>
        )
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        {activeSection && (
          <button 
            onClick={() => setActiveSection(null)}
            className="p-2 hover:bg-white/10 rounded-full transition-colors"
          >
            <ChevronLeft className="w-8 h-8 text-white" />
          </button>
        )}
        <h1 className="text-3xl font-bold text-white">
          {activeSection ? settingsSections.find(s => s.id === activeSection)?.title : 'Configurações'}
        </h1>
      </div>

      {!activeSection ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {settingsSections.map((section, index) => {
            const Icon = section.icon
            return (
              <button
                key={index}
                onClick={() => setActiveSection(section.id)}
                className="bg-purple-900/30 backdrop-blur-sm border border-purple-500/30 rounded-2xl p-6 hover:shadow-xl hover:shadow-purple-500/20 transition-all text-left group"
              >
                <div className="bg-gradient-to-br from-purple-500 to-indigo-500 p-4 rounded-xl mb-4 w-fit group-hover:scale-110 transition-transform">
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-white text-xl font-bold mb-2">{section.title}</h3>
                <p className="text-purple-300 text-sm">{section.description}</p>
              </button>
            )
          })}
        </div>
      ) : (
        <div className="animate-in fade-in slide-in-from-right-4 duration-300">
           {renderContent()}
        </div>
      )}
    </div>
  )
}
