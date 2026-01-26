import React, { useState, useEffect } from 'react';
import { Package, AlertTriangle, TrendingUp, Plus, X, Trash2, Edit } from 'lucide-react';
import toast from 'react-hot-toast';
import { API_URL } from '../config';

interface EstoqueItem {
  id: string;
  nome: string;
  quantidade: number;
  unidade: string;
  minimo: number;
  baixo: number;
  maximo?: number;
  status: 'ok' | 'baixo' | 'critico';
}

export function Estoque() {
  const [produtos, setProdutos] = useState<EstoqueItem[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<EstoqueItem | null>(null);
  
  // Form States
  const [newItemName, setNewItemName] = useState('');
  const [newItemQty, setNewItemQty] = useState('');
  const [newItemUnit, setNewItemUnit] = useState('kg');
  const [newItemMin, setNewItemMin] = useState('');
  const [newItemLow, setNewItemLow] = useState('');
  const [newItemMax, setNewItemMax] = useState('');

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try {
      const res = await fetch(`${API_URL}/inventory`, {
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0'
        }
      });
      const data = await res.json();
      setProdutos(data);
    } catch (error) {
      console.error('Erro ao buscar estoque:', error);
      toast.error('Erro ao carregar estoque');
    }
  };

  const getStatus = (qty: number, min: number, low: number): 'ok' | 'baixo' | 'critico' => {
    if (qty <= min) return 'critico';
    if (qty <= low) return 'baixo';
    return 'ok';
  };

  const handleSaveItem = async () => {
    if (!newItemName || !newItemQty || !newItemMin) {
      toast.error('Preencha todos os campos obrigatórios');
      return;
    }

    const qty = Number(newItemQty);
    const min = Number(newItemMin);
    const low = newItemLow ? Number(newItemLow) : min * 2; // Default logic if empty
    const max = newItemMax ? Number(newItemMax) : undefined;
    const status = getStatus(qty, min, low);

    const itemData = {
      nome: newItemName,
      quantidade: qty,
      unidade: newItemUnit,
      minimo: min,
      baixo: low,
      maximo: max,
      status
    };

    try {
      if (editingItem) {
        await fetch(`${API_URL}/inventory/${editingItem.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(itemData)
        });
        
        setProdutos(produtos.map(p => p.id === editingItem.id ? { ...p, ...itemData, id: editingItem.id } : p));
        toast.success('Produto atualizado!');
      } else {
        const res = await fetch(`${API_URL}/inventory`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(itemData)
        });

        if (res.ok) {
          const savedItem = await res.json();
          setProdutos([...produtos, savedItem]);
          toast.success('Produto adicionado ao estoque!');
        } else {
          toast.error('Erro ao adicionar produto');
        }
      }
      handleCloseModal();
    } catch (error) {
      console.error(error);
      toast.error('Erro de conexão');
    }
  };

  const handleEditStart = (item: EstoqueItem) => {
    setEditingItem(item);
    setNewItemName(item.nome);
    setNewItemQty(item.quantidade.toString());
    setNewItemUnit(item.unidade);
    setNewItemMin(item.minimo.toString());
    setNewItemLow(item.baixo ? item.baixo.toString() : (item.minimo * 2).toString()); // Default if missing
    setNewItemMax(item.maximo ? item.maximo.toString() : '');
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
    setNewItemName('');
    setNewItemQty('');
    setNewItemMin('');
    setNewItemLow('');
    setNewItemMax('');
    setNewItemUnit('kg');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ok': return 'green';
      case 'baixo': return 'yellow';
      case 'critico': return 'red';
      default: return 'gray';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'ok': return 'Estoque OK';
      case 'baixo': return 'Estoque Baixo';
      case 'critico': return 'Crítico';
      default: return 'Desconhecido';
    }
  };

  const counts = {
    ok: produtos.filter(p => p.status === 'ok').length,
    baixo: produtos.filter(p => p.status === 'baixo').length,
    critico: produtos.filter(p => p.status === 'critico').length
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">Estoque</h1>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-purple-500/50 transition-all flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Adicionar Produto
        </button>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-green-500/20 border border-green-500/30 rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-300 text-sm mb-1">Estoque OK</p>
              <p className="text-white text-3xl font-bold">{counts.ok}</p>
            </div>
            <div className="bg-green-500 p-3 rounded-xl">
              <Package className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-yellow-500/20 border border-yellow-500/30 rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-yellow-300 text-sm mb-1">Estoque Baixo</p>
              <p className="text-white text-3xl font-bold">{counts.baixo}</p>
            </div>
            <div className="bg-yellow-500 p-3 rounded-xl">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-red-500/20 border border-red-500/30 rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-red-300 text-sm mb-1">Crítico</p>
              <p className="text-white text-3xl font-bold">{counts.critico}</p>
            </div>
            <div className="bg-red-500 p-3 rounded-xl">
              <AlertTriangle className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Products List */}
      <div className="space-y-4">
        {produtos.length === 0 ? (
           <div className="text-center py-10 text-gray-500">
             <Package className="w-12 h-12 mx-auto mb-2 opacity-50" />
             <p>Nenhum item no estoque</p>
           </div>
        ) : (
          produtos.map((produto) => {
            const statusColor = getStatusColor(produto.status);
            // Use maximo if available, otherwise fallback to heuristic (low * 5 or min * 10) for more headroom
            const maxVal = produto.maximo || (produto.baixo ? produto.baixo * 5 : produto.minimo * 10);
            // Ensure denominator is at least 1 to avoid division by zero
            const denominator = Math.max(maxVal, 1);
            const percentage = Math.min((produto.quantidade / denominator) * 100, 100); // Cap at 100% visual

            return (
              <div
                key={produto.id}
                className={`bg-purple-900/30 backdrop-blur-sm border border-purple-500/30 rounded-2xl p-6 hover:shadow-xl hover:shadow-purple-500/20 transition-all`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <div className={`bg-${statusColor}-500 p-3 rounded-xl`}>
                      <Package className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-white text-xl font-bold">{produto.nome}</h3>
                      <p className="text-purple-300 text-sm">
                        Min: {produto.minimo} {produto.baixo ? `| Baixo: ${produto.baixo}` : ''} {produto.unidade}
                      </p>
                    </div>
                  </div>

                  <div className="text-right flex flex-col items-end">
                    <button 
                      onClick={() => handleEditStart(produto)}
                      className="p-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500 hover:text-white transition-colors mb-2"
                      title="Editar"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <p className="text-white text-2xl font-bold">{produto.quantidade} {produto.unidade}</p>
                    <p className={`text-${statusColor}-400 text-sm font-semibold`}>
                      {getStatusLabel(produto.status)}
                    </p>
                  </div>
                </div>

                <div className="w-full bg-purple-950/50 rounded-full h-2 overflow-hidden">
                  <div 
                    className={`h-full bg-${statusColor}-500 rounded-full transition-all duration-500`}
                    style={{ width: `${Math.min(percentage, 100)}%` }}
                  ></div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* New Item Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#1a1625] border border-purple-700/50 rounded-3xl w-full max-w-md p-6 relative shadow-2xl">
            <button
              onClick={handleCloseModal}
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
            >
              <X className="w-6 h-6" />
            </button>
            
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
              {editingItem ? 'Editar Produto' : 'Adicionar ao Estoque'} <Package className="w-6 h-6 text-purple-400" />
            </h2>

            <div className="space-y-4">
              <div>
                <label className="text-gray-400 text-xs mb-1 block">Nome do Produto</label>
                <input
                  type="text"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  className="w-full bg-purple-900/30 border border-purple-700/50 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500"
                  placeholder="Ex: Filé Mignon"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-gray-400 text-xs mb-1 block">Quantidade Atual</label>
                  <input
                    type="number"
                    value={newItemQty}
                    onChange={(e) => setNewItemQty(e.target.value)}
                    className="w-full bg-purple-900/30 border border-purple-700/50 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="text-gray-400 text-xs mb-1 block">Unidade</label>
                  <select
                    value={newItemUnit}
                    onChange={(e) => setNewItemUnit(e.target.value)}
                    className="w-full bg-purple-900/30 border border-purple-700/50 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500"
                  >
                    <option value="kg">Quilos (kg)</option>
                    <option value="un">Unidades (un)</option>
                    <option value="l">Litros (l)</option>
                    <option value="g">Gramas (g)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-gray-400 text-xs mb-1 block">Estoque Mínimo</label>
                  <input
                    type="number"
                    value={newItemMin}
                    onChange={(e) => setNewItemMin(e.target.value)}
                    className="w-full bg-purple-900/30 border border-purple-700/50 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500"
                    placeholder="Alertar quando chegar em..."
                  />
                </div>
                <div>
                  <label className="text-gray-400 text-xs mb-1 block">Estoque Baixo (Opcional)</label>
                  <input
                    type="number"
                    value={newItemLow}
                    onChange={(e) => setNewItemLow(e.target.value)}
                    className="w-full bg-purple-900/30 border border-purple-700/50 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500"
                    placeholder="Alertar atenção..."
                  />
                </div>
              </div>

              <div>
                <label className="text-gray-400 text-xs mb-1 block">Estoque Máximo / Ideal (Opcional)</label>
                <input
                  type="number"
                  value={newItemMax}
                  onChange={(e) => setNewItemMax(e.target.value)}
                  className="w-full bg-purple-900/30 border border-purple-700/50 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500"
                  placeholder="Referência para barra de progresso..."
                />
              </div>

              <button
                onClick={handleSaveItem}
                className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold py-3 rounded-xl transition-all mt-4"
              >
                {editingItem ? 'Salvar Alterações' : 'Salvar Produto'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
