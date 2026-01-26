import React, { useState, useEffect } from 'react';
import { Globe, Package, Truck, CheckCircle, Smartphone, MapPin, Clock, MessageCircle } from 'lucide-react';

interface PedidoOnline {
  id: string;
  cliente: string;
  telefone: string;
  endereco: string;
  status: 'NOVO' | 'PREPARANDO' | 'ENTREGA' | 'CONCLUIDO';
  itens: { nome: string; quantidade: number; preco: number }[];
  total: number;
  origem: 'WhatsApp' | 'Site' | 'iFood';
  horario: string;
}

const mockPedidos: PedidoOnline[] = [
  {
    id: '#W1023',
    cliente: 'Ana Silva',
    telefone: '+55 11 99999-9999',
    endereco: 'Rua das Flores, 123 - Centro',
    status: 'NOVO',
    itens: [
      { nome: 'X-Bacon', quantidade: 2, preco: 25.00 },
      { nome: 'Coca Cola 2L', quantidade: 1, preco: 12.00 }
    ],
    total: 62.00,
    origem: 'WhatsApp',
    horario: '19:30'
  },
  {
    id: '#W1022',
    cliente: 'Carlos Souza',
    telefone: '+55 11 98888-8888',
    endereco: 'Av. Paulista, 1000 - Bela Vista',
    status: 'PREPARANDO',
    itens: [
      { nome: 'Pizza Calabresa', quantidade: 1, preco: 45.00 }
    ],
    total: 45.00,
    origem: 'WhatsApp',
    horario: '19:15'
  }
];

export function PedidosOnline() {
  const [pedidos, setPedidos] = useState<PedidoOnline[]>(mockPedidos);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'NOVO': return 'yellow';
      case 'PREPARANDO': return 'blue';
      case 'ENTREGA': return 'purple';
      case 'CONCLUIDO': return 'green';
      default: return 'gray';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-white flex items-center gap-2">
          Pedidos Online <Globe className="text-blue-400" />
        </h1>
        <div className="bg-green-500/20 text-green-400 px-4 py-2 rounded-full border border-green-500/50 flex items-center gap-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <span className="text-sm font-bold">Bot WhatsApp Ativo</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Novos', count: pedidos.filter(p => p.status === 'NOVO').length, icon: MessageCircle, color: 'yellow' },
          { label: 'Preparando', count: pedidos.filter(p => p.status === 'PREPARANDO').length, icon: Package, color: 'blue' },
          { label: 'Em Entrega', count: pedidos.filter(p => p.status === 'ENTREGA').length, icon: Truck, color: 'purple' },
          { label: 'Concluídos', count: pedidos.filter(p => p.status === 'CONCLUIDO').length, icon: CheckCircle, color: 'green' },
        ].map((stat, index) => {
          const Icon = stat.icon
          return (
            <div key={index} className={`bg-${stat.color}-500/20 border border-${stat.color}-500/30 rounded-2xl p-6`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-${stat.color}-300 text-sm mb-1`}>{stat.label}</p>
                  <p className="text-white text-3xl font-bold">{stat.count}</p>
                </div>
                <div className={`bg-${stat.color}-500 p-3 rounded-xl`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {pedidos.map((pedido) => (
          <div key={pedido.id} className="bg-[#1a1625] border border-purple-700/30 rounded-2xl p-6 relative hover:border-purple-500 transition-all shadow-lg">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-2">
                <span className="bg-green-500/20 text-green-400 p-1.5 rounded-lg">
                  <Smartphone className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-white font-bold">{pedido.cliente}</h3>
                  <p className="text-gray-400 text-xs">{pedido.telefone}</p>
                </div>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase bg-${getStatusColor(pedido.status)}-500/20 text-${getStatusColor(pedido.status)}-400 border border-${getStatusColor(pedido.status)}-500/50`}>
                {pedido.status}
              </span>
            </div>

            <div className="space-y-3 mb-4">
              <div className="flex items-start gap-2 text-gray-300 text-sm">
                <MapPin className="w-4 h-4 text-purple-400 mt-0.5" />
                <span className="flex-1">{pedido.endereco}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-300 text-sm">
                <Clock className="w-4 h-4 text-purple-400" />
                <span>{pedido.horario}</span>
              </div>
            </div>

            <div className="bg-purple-900/20 rounded-xl p-3 mb-4 space-y-2">
              {pedido.itens.map((item, idx) => (
                <div key={idx} className="flex justify-between text-sm">
                  <span className="text-gray-300">
                    <span className="text-orange-400 font-bold">{item.quantidade}x</span> {item.nome}
                  </span>
                  <span className="text-gray-400">R$ {item.preco.toFixed(2)}</span>
                </div>
              ))}
              <div className="border-t border-purple-700/30 pt-2 mt-2 flex justify-between font-bold">
                <span className="text-white">Total</span>
                <span className="text-green-400">R$ {pedido.total.toFixed(2)}</span>
              </div>
            </div>

            <div className="flex gap-2">
              <button className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 rounded-xl transition-colors text-sm">
                Aceitar
              </button>
              <button className="flex-1 bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/50 font-bold py-2 rounded-xl transition-colors text-sm">
                Recusar
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
