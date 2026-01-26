import {User, Bell} from 'lucide-react'

export function Header() {
  const now = new Date()
  const dateStr = now.toLocaleDateString('pt-BR', { 
    weekday: 'long', 
    day: 'numeric', 
    month: 'long', 
    year: 'numeric' 
  })

  return (
    <header className="bg-purple-900/30 backdrop-blur-sm border-b border-purple-700/30 px-8 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Painel de Controle</h2>
          <p className="text-purple-300 text-sm capitalize">{dateStr}</p>
        </div>
        
        <div className="flex items-center gap-4">
          <button className="px-6 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white text-sm font-semibold rounded-full hover:shadow-lg hover:shadow-green-500/50 transition-all">
            Sistema Online
          </button>
          
          <button className="relative p-2 text-purple-300 hover:text-white transition-colors">
            <Bell className="w-6 h-6" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>
          
          <button className="flex items-center gap-2 p-2 text-purple-300 hover:text-white transition-colors">
            <User className="w-6 h-6" />
          </button>
        </div>
      </div>
    </header>
  )
}
