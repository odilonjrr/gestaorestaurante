import { Link, useLocation } from 'react-router-dom'
import {Home, Grid3x3, ShoppingCart, Globe, UtensilsCrossed, QrCode, Package, Users, TrendingUp, Settings, Utensils, MessageSquare} from 'lucide-react'
import { useEffect, useState } from 'react'
import { API_URL } from '../config'

const menuItems = [
  { path: '/', label: 'Dashboard', icon: Home },
  { path: '/mesas', label: 'Mesas', icon: Grid3x3 },
  { path: '/pedidos', label: 'Pedidos', icon: ShoppingCart },
  { path: '/pedidos-online', label: 'Pedidos Online', icon: Globe },
  { path: '/whatsapp', label: 'Whatsapp', icon: MessageSquare },
  { path: '/cardapio', label: 'Cardápio', icon: UtensilsCrossed },
  { path: '/qr-codes', label: 'QR Codes', icon: QrCode },
  { path: '/estoque', label: 'Estoque', icon: Package },
  { path: '/funcionarios', label: 'Funcionários', icon: Users },
  { path: '/vendas', label: 'Vendas', icon: TrendingUp },
  { path: '/configuracoes', label: 'Configurações', icon: Settings },
]

export function Sidebar() {
  const location = useLocation()
  const [branding, setBranding] = useState({
      name: 'RestaurantePro',
      logo: '',
      logoBackground: '',
      primaryColor: ''
  })

  useEffect(() => {
    const fetchSettings = () => {
        fetch(`${API_URL}/config`)
        .then(res => res.json())
        .then(data => {
            // Check for new flat structure or nested structure
            const info = data.settings?.restaurantInfo || data.restaurantInfo || {};
            const theme = data.settings?.theme || data.theme; // check if theme is there (not used here but structure wise)
            const pColor = data.settings?.primaryColor || data.primaryColor || '';

            setBranding({
                name: info.nome || 'RestaurantePro',
                logo: info.logo || '',
                logoBackground: info.logoBackground || '',
                primaryColor: pColor
            })
        })
        .catch(err => console.error('Error fetching sidebar settings:', err))
    }

    fetchSettings()
    
    // Listen for custom event 'settingsUpdated'
    const handleSettingsUpdate = () => fetchSettings()
    window.addEventListener('settingsUpdated', handleSettingsUpdate)

    return () => window.removeEventListener('settingsUpdated', handleSettingsUpdate)
  }, [])

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-purple-950/40 backdrop-blur-xl border-r border-purple-700/30 p-6 overflow-y-auto">
      {/* Logo */}
      <div className="flex items-center gap-3 mb-10">
        <div 
          className={`p-3 rounded-2xl shadow-lg flex items-center justify-center overflow-hidden w-12 h-12 ${!branding.logoBackground ? 'bg-gradient-to-br from-orange-500 to-red-500' : ''}`}
          style={branding.logoBackground ? { backgroundColor: branding.logoBackground } : {}}
        >
          {branding.logo ? (
              <img src={branding.logo} alt="Logo" className="w-full h-full object-cover" />
          ) : (
              <Utensils className="w-6 h-6 text-white" />
          )}
        </div>
        <div>
          <h1 className="text-white text-xl font-bold truncate w-32" title={branding.name}>{branding.name}</h1>
          <p className="text-purple-300 text-xs">Sistema Premium</p>
        </div>
      </div>

      {/* Menu Items */}
      <nav className="space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = location.pathname === item.path
          
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                isActive
                  ? !branding.primaryColor ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-500/50' : 'text-white shadow-lg'
                  : 'text-purple-200 hover:bg-purple-800/30 hover:text-white'
              }`}
              style={isActive && branding.primaryColor ? { backgroundColor: branding.primaryColor, boxShadow: `0 4px 14px 0 ${branding.primaryColor}80` } : {}}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </Link>
          )
        })}
      </nav>

      {/* Quick Access Card */}
      <div className="mt-8 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl p-4 text-white">
        <div className="flex items-center gap-2 mb-2">
          <QrCode className="w-5 h-5" />
          <span className="font-bold text-sm">CARDÁPIO PÚBLICO</span>
        </div>
        <p className="text-xs text-orange-100 mb-3">Acesso Rápido</p>
        <button className="w-full bg-white text-orange-600 text-sm font-semibold py-2 rounded-lg hover:bg-orange-50 transition-colors">
          Abrir QR Code
        </button>
      </div>
    </aside>
  )
}
