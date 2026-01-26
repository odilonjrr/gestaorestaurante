import React, { useState, useEffect } from 'react';
import {
  ShoppingCart,
  Clock,
  CheckCircle,
  XCircle,
  ChefHat,
  Search,
  Package,
  Plus,
  Trash2,
  X,
  Check,
  Edit
} from 'lucide-react';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import { API_URL } from '../config';

// Types
type PedidoStatus = 'PENDENTE' | 'PREPARANDO' | 'PRONTO' | 'ENTREGUE' | 'CANCELADO' | 'CONCLUIDO';

interface PedidoItem {
  id: string;
  nome: string;
  quantidade: number;
  tipo: 'Avulso' | 'Produto';
  preco: number;
  detalhes?: string;
  observacoes?: string;
}

interface Pedido {
  id: string;
  displayId?: string;
  numeroDiario?: number;
  mesa: number;
  garcom: string;
  origem?: string;
  status: PedidoStatus;
  itens: PedidoItem[];
  total: number;
  dataHora: string;
}

interface Produto {
  id: string;
  nome: string;
  descricao: string;
  preco: number;
  categoria: string;
}

// Mock Data
const initialPedidos: Pedido[] = []; // Removido mock fixo inicial para usar o do backend

const groupOrderItems = (items: PedidoItem[]) => {
  const grouped: Record<string, PedidoItem> = {};
  items.forEach(item => {
    const key = `${item.nome}-${item.preco}-${item.tipo}`;
    if (!grouped[key]) {
      grouped[key] = { ...item, quantidade: 0 }; 
    }
    grouped[key].quantidade += item.quantidade;
  });
  return Object.values(grouped);
};

export function Pedidos() {
  const [pedidos, setPedidos] = useState<Pedido[]>(initialPedidos);
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [mesas, setMesas] = useState<any[]>([]);
  const [funcionarios, setFuncionarios] = useState<any[]>([]);

  useEffect(() => {
    // Fetch products
    fetch(`${API_URL}/products`, { headers: { 'Cache-Control': 'no-cache' } })
      .then(res => res.json())
      .then(data => setProdutos(data))
      .catch(err => console.error('Erro ao buscar produtos:', err));

    // Fetch tables
    fetch(`${API_URL}/tables`, { headers: { 'Cache-Control': 'no-cache' } })
      .then(res => res.json())
      .then(data => setMesas(data))
      .catch(err => console.error('Erro ao buscar mesas:', err));

    // Fetch employees
    fetch(`${API_URL}/employees`, { headers: { 'Cache-Control': 'no-cache' } })
      .then(res => res.json())
      .then(data => setFuncionarios(data))
      .catch(err => console.error('Erro ao buscar funcionários:', err));

    // Busca pedidos iniciais
    fetch(`${API_URL}/orders`, { headers: { 'Cache-Control': 'no-cache' } })
      .then(res => res.json())
      .then((data: any[]) => {
        // Mapeia o formato do backend para o formato do frontend se necessário
        // Supondo que o backend salve no mesmo formato que enviamos no socket
        const mappedOrders = data.map((order: any) => ({
          id: order.id || `#${Math.floor(Math.random() * 1000)}`,
          displayId: order.displayId,
          numeroDiario: order.numeroDiario,
          mesa: order.mesa || 0,
          garcom: order.garcom || 'Garçom não identificado',
          origem: order.origem || (order.garcom === 'Bot WhatsApp' ? 'Bot WhatsApp' : 'Sistema'),
          status: order.status || 'PENDENTE',
          total: order.total,
          dataHora: order.dataHora || order.horario,
          itens: (order.itens || []).map((item: any, idx: number) => ({
            id: item.id || `hist-${idx}`,
            nome: item.nome,
            quantidade: item.quantidade,
            preco: item.preco,
            tipo: item.tipo || 'Produto'
          }))
        }));
        setPedidos(mappedOrders as Pedido[]);
      })
      .catch(err => console.error('Erro ao buscar pedidos:', err));

    const socket = io(API_URL);

    socket.on('new-order', (data: any) => {
      const newPedido: Pedido = {
        id: data.id,
        displayId: data.displayId,
        numeroDiario: data.numeroDiario,
        mesa: data.mesa || 0,
        garcom: data.garcom || 'Bot WhatsApp',
        origem: data.origem || 'Bot WhatsApp',
        status: data.status || 'PENDENTE',
        total: data.total,
        dataHora: data.horario || data.dataHora || new Date().toLocaleString(),
        itens: (data.itens || []).map((item: any, idx: number) => ({
          id: `ws-${Date.now()}-${idx}`,
          nome: item.nome,
          quantidade: item.quantidade,
          preco: item.preco,
          tipo: item.tipo || 'Produto'
        }))
      };

      setPedidos(prev => [newPedido, ...prev]);
      // Opcional: Adicionar notificação sonora aqui
    });

    socket.on('order-updated', (updatedOrder: Pedido) => {
      setPedidos(prev => prev.map(p => p.id === updatedOrder.id ? updatedOrder : p));
    });

    socket.on('order-deleted', (orderId: string) => {
      setPedidos(prev => prev.filter(p => p.id !== orderId));
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  // Modal States
  const [isNewOrderModalOpen, setIsNewOrderModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<Pedido | null>(null);
  const [isCustomItemModalOpen, setIsCustomItemModalOpen] = useState(false);

  // New Order State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todas');
  const [newOrderItems, setNewOrderItems] = useState<PedidoItem[]>([]);
  const [selectedTable, setSelectedTable] = useState('');
  const [selectedWaiter, setSelectedWaiter] = useState('');
  const [orderObs, setOrderObs] = useState('');

  // Derived State
  const hasChanges = React.useMemo(() => {
    if (!editingOrder) return newOrderItems.length > 0;

    const itemsChanged = JSON.stringify(newOrderItems) !== JSON.stringify(editingOrder.itens);
    const tableChanged = Number(selectedTable) !== editingOrder.mesa;
    const waiterChanged = selectedWaiter !== editingOrder.garcom;
    
    return itemsChanged || tableChanged || waiterChanged;
  }, [editingOrder, newOrderItems, selectedTable, selectedWaiter]);

  // Custom Item State
  const [customItemName, setCustomItemName] = useState('');
  const [customItemDetails, setCustomItemDetails] = useState('');
  const [customItemPrice, setCustomItemPrice] = useState(0);
  const [customItemQty, setCustomItemQty] = useState(1);
  const [customItemObs, setCustomItemObs] = useState('');
  const [expandedOrders, setExpandedOrders] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'active' | 'completed'>('active');

  // Handlers
  const toggleOrderExpansion = (orderId: string) => {
    setExpandedOrders(prev => 
      prev.includes(orderId) 
        ? prev.filter(id => id !== orderId) 
        : [...prev, orderId]
    );
  };

  const handleStatusChange = async (pedidoId: string, newStatus: PedidoStatus) => {
    // Optimistic update
    const previousPedidos = [...pedidos];
    const updatedPedidos = pedidos.map(p =>
      p.id === pedidoId ? { ...p, status: newStatus } : p
    );
    setPedidos(updatedPedidos);

    const pedidoToUpdate = updatedPedidos.find(p => p.id === pedidoId);
    if (!pedidoToUpdate) return;

    try {
      const res = await fetch(`${API_URL}/orders/${encodeURIComponent(pedidoId)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pedidoToUpdate)
      });

      if (!res.ok) {
        throw new Error('Falha ao atualizar status');
      }
      
      toast.success(`Status atualizado para ${newStatus}`);
    } catch (error) {
      console.error('Erro ao atualizar status:', error);
      toast.error('Erro ao salvar status. Revertendo...');
      setPedidos(previousPedidos);
    }
  };

  const handleAddProduct = (produto: Produto) => {
    const newItem: PedidoItem = {
      id: Date.now().toString(),
      nome: produto.nome,
      quantidade: 1,
      tipo: 'Produto',
      preco: produto.preco,
      detalhes: produto.descricao
    };
    setNewOrderItems([...newOrderItems, newItem]);
  };

  const handleAddCustomItem = () => {
    const newItem: PedidoItem = {
      id: Date.now().toString(),
      nome: customItemName,
      quantidade: customItemQty,
      tipo: 'Avulso',
      preco: customItemPrice,
      detalhes: customItemDetails,
      observacoes: customItemObs
    };
    setNewOrderItems([...newOrderItems, newItem]);
    handleCloseCustomItemModal();
  };

  const handleCloseCustomItemModal = () => {
    setIsCustomItemModalOpen(false);
    setCustomItemName('');
    setCustomItemDetails('');
    setCustomItemPrice(0);
    setCustomItemQty(1);
    setCustomItemObs('');
  };

  const handleRemoveItem = (itemId: string) => {
    setNewOrderItems(newOrderItems.filter(item => item.id !== itemId));
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (!window.confirm('Tem certeza que deseja excluir este pedido?')) return;

    try {
      const res = await fetch(`${API_URL}/orders/${encodeURIComponent(orderId)}`, {
        method: 'DELETE'
      });

      if (res.ok) {
        toast.success('Pedido excluído com sucesso!');
        // Socket listener will remove it from list
      } else {
        toast.error('Erro ao excluir pedido');
      }
    } catch (error) {
      console.error('Erro ao excluir pedido:', error);
      toast.error('Erro de conexão');
    }
  };

  const handleCloseNewOrderModal = () => {
    setIsNewOrderModalOpen(false);
    setEditingOrder(null);
    setNewOrderItems([]);
    setSelectedTable('');
    setSelectedWaiter('');
    setOrderObs('');
    setSearchTerm('');
  };

  const handleOpenAddItems = (pedido: Pedido) => {
    setEditingOrder(pedido);
    setNewOrderItems(pedido.itens);
    setSelectedTable(pedido.mesa.toString());
    setSelectedWaiter(pedido.garcom);
    setIsNewOrderModalOpen(true);
  };

  const handleCreateOrder = async () => {
    if (editingOrder) {
      const updatedOrder = {
        ...editingOrder,
        mesa: Number(selectedTable) || 0,
        garcom: selectedWaiter || 'Garçom não encontrado',
        origem: editingOrder.origem || 'Sistema',
        itens: newOrderItems,
        total: newOrderTotal
      };

      try {
        const res = await fetch(`${API_URL}/orders/${encodeURIComponent(editingOrder.id)}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedOrder)
        });

        if (res.ok) {
          const data = await res.json();
          toast.success('Pedido atualizado com sucesso!');
          handleCloseNewOrderModal();
        } else {
          toast.error('Erro ao atualizar pedido');
        }
      } catch (error) {
        console.error('Erro ao atualizar pedido:', error);
        toast.error('Erro de conexão');
      }
      return;
    }

    const newOrder: Pedido = {
      id: `#${String(pedidos.length + 1).padStart(3, '0')}`,
      mesa: Number(selectedTable) || 0,
      garcom: selectedWaiter || 'Garçom não encontrado',
      origem: 'Sistema',
      status: 'PENDENTE',
      itens: newOrderItems,
      total: newOrderItems.reduce((acc, item) => acc + (item.preco * item.quantidade), 0),
      dataHora: new Date().toLocaleString('pt-BR')
    };

    try {
      const res = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newOrder)
      });

      if (res.ok) {
        // O socket já vai atualizar a lista, mas podemos garantir aqui também se quisermos
        // setPedidos([...pedidos, newOrder]); 
        toast.success('Pedido criado com sucesso!');
        handleCloseNewOrderModal();
      } else {
        toast.error('Erro ao criar pedido');
      }
    } catch (error) {
      console.error('Erro ao enviar pedido:', error);
      toast.error('Erro de conexão');
    }
  };

  // Derived State
  const filteredProducts = produtos.filter(p => {
    const matchesSearch = p.nome.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'Todas' || p.categoria === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = ['Todas', ...Array.from(new Set(produtos.map(p => p.categoria)))];

  const newOrderTotal = newOrderItems.reduce((acc, item) => acc + (item.preco * item.quantidade), 0);

  // ... (existing helper functions getStatusColor, getStatusIcon, counts)
  const getStatusColor = (status: PedidoStatus) => {
    switch (status) {
      case 'PENDENTE': return 'bg-yellow-500 border-yellow-600';
      case 'PREPARANDO': return 'bg-blue-500 border-blue-600';
      case 'PRONTO': return 'bg-green-500 border-green-600';
      case 'ENTREGUE': return 'bg-purple-500 border-purple-600';
      case 'CANCELADO': return 'bg-red-500 border-red-600';
      default: return 'bg-gray-500 border-gray-600';
    }
  };

  const getStatusIcon = (status: PedidoStatus) => {
    switch (status) {
      case 'PENDENTE': return <Clock className="w-4 h-4" />;
      case 'PREPARANDO': return <ChefHat className="w-4 h-4" />;
      case 'PRONTO': return <CheckCircle className="w-4 h-4" />;
      case 'ENTREGUE': return <ShoppingCart className="w-4 h-4" />;
      case 'CANCELADO': return <XCircle className="w-4 h-4" />;
      case 'CONCLUIDO': return <Check className="w-4 h-4" />;
    }
  };

  const counts = {
    Pendentes: pedidos.filter(p => p.status === 'PENDENTE').length,
    Preparando: pedidos.filter(p => p.status === 'PREPARANDO').length,
    Prontos: pedidos.filter(p => p.status === 'PRONTO').length,
    Entregues: pedidos.filter(p => p.status === 'ENTREGUE').length,
    Concluidos: pedidos.filter(p => p.status === 'CONCLUIDO').length,
  };

  const filteredPedidos = pedidos.filter(p => {
    if (activeTab === 'active') {
      return p.status !== 'CONCLUIDO';
    } else {
      return p.status === 'CONCLUIDO';
    }
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-2">
            Gestão de Pedidos <span className="text-gray-400">🍽️</span>
          </h1>
          <p className="text-purple-200">Controle completo dos pedidos do restaurante</p>
        </div>
        <button
          onClick={() => setIsNewOrderModalOpen(true)}
          className="px-6 py-2 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl transition-colors shadow-lg shadow-orange-500/20"
        >
          + NOVO PEDIDO
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <div className="bg-yellow-500/20 border border-yellow-500/30 rounded-2xl p-6 flex items-center justify-between">
          <div>
            <p className="text-yellow-300 text-sm mb-1">Pendentes</p>
            <p className="text-white text-3xl font-bold">{counts.Pendentes}</p>
          </div>
          <div className="bg-yellow-500 p-3 rounded-xl">
            <Clock className="w-6 h-6 text-white" />
          </div>
        </div>
        <div className="bg-blue-500/20 border border-blue-500/30 rounded-2xl p-6 flex items-center justify-between">
          <div>
            <p className="text-blue-300 text-sm mb-1">Preparando</p>
            <p className="text-white text-3xl font-bold">{counts.Preparando}</p>
          </div>
          <div className="bg-blue-500 p-3 rounded-xl">
            <ChefHat className="w-6 h-6 text-white" />
          </div>
        </div>
        <div className="bg-green-500/20 border border-green-500/30 rounded-2xl p-6 flex items-center justify-between">
          <div>
            <p className="text-green-300 text-sm mb-1">Prontos</p>
            <p className="text-white text-3xl font-bold">{counts.Prontos}</p>
          </div>
          <div className="bg-green-500 p-3 rounded-xl">
            <CheckCircle className="w-6 h-6 text-white" />
          </div>
        </div>
        <div className="bg-purple-500/20 border border-purple-500/30 rounded-2xl p-6 flex items-center justify-between">
          <div>
            <p className="text-purple-300 text-sm mb-1">Entregues Hoje</p>
            <p className="text-white text-3xl font-bold">{counts.Entregues}</p>
          </div>
          <div className="bg-purple-500 p-3 rounded-xl">
            <ShoppingCart className="w-6 h-6 text-white" />
          </div>
        </div>
        <div className="bg-red-500/20 border border-red-500/30 rounded-2xl p-6 flex items-center justify-between">
          <div>
            <p className="text-red-300 text-sm mb-1">Concluídos</p>
            <p className="text-white text-3xl font-bold">{counts.Concluidos}</p>
          </div>
          <div className="bg-red-500 p-3 rounded-xl">
            <Check className="w-6 h-6 text-white" />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-4 border-b border-purple-700/50 pb-2">
        <button
          onClick={() => setActiveTab('active')}
          className={`px-4 py-2 font-bold transition-colors ${
            activeTab === 'active' 
              ? 'text-green-500 border-b-2 border-green-500' 
              : 'text-gray-400 hover:text-white'
          }`}
        >
          Pedidos Ativos
        </button>
        <button
          onClick={() => setActiveTab('completed')}
          className={`px-4 py-2 font-bold transition-colors ${
            activeTab === 'completed' 
              ? 'text-red-500 border-b-2 border-red-500' 
              : 'text-gray-400 hover:text-white'
          }`}
        >
          Concluídos
        </button>
      </div>

      {/* Pedidos Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredPedidos.map((pedido) => (
          <div
            key={pedido.id}
            className="bg-purple-900/40 border border-purple-700/50 rounded-3xl p-5 flex flex-col gap-4 relative hover:border-purple-500 transition-all shadow-xl"
          >
            {/* Card Header */}
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-white text-xl font-bold">Mesa {pedido.mesa}</h3>
                {pedido.displayId && (
                   <span className="text-gray-400 font-mono text-xs font-bold bg-gray-500/10 px-2 py-0.5 rounded border border-gray-500/20 block mt-1 w-fit">
                     {pedido.displayId}
                   </span>
                )}
                <p className="text-gray-400 text-sm mt-1">{pedido.origem || pedido.garcom}</p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <div className={`px-3 py-1 rounded-full text-xs font-bold text-white uppercase flex items-center gap-1 ${getStatusColor(pedido.status)}`}>
                  {getStatusIcon(pedido.status)}
                  {pedido.status}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleOpenAddItems(pedido)}
                    className="p-1.5 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500 hover:text-white transition-colors"
                    title="Editar Pedido"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteOrder(pedido.id)}
                    className="p-1.5 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500 hover:text-white transition-colors"
                    title="Excluir Pedido"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Items List */}
            <div className="space-y-2 mb-2">
              {(() => {
                const groupedItems = groupOrderItems(pedido.itens);
                const isExpanded = expandedOrders.includes(pedido.id);
                const visibleItems = isExpanded ? groupedItems : groupedItems.slice(0, 5);
                const hiddenCount = groupedItems.length - 5;

                return (
                  <>
                    {visibleItems.map((item, idx) => (
                      <div key={`${item.id}-${idx}`} className="flex justify-between text-sm">
                        <div className="flex items-center gap-2 text-white">
                          <span className="text-orange-400 font-bold">{item.quantidade}x</span>
                          <span>{item.nome}</span>
                          {item.tipo === 'Avulso' && (
                            <span className="bg-purple-700/50 text-purple-200 text-[10px] px-1.5 rounded">Avulso</span>
                          )}
                        </div>
                        <span className="text-green-400 font-mono">R$ {(item.preco * item.quantidade).toFixed(2)}</span>
                      </div>
                    ))}
                    {!isExpanded && hiddenCount > 0 && (
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleOrderExpansion(pedido.id);
                        }}
                        className="text-gray-500 text-xs mt-1 hover:text-orange-400 transition-colors cursor-pointer focus:outline-none"
                      >
                        +{hiddenCount} itens...
                      </button>
                    )}
                    {isExpanded && groupedItems.length > 5 && (
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleOrderExpansion(pedido.id);
                        }}
                        className="text-gray-500 text-xs mt-1 hover:text-orange-400 transition-colors cursor-pointer focus:outline-none"
                      >
                        Ver menos
                      </button>
                    )}
                  </>
                );
              })()}
            </div>

            <div className="border-t border-purple-700/50 my-1"></div>

            {/* Total */}
            <div className="flex justify-between items-center">
              <span className="text-white font-bold">Total:</span>
              <span className="text-green-400 text-xl font-bold">R$ {pedido.total.toFixed(2)}</span>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-between gap-1 bg-purple-900/50 p-1 rounded-lg flex-wrap">
              {(['PENDENTE', 'PREPARANDO', 'PRONTO', 'ENTREGUE', 'CONCLUIDO', 'CANCELADO'] as PedidoStatus[]).map((status) => (
                <button
                  key={status}
                  onClick={() => handleStatusChange(pedido.id, status)}
                  className={`p-2 rounded-md transition-all ${pedido.status === status ? getStatusColor(status) : 'text-gray-500 hover:bg-purple-800'}`}
                  title={status}
                >
                  {getStatusIcon(status)}
                </button>
              ))}
            </div>

            {/* Add Products Button */}
            <button 
              onClick={() => handleOpenAddItems(pedido)}
              className="w-full bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-orange-500/20">
              <ShoppingCart className="w-5 h-5" />
              Adicionar Produtos
            </button>

            {/* Footer */}
            <div className="flex items-center gap-2 text-gray-500 text-xs mt-1">
              <Clock className="w-3 h-3" />
              {pedido.dataHora}
            </div>
          </div>
        ))}
      </div>

      {/* NEW ORDER MODAL */}
      {isNewOrderModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#1a1625] border border-purple-700/50 rounded-3xl w-full max-w-6xl h-[85vh] flex overflow-hidden shadow-2xl relative">
            <button
              onClick={handleCloseNewOrderModal}
              className="absolute top-4 right-4 text-gray-400 hover:text-white z-10"
            >
              <X className="w-6 h-6" />
            </button>

            {/* Left Column - Product Selection */}
            <div className="w-1/2 p-6 border-r border-purple-700/30 flex flex-col">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                {editingOrder ? 'Editar Pedido' : 'Novo Pedido'} <ShoppingCart className="w-6 h-6 text-gray-400" />
              </h2>

              <div className="space-y-4 flex-1 flex flex-col">
                <div>
                  <label className="text-white font-bold mb-2 block">Selecionar Produtos</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      placeholder="Pesquisar produtos..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full bg-purple-900/30 border border-purple-700/50 rounded-xl pl-10 pr-4 py-3 text-white focus:outline-none focus:border-orange-500"
                    />
                  </div>
                </div>

                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                  {categories.map(cat => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-4 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${selectedCategory === cat
                        ? 'bg-orange-500 text-white'
                        : 'bg-purple-900/50 text-gray-400 hover:bg-purple-800'
                        }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="flex-1 overflow-y-auto space-y-3 pr-2">
                  {filteredProducts.map(produto => (
                    <div
                      key={produto.id}
                      onClick={() => handleAddProduct(produto)}
                      className="bg-purple-900/20 border border-purple-700/30 rounded-xl p-4 flex justify-between items-center cursor-pointer hover:bg-purple-800/30 hover:border-orange-500/50 transition-all group"
                    >
                      <div>
                        <h4 className="text-white font-bold">{produto.nome}</h4>
                        <p className="text-gray-400 text-xs">{produto.categoria}</p>
                        <p className="text-gray-500 text-xs mt-1">{produto.descricao}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-green-400 font-bold block">R$ {produto.preco.toFixed(2)}</span>
                        <span className="text-gray-600 text-[10px] group-hover:text-orange-400 transition-colors">Adicionar +</span>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => setIsCustomItemModalOpen(true)}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-colors mt-4"
                >
                  <Package className="w-5 h-5" />
                  Adicionar Item Avulso
                </button>
              </div>
            </div>

            {/* Right Column - Order Details */}
            <div className="w-1/2 p-6 flex flex-col bg-[#15121e]/50">
              <h3 className="text-xl font-bold text-white mb-4">Detalhes do Pedido</h3>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="text-gray-400 text-xs mb-1 block">Mesa</label>
                  <select
                    value={selectedTable}
                    onChange={(e) => setSelectedTable(e.target.value)}
                    className="w-full bg-purple-900/30 border border-purple-700/50 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-orange-500"
                  >
                    <option value="">Selecionar Mesa</option>
                    {mesas.map(mesa => <option key={mesa.id} value={mesa.numero}>Mesa {mesa.numero}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-gray-400 text-xs mb-1 block">Garçom</label>
                  <select
                    value={selectedWaiter}
                    onChange={(e) => setSelectedWaiter(e.target.value)}
                    className="w-full bg-purple-900/30 border border-purple-700/50 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-orange-500"
                  >
                    <option value="">Selecionar Garçom</option>
                    {funcionarios.map(func => (
                      <option key={func.id} value={func.nome}>{func.nome}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Selected Items List */}
              <div className="flex-1 overflow-y-auto mb-4 bg-purple-900/10 rounded-xl border border-purple-700/20 p-2">
                {newOrderItems.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-gray-500 opacity-50">
                    <Package className="w-12 h-12 mb-2" />
                    <p>Nenhum item adicionado</p>
                    <p className="text-xs">Clique nos produtos para adicionar</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {newOrderItems.map((item, idx) => (
                      <div key={`${item.id}-${idx}`} className="flex items-center justify-between bg-purple-900/30 p-3 rounded-lg border border-purple-700/30">
                        <div className="flex items-center gap-3">
                          <div className="bg-purple-800/50 w-8 h-8 rounded flex items-center justify-center text-white font-bold text-sm">
                            {item.quantidade}x
                          </div>
                          <div>
                            <p className="text-white text-sm font-medium">{item.nome}</p>
                            {item.tipo === 'Avulso' && <span className="text-[10px] bg-purple-600/30 text-purple-300 px-1 rounded">Avulso</span>}
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-green-400 font-mono text-sm">R$ {(item.preco * item.quantidade).toFixed(2)}</span>
                          <button
                            onClick={() => handleRemoveItem(item.id)}
                            className="text-red-400 hover:text-red-300 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Total Section */}
              <div className="bg-green-900/20 border border-green-500/30 rounded-xl p-4 flex justify-between items-center mb-4">
                <span className="text-white font-bold text-lg">Total do Pedido:</span>
                <span className="text-green-400 font-bold text-2xl">R$ {newOrderTotal.toFixed(2)}</span>
              </div>

              {/* Observations */}
              <div className="mb-6">
                <label className="text-gray-400 text-xs mb-1 block">Observações Gerais</label>
                <textarea
                  value={orderObs}
                  onChange={(e) => setOrderObs(e.target.value)}
                  placeholder="Observações sobre o pedido..."
                  className="w-full bg-purple-900/30 border border-purple-700/50 rounded-xl px-4 py-3 text-white h-20 resize-none focus:outline-none focus:border-orange-500"
                />
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <button
                  onClick={handleCreateOrder}
                  disabled={!hasChanges}
                  className="flex-1 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
                >
                  <Check className="w-5 h-5" />
                  {editingOrder ? 'ATUALIZAR PEDIDO' : 'CRIAR PEDIDO'}
                </button>
                <button
                  onClick={handleCloseNewOrderModal}
                  className="flex-1 bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 rounded-xl transition-colors"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CUSTOM ITEM MODAL */}
      {isCustomItemModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-[2px] flex items-center justify-center z-[60] p-4">
          <div className="bg-[#1e1a2b] border border-gray-700 rounded-3xl w-full max-w-md p-6 shadow-2xl relative">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-white">Item Avulso</h3>
              <button onClick={handleCloseCustomItemModal} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-white text-sm font-medium mb-1">Nome do Item *</label>
                <input
                  type="text"
                  value={customItemName}
                  onChange={(e) => setCustomItemName(e.target.value)}
                  placeholder="Ex: Bebida especial"
                  className="w-full bg-gray-800/50 border border-gray-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-white text-sm font-medium mb-1">Descrição/Detalhes</label>
                <textarea
                  value={customItemDetails}
                  onChange={(e) => setCustomItemDetails(e.target.value)}
                  placeholder="Descrição detalhada do item..."
                  className="w-full bg-gray-800/50 border border-gray-600 rounded-xl px-4 py-3 text-white h-20 resize-none focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-white text-sm font-medium mb-1">Preço Unitário *</label>
                  <input
                    type="number"
                    value={customItemPrice}
                    onChange={(e) => setCustomItemPrice(Number(e.target.value))}
                    className="w-full bg-gray-800/50 border border-gray-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-white text-sm font-medium mb-1">Quantidade</label>
                  <input
                    type="number"
                    value={customItemQty}
                    onChange={(e) => setCustomItemQty(Number(e.target.value))}
                    className="w-full bg-gray-800/50 border border-gray-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-white text-sm font-medium mb-1">Observações</label>
                <input
                  type="text"
                  value={customItemObs}
                  onChange={(e) => setCustomItemObs(e.target.value)}
                  placeholder="Observações especiais..."
                  className="w-full bg-gray-800/50 border border-gray-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="bg-purple-900/30 border border-purple-500/30 rounded-xl p-3 flex justify-between items-center mt-2">
                <span className="text-white font-bold">Total:</span>
                <span className="text-purple-300 font-bold text-lg">R$ {(customItemPrice * customItemQty).toFixed(2)}</span>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={handleAddCustomItem}
                  disabled={!customItemName || customItemPrice <= 0}
                  className="flex-1 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-bold py-3 rounded-xl transition-colors"
                >
                  Adicionar Item
                </button>
                <button
                  onClick={handleCloseCustomItemModal}
                  className="flex-1 bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 rounded-xl transition-colors"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
