import React, { useState, useEffect, useMemo } from 'react';
import { TrendingUp, DollarSign, ShoppingBag, CreditCard, Calendar, BarChart2, PieChart as PieChartIcon } from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { API_URL } from '../config';

interface OrderItem {
  nome: string;
  quantidade: number;
  preco: number;
}

interface Order {
  id: string;
  total: number;
  dataHora: string; // "DD/MM/YYYY, HH:mm:ss"
  status: string;
  itens: OrderItem[];
}

const COLORS = ['#F97316', '#A855F7', '#EC4899', '#3B82F6', '#10B981'];

export function Vendas() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedPeriod, setSelectedPeriod] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await fetch(`${API_URL}/orders`);
      const data = await res.json();
      setOrders(data);
    } catch (error) {
      console.error('Erro ao buscar vendas:', error);
    } finally {
      setLoading(false);
    }
  };

  const parseDate = (dateStr: string) => {
    try {
      if (!dateStr) return new Date();
      const [datePart, timePart] = dateStr.split(', ');
      const [day, month, year] = datePart.split('/').map(Number);
      const [hour, minute, second] = timePart.split(':').map(Number);
      return new Date(year, month - 1, day, hour, minute, second);
    } catch (e) {
      return new Date();
    }
  };

  const processedData = useMemo(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    const validOrders = orders.filter(o => o.status !== 'CANCELADO');

    // 1. Stats Cards Calculation
    const todayOrders = validOrders.filter(o => {
      const d = parseDate(o.dataHora);
      return d >= today && d < new Date(today.getTime() + 86400000);
    });

    const yesterdayOrders = validOrders.filter(o => {
      const d = parseDate(o.dataHora);
      return d >= yesterday && d < today;
    });

    const totalHoje = todayOrders.reduce((acc, o) => acc + (Number(o.total) || 0), 0);
    const totalOntem = yesterdayOrders.reduce((acc, o) => acc + (Number(o.total) || 0), 0);
    
    const crescimento = totalOntem === 0 ? (totalHoje > 0 ? 100 : 0) : ((totalHoje - totalOntem) / totalOntem) * 100;

    const currentMonthOrders = validOrders.filter(o => {
      const d = parseDate(o.dataHora);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });

    const last7DaysOrders = validOrders.filter(o => {
        const d = parseDate(o.dataHora);
        const diffTime = Math.abs(now.getTime() - d.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
        return diffDays <= 7;
    });

    const totalMes = currentMonthOrders.reduce((acc, o) => acc + (Number(o.total) || 0), 0);
    const totalSemana = last7DaysOrders.reduce((acc, o) => acc + (Number(o.total) || 0), 0);

    // 2. Charts Data
    
    // Daily (Hourly)
    const dailyData = Array.from({ length: 24 }, (_, i) => ({
      name: `${i}h`,
      vendas: 0,
      pedidos: 0
    }));

    todayOrders.forEach(o => {
      const d = parseDate(o.dataHora);
      const hour = d.getHours();
      dailyData[hour].vendas += Number(o.total) || 0;
      dailyData[hour].pedidos += 1;
    });

    // Weekly (Last 7 Days)
    const weeklyData = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dayStr = d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
      
      const dayOrders = validOrders.filter(o => {
        const od = parseDate(o.dataHora);
        return od.getDate() === d.getDate() && od.getMonth() === d.getMonth() && od.getFullYear() === d.getFullYear();
      });

      weeklyData.push({
        name: dayStr,
        vendas: dayOrders.reduce((acc, o) => acc + (Number(o.total) || 0), 0),
        pedidos: dayOrders.length
      });
    }

    // Monthly (Days of Month)
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const monthlyData = Array.from({ length: daysInMonth }, (_, i) => {
        const dayNum = i + 1;
        return {
            name: dayNum.toString(),
            vendas: 0,
            pedidos: 0
        };
    });

    currentMonthOrders.forEach(o => {
        const d = parseDate(o.dataHora);
        const dayIndex = d.getDate() - 1;
        if (monthlyData[dayIndex]) {
            monthlyData[dayIndex].vendas += Number(o.total) || 0;
            monthlyData[dayIndex].pedidos += 1;
        }
    });

    // Top Products
    const productMap = new Map<string, number>();
    validOrders.forEach(o => {
        o.itens.forEach(item => {
            const current = productMap.get(item.nome) || 0;
            productMap.set(item.nome, current + item.quantidade);
        });
    });

    const topProducts = Array.from(productMap.entries())
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 5);

    console.log('Processed Data Debug:', { topProducts, dailyData, weeklyData, monthlyData });

    return {
      stats: {
        totalHoje,
        pedidosHoje: todayOrders.length,
        ticketMedio: todayOrders.length > 0 ? totalHoje / todayOrders.length : 0,
        crescimento,
        totalMes,
        totalSemana,
        pedidosMes: currentMonthOrders.length,
        ticketMedioMes: currentMonthOrders.length > 0 ? totalMes / currentMonthOrders.length : 0,
        pedidosSemana: last7DaysOrders.length,
        ticketMedioSemana: last7DaysOrders.length > 0 ? totalSemana / last7DaysOrders.length : 0,
      },
      charts: {
        daily: dailyData,
        weekly: weeklyData,
        monthly: monthlyData,
        topProducts
      }
    };
  }, [orders]);

  const formatCurrency = (val: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-2">Dashboard de Vendas <TrendingUp className="w-8 h-8 text-green-500" /></h1>
            <p className="text-purple-200">Acompanhe o desempenho do seu restaurante em tempo real</p>
        </div>
      </div>

      {/* Main Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-green-500/20 border border-green-500/30 rounded-2xl p-6">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-green-300 text-sm mb-1">Total Hoje</p>
                    <p className="text-white text-3xl font-bold">{formatCurrency(processedData.stats.totalHoje)}</p>
                </div>
                <div className="bg-green-500 p-3 rounded-xl">
                    <DollarSign className="w-6 h-6 text-white" />
                </div>
            </div>
        </div>

        <div className="bg-blue-500/20 border border-blue-500/30 rounded-2xl p-6">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-blue-300 text-sm mb-1">Pedidos Hoje</p>
                    <p className="text-white text-3xl font-bold">{processedData.stats.pedidosHoje}</p>
                </div>
                <div className="bg-blue-500 p-3 rounded-xl">
                    <ShoppingBag className="w-6 h-6 text-white" />
                </div>
            </div>
        </div>

        <div className="bg-purple-500/20 border border-purple-500/30 rounded-2xl p-6">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-purple-300 text-sm mb-1">Ticket Médio (Hoje)</p>
                    <p className="text-white text-3xl font-bold">{formatCurrency(processedData.stats.ticketMedio)}</p>
                </div>
                <div className="bg-purple-500 p-3 rounded-xl">
                    <CreditCard className="w-6 h-6 text-white" />
                </div>
            </div>
        </div>

        <div className="bg-yellow-500/20 border border-yellow-500/30 rounded-2xl p-6">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-yellow-300 text-sm mb-1">Crescimento (vs Ontem)</p>
                    <p className="text-white text-3xl font-bold">
                        {processedData.stats.crescimento > 0 ? '+' : ''}{processedData.stats.crescimento.toFixed(1)}%
                    </p>
                </div>
                <div className="bg-yellow-500 p-3 rounded-xl">
                    <TrendingUp className="w-6 h-6 text-white" />
                </div>
            </div>
        </div>
      </div>

      {/* Summary Rows (Semana / Mês) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-purple-900/30 backdrop-blur-sm border border-purple-500/30 rounded-2xl p-6 hover:shadow-xl hover:shadow-purple-500/20 transition-all">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div className="bg-gradient-to-br from-blue-500 to-indigo-500 p-4 rounded-xl">
                  <Calendar className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-white text-2xl font-bold mb-1">Semana (Últimos 7 dias)</h3>
                  <p className="text-purple-300 text-sm">{processedData.stats.pedidosSemana} pedidos realizados</p>
                </div>
              </div>

              <div className="text-right">
                <p className="text-white text-3xl font-bold mb-1">{formatCurrency(processedData.stats.totalSemana)}</p>
                <p className="text-purple-300 text-sm">Ticket médio: {formatCurrency(processedData.stats.ticketMedioSemana)}</p>
              </div>
            </div>
          </div>
          
           <div className="bg-purple-900/30 backdrop-blur-sm border border-purple-500/30 rounded-2xl p-6 hover:shadow-xl hover:shadow-purple-500/20 transition-all">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div className="bg-gradient-to-br from-orange-500 to-red-500 p-4 rounded-xl">
                  <Calendar className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-white text-2xl font-bold mb-1">Mês Atual</h3>
                  <p className="text-purple-300 text-sm">{processedData.stats.pedidosMes} pedidos realizados</p>
                </div>
              </div>

              <div className="text-right">
                <p className="text-white text-3xl font-bold mb-1">{formatCurrency(processedData.stats.totalMes)}</p>
                <p className="text-purple-300 text-sm">Ticket médio: {formatCurrency(processedData.stats.ticketMedioMes)}</p>
              </div>
            </div>
          </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart (2/3 width) */}
        <div className="lg:col-span-2 bg-[#1a1625] border border-purple-900/50 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <BarChart2 className="w-5 h-5 text-orange-500" />
                    Análise de Vendas
                </h2>
                <div className="flex bg-purple-900/40 rounded-lg p-1">
                    <button 
                        onClick={() => setSelectedPeriod('daily')}
                        className={`px-3 py-1 rounded-md text-sm font-medium transition-all ${selectedPeriod === 'daily' ? 'bg-orange-500 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                    >
                        Hoje
                    </button>
                    <button 
                        onClick={() => setSelectedPeriod('weekly')}
                        className={`px-3 py-1 rounded-md text-sm font-medium transition-all ${selectedPeriod === 'weekly' ? 'bg-orange-500 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                    >
                        Semana
                    </button>
                    <button 
                        onClick={() => setSelectedPeriod('monthly')}
                        className={`px-3 py-1 rounded-md text-sm font-medium transition-all ${selectedPeriod === 'monthly' ? 'bg-orange-500 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                    >
                        Mês
                    </button>
                </div>
            </div>

            <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={processedData.charts[selectedPeriod]}>
                      <defs>
                        <linearGradient id="colorVendas" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#F97316" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#F97316" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                      <XAxis 
                        dataKey="name" 
                        stroke="#9CA3AF" 
                        tickLine={false}
                        axisLine={false}
                        tick={{ fontSize: 12 }}
                      />
                      <YAxis 
                        stroke="#9CA3AF" 
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(value) => `R$ ${value}`}
                        tick={{ fontSize: 12 }}
                      />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '0.5rem', color: '#fff' }}
                        itemStyle={{ color: '#fff' }}
                        formatter={(value: number) => [`R$ ${value.toFixed(2)}`, 'Vendas']}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="vendas" 
                        stroke="#F97316" 
                        fillOpacity={1} 
                        fill="url(#colorVendas)" 
                      />
                    </AreaChart>
                  </ResponsiveContainer>
              </div>
         </div>

        {/* Top Products (1/3 width) */}
        <div className="bg-[#1a1625] border border-purple-900/50 rounded-2xl p-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-2 mb-6">
                <PieChartIcon className="w-5 h-5 text-purple-500" />
                Produtos Mais Vendidos
            </h2>
            <div className="w-full h-64 flex justify-center relative">
                   <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                          <Pie
                              data={processedData.charts.topProducts}
                              cx="50%"
                              cy="50%"
                              innerRadius={60}
                              outerRadius={80}
                              paddingAngle={5}
                              dataKey="value"
                          >
                              {processedData.charts.topProducts.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                          </Pie>
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '0.5rem', color: '#fff' }}
                            itemStyle={{ color: '#fff' }}
                          />
                      </PieChart>
                   </ResponsiveContainer>
                   <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="text-center">
                        <p className="text-gray-400 text-xs">Total</p>
                        <p className="text-white font-bold text-lg">{processedData.charts.topProducts.reduce((acc, curr) => acc + curr.value, 0)}</p>
                      </div>
                   </div>
            </div>
            <div className="space-y-3 mt-4">
                {processedData.charts.topProducts.map((product, index) => (
                    <div key={index} className="flex items-center justify-between p-2 hover:bg-white/5 rounded-lg transition-colors">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                            <span className="text-gray-300 text-sm">{product.name}</span>
                        </div>
                        <span className="text-white font-bold">{product.value}</span>
                    </div>
                ))}
            </div>
        </div>
      </div>
    </div>
  );
}
