import {DollarSign, ShoppingBag, Grid3x3, Users, Target, Star, ShoppingCart, UtensilsCrossed, ChefHat, TrendingUp} from 'lucide-react'

const statsCards = [
  {
    title: 'Vendas Hoje',
    value: 'R$ 0.00',
    change: '+12.5%',
    icon: DollarSign,
    color: 'from-green-500 to-emerald-500',
    barColor: 'bg-gradient-to-r from-green-400 to-emerald-400'
  },
  {
    title: 'Pedidos Hoje',
    value: '0',
    change: '+8.2%',
    icon: ShoppingBag,
    color: 'from-blue-500 to-cyan-500',
    barColor: 'bg-gradient-to-r from-blue-400 to-cyan-400'
  },
  {
    title: 'Mesas Ocupadas',
    value: '4/12',
    change: '75%',
    icon: Grid3x3,
    color: 'from-orange-500 to-red-500',
    barColor: 'bg-gradient-to-r from-orange-400 to-red-400'
  },
  {
    title: 'Funcionários Ativos',
    value: '1',
    change: '100%',
    icon: Users,
    color: 'from-purple-500 to-pink-500',
    barColor: 'bg-gradient-to-r from-purple-400 to-pink-400'
  },
  {
    title: 'Ticket Médio',
    value: 'R$ 0.00',
    change: '+5.7%',
    icon: Target,
    color: 'from-yellow-500 to-orange-500',
    barColor: 'bg-gradient-to-r from-yellow-400 to-orange-400'
  },
  {
    title: 'Satisfação',
    value: '4.8/5.0',
    change: '+0.3',
    icon: Star,
    color: 'from-pink-500 to-rose-500',
    barColor: 'bg-gradient-to-r from-pink-400 to-rose-400'
  }
]

const quickActions = [
  { title: 'Novo Pedido', icon: ShoppingCart, color: 'from-blue-500 to-cyan-500' },
  { title: 'Adicionar Mesa', icon: UtensilsCrossed, color: 'from-green-500 to-emerald-500' },
  { title: 'Gerenciar Cardápio', icon: ChefHat, color: 'from-orange-500 to-yellow-500' },
  { title: 'Relatório de Vendas', icon: TrendingUp, color: 'from-purple-500 to-pink-500' }
]

export function Dashboard() {
  return (
    <div className="space-y-8">
      {/* Welcome Card */}
      <div className="bg-gradient-to-r from-purple-600/40 to-indigo-600/40 backdrop-blur-sm border border-purple-500/30 rounded-3xl p-8 relative overflow-hidden">
        <div className="absolute right-8 top-8">
          <div className="bg-gradient-to-br from-orange-500 to-red-500 p-4 rounded-2xl shadow-2xl shadow-orange-500/30">
            <UtensilsCrossed className="w-10 h-10 text-white" />
          </div>
        </div>
        <h1 className="text-3xl font-bold text-white mb-2">
          Bem-vindo ao RestaurantePro! ✨
        </h1>
        <p className="text-purple-200 text-lg">
          Gerencie seu restaurante com eficiência e estilo
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statsCards.map((card, index) => {
          const Icon = card.icon
          const percentage = parseInt(card.change)
          
          return (
            <div
              key={index}
              className="bg-purple-900/30 backdrop-blur-sm border border-purple-500/30 rounded-2xl p-6 hover:shadow-xl hover:shadow-purple-500/20 transition-all duration-300"
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`bg-gradient-to-br ${card.color} p-3 rounded-xl shadow-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <span className="text-green-400 text-sm font-semibold">{card.change}</span>
              </div>
              
              <h3 className="text-purple-300 text-sm font-medium mb-1">{card.title}</h3>
              <p className="text-white text-3xl font-bold mb-4">{card.value}</p>
              
              <div className="w-full bg-purple-950/50 rounded-full h-2 overflow-hidden">
                <div 
                  className={`h-full ${card.barColor} rounded-full transition-all duration-500`}
                  style={{ width: `${Math.min(percentage, 100)}%` }}
                ></div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-white text-xl font-bold mb-4">Ações Rápidas</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {quickActions.map((action, index) => {
            const Icon = action.icon
            return (
              <button
                key={index}
                className="bg-purple-900/30 backdrop-blur-sm border border-purple-500/30 rounded-2xl p-8 hover:scale-105 hover:shadow-xl hover:shadow-purple-500/20 transition-all duration-300 group"
              >
                <div className={`bg-gradient-to-br ${action.color} p-4 rounded-2xl shadow-lg mb-4 mx-auto w-fit group-hover:scale-110 transition-transform`}>
                  <Icon className="w-8 h-8 text-white" />
                </div>
                <p className="text-white font-semibold text-center">{action.title}</p>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
