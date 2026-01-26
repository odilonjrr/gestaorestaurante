
import React, { useState, useEffect } from 'react';
import { UtensilsCrossed, Plus, Trash2, Edit, X, Search, FolderPlus, Upload, Image as ImageIcon, Check, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import { API_URL } from '../config';

interface CompositionItem {
  inventoryId: string;
  quantity: number;
}

interface Item {
  id: string;
  nome: string;
  categoria: string;
  preco: number;
  descricao?: string;
  estoque: boolean;
  imagem?: string;
  composition?: CompositionItem[];
  rating?: number;
}

interface Category {
  id: string;
  nome: string;
}

interface InventoryItem {
  id: string;
  nome: string;
  unidade: string;
}

export function Cardapio() {
  const [itens, setItens] = useState<Item[]>([]);
  const [categorias, setCategorias] = useState<Category[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('Todas');
  const [searchTerm, setSearchTerm] = useState('');

  // Modal States
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  
  // Category Management State
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [newCategoryName, setNewCategoryName] = useState('');

  // Form States - Item
  const [itemName, setItemName] = useState('');
  const [itemCategory, setItemCategory] = useState('');
  const [itemPrice, setItemPrice] = useState('');
  const [itemDesc, setItemDesc] = useState('');
  const [itemStock, setItemStock] = useState(true);
  const [itemImage, setItemImage] = useState<string>('');
  const [itemRating, setItemRating] = useState('5');
  const [itemComposition, setItemComposition] = useState<CompositionItem[]>([]);

  // Composition Form State
  const [selectedInventoryId, setSelectedInventoryId] = useState('');
  const [selectedInventoryQty, setSelectedInventoryQty] = useState('');

  useEffect(() => {
    fetchProducts();
    fetchCategories();
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try {
      const res = await fetch(`${API_URL}/inventory`, { headers: { 'Cache-Control': 'no-cache' } });
      const data = await res.json();
      setInventory(data);
    } catch (error) {
      console.error('Erro ao buscar estoque:', error);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await fetch(`${API_URL}/products`, { headers: { 'Cache-Control': 'no-cache' } });
      const data = await res.json();
      setItens(data);
    } catch (error) {
      console.error('Erro ao buscar produtos:', error);
      toast.error('Erro ao carregar cardápio');
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch(`${API_URL}/categories`, { headers: { 'Cache-Control': 'no-cache' } });
      const data = await res.json();
      setCategorias(data);
    } catch (error) {
      console.error('Erro ao buscar categorias:', error);
      toast.error('Erro ao carregar categorias');
    }
  };

  // Handlers
  const handleOpenItemModal = (item?: Item) => {
    if (item) {
      setEditingItem(item);
      setItemName(item.nome);
      setItemCategory(item.categoria);
      setItemPrice(item.preco.toString());
      setItemDesc(item.descricao || '');
      setItemStock(item.estoque);
      setItemImage(item.imagem || '');
      setItemRating(item.rating?.toString() || '5');
      setItemComposition(item.composition || []);
    } else {
      setEditingItem(null);
      setItemName('');
      setItemCategory('');
      setItemPrice('');
      setItemDesc('');
      setItemStock(true);
      setItemImage('');
      setItemRating('5');
      setItemComposition([]);
    }
    setSelectedInventoryId('');
    setSelectedInventoryQty('');
    setIsItemModalOpen(true);
  };

  const handleCloseItemModal = () => {
    setIsItemModalOpen(false);
    setEditingItem(null);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setItemImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveItem = async () => {
    if (!itemName || !itemPrice || !itemCategory) {
      toast.error('Preencha os campos obrigatórios!');
      return;
    }

    const price = parseFloat(itemPrice.replace(',', '.'));
    if (isNaN(price)) {
      toast.error('Preço inválido!');
      return;
    }

    const itemData = {
      nome: itemName,
      categoria: itemCategory,
      preco: price,
      descricao: itemDesc,
      estoque: itemStock,
      imagem: itemImage,
      rating: parseFloat(itemRating) || 0,
      composition: itemComposition
    };

    try {
      if (editingItem) {
        // Edit
        await fetch(`${API_URL}/products/${editingItem.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(itemData)
        });
        
        setItens(itens.map(i => i.id === editingItem.id ? { ...i, ...itemData } : i));
        toast.success('Item atualizado com sucesso!');
      } else {
        // Add
        const res = await fetch(`${API_URL}/products`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(itemData)
        });
        const newItem = await res.json();
        
        setItens([...itens, newItem]);
        toast.success('Item adicionado com sucesso!');
      }
      handleCloseItemModal();
    } catch (error) {
      toast.error('Erro ao salvar item');
    }
  };

  const handleDeleteItem = async (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este item?')) {
      try {
        await fetch(`${API_URL}/products/${id}`, {
          method: 'DELETE'
        });
        setItens(itens.filter(i => i.id !== id));
        toast.success('Item removido!');
      } catch (error) {
        toast.error('Erro ao remover item');
      }
    }
  };

  const handleSaveCategory = async () => {
    if (!newCategoryName.trim()) return;
    
    // Check for duplicates
    if (categorias.some(c => c.nome.toLowerCase() === newCategoryName.trim().toLowerCase() && c.id !== editingCategory?.id)) {
      toast.error('Categoria já existe!');
      return;
    }

    try {
      if (editingCategory) {
        // Edit
        await fetch(`${API_URL}/categories/${editingCategory.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...editingCategory, nome: newCategoryName })
        });
        
        // Update products if name changed
        if (editingCategory.nome !== newCategoryName) {
           const productsToUpdate = itens.filter(i => i.categoria === editingCategory.nome);
           for (const product of productsToUpdate) {
             await fetch(`${API_URL}/products/${product.id}`, {
               method: 'PUT',
               headers: { 'Content-Type': 'application/json' },
               body: JSON.stringify({ ...product, categoria: newCategoryName })
             });
           }
           // Update local products state
           setItens(itens.map(i => i.categoria === editingCategory.nome ? { ...i, categoria: newCategoryName } : i));
        }

        // Update local category state
        setCategorias(categorias.map(c => c.id === editingCategory.id ? { ...c, nome: newCategoryName } : c));
        toast.success('Categoria atualizada!');
        setEditingCategory(null);
      } else {
        // Add
        const res = await fetch(`${API_URL}/categories`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nome: newCategoryName })
        });
        const newCat = await res.json();
        setCategorias([...categorias, newCat]);
        toast.success('Categoria adicionada!');
      }
      setNewCategoryName('');
    } catch (error) {
      console.error(error);
      toast.error('Erro ao salvar categoria');
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (window.confirm('Tem certeza? Isso pode afetar produtos nesta categoria.')) {
      try {
        await fetch(`${API_URL}/categories/${id}`, {
          method: 'DELETE'
        });
        setCategorias(categorias.filter(c => c.id !== id));
        toast.success('Categoria removida!');
      } catch (error) {
        toast.error('Erro ao remover categoria');
      }
    }
  };

  const handleEditCategoryStart = (category: Category) => {
    setEditingCategory(category);
    setNewCategoryName(category.nome);
  };

  const handleCancelEditCategory = () => {
    setEditingCategory(null);
    setNewCategoryName('');
  };

  // Filter Logic
  const filteredItens = itens.filter(item => {
    const matchesSearch = item.nome.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'Todas' || item.categoria === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-2">Cardápio <UtensilsCrossed className="w-8 h-8 text-orange-500" /></h1>
          <p className="text-purple-200">Gerencie os produtos do seu restaurante</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setIsCategoryModalOpen(true)}
            className="px-4 py-3 bg-purple-900/50 text-purple-200 font-semibold rounded-xl hover:bg-purple-800 transition-all flex items-center gap-2 border border-purple-500/30"
          >
            <FolderPlus className="w-5 h-5" />
            Categorias
          </button>
          <button
            onClick={() => handleOpenItemModal()}
            className="px-6 py-3 bg-gradient-to-r from-orange-500 to-pink-500 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-orange-500/20 transition-all flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Novo Item
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 items-center bg-[#1a1625] p-4 rounded-2xl border border-purple-900/50">
        <div className="relative w-full md:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Buscar item..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-purple-900/30 border border-purple-700/50 rounded-xl pl-10 pr-4 py-2 text-white focus:outline-none focus:border-orange-500"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 w-full scrollbar-hide">
          <button
            onClick={() => setSelectedCategory('Todas')}
            className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${selectedCategory === 'Todas'
                ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20'
                : 'bg-purple-900/30 text-gray-400 hover:text-white hover:bg-purple-800'
              }`}
          >
            Todas
          </button>
          {categorias.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.nome)}
              className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${selectedCategory === cat.nome
                  ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20'
                  : 'bg-purple-900/30 text-gray-400 hover:text-white hover:bg-purple-800'
                }`}
            >
              {cat.nome}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredItens.map((item) => (
          <div
            key={item.id}
            className="bg-purple-900/20 backdrop-blur-sm border border-purple-500/10 rounded-2xl p-5 hover:border-purple-500/40 transition-all group relative"
          >
            <div className="absolute top-4 right-4 flex gap-2 z-10">
              <button onClick={() => handleOpenItemModal(item)} className="p-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500 hover:text-white transition-colors" title="Editar">
                <Edit className="w-4 h-4" />
              </button>
              <button onClick={() => handleDeleteItem(item.id)} className="p-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500 hover:text-white transition-colors" title="Excluir">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <div className={`w-full h-40 rounded-xl mb-4 overflow-hidden relative ${item.imagem ? '' : (item.estoque ? 'bg-orange-500/20' : 'bg-gray-700/50')}`}>
              {item.imagem ? (
                <img src={item.imagem} alt={item.nome} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <UtensilsCrossed className={`w-12 h-12 ${item.estoque ? 'text-orange-500' : 'text-gray-500'}`} />
                </div>
              )}
            </div>

            <h3 className="text-white text-lg font-bold mb-1">{item.nome}</h3>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-gray-400 text-xs bg-purple-900/40 px-2 py-1 rounded-md">{item.categoria}</span>
              {item.rating !== undefined && (
                <span className="flex items-center gap-1 text-yellow-500 text-xs font-bold">
                  <Star className="w-3 h-3 fill-yellow-500" />
                  {item.rating}
                </span>
              )}
            </div>
            {item.descricao && <p className="text-gray-500 text-xs mb-4 line-clamp-2">{item.descricao}</p>}

            <div className="flex items-center justify-between mt-auto">
              <span className="text-green-400 text-xl font-bold">R$ {item.preco.toFixed(2)}</span>
              <span className={`text-xs px-2 py-1 rounded-full ${item.estoque ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                {item.estoque ? 'Em Estoque' : 'Indisponível'}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Item Modal */}
      {isItemModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#1e1a2b] border border-gray-700 rounded-3xl w-full max-w-lg p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-white">{editingItem ? 'Editar Item' : 'Novo Item'}</h3>
              <button onClick={handleCloseItemModal} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Image Upload */}
              <div className="flex justify-center mb-4">
                <div className="relative group w-32 h-32 rounded-xl overflow-hidden border-2 border-dashed border-gray-600 hover:border-orange-500 transition-colors bg-gray-800/50">
                  {itemImage ? (
                    <img src={itemImage} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-gray-500">
                      <ImageIcon className="w-8 h-8 mb-2" />
                      <span className="text-xs">Foto</span>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                    title="Clique para enviar uma imagem"
                  />
                  <div className="absolute inset-0 bg-black/50 items-center justify-center opacity-0 group-hover:opacity-100 flex transition-opacity pointer-events-none">
                    <Upload className="w-6 h-6 text-white" />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-gray-400 text-xs mb-1 block">Nome do Prato *</label>
                <input
                  type="text"
                  value={itemName}
                  onChange={e => setItemName(e.target.value)}
                  className="w-full bg-gray-800/50 border border-gray-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500"
                  placeholder="Ex: Filé à Parmegiana"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-gray-400 text-xs mb-1 block">Preço (R$) *</label>
                  <input
                    type="number"
                    value={itemPrice}
                    onChange={e => setItemPrice(e.target.value)}
                    className="w-full bg-gray-800/50 border border-gray-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500"
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="text-gray-400 text-xs mb-1 block">Categoria *</label>
                  <select
                    value={itemCategory}
                    onChange={e => setItemCategory(e.target.value)}
                    className="w-full bg-gray-800/50 border border-gray-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500"
                  >
                    <option value="">Selecione</option>
                    <option value="Prato Principal">Prato Principal</option>
                    <option value="Bebida">Bebida</option>
                    <option value="Sobremesa">Sobremesa</option>
                  </select>
                </div>
                <div>
                  <label className="text-gray-400 text-xs mb-1 block">Avaliação</label>
                  <input
                    type="number"
                    min="0"
                    max="5"
                    step="0.1"
                    value={itemRating}
                    onChange={e => setItemRating(e.target.value)}
                    className="w-full bg-gray-800/50 border border-gray-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500"
                    placeholder="0-5"
                  />
                </div>
              </div>

              <div>
                <label className="text-gray-400 text-xs mb-1 block">Descrição</label>
                <textarea
                  value={itemDesc}
                  onChange={e => setItemDesc(e.target.value)}
                  className="w-full bg-gray-800/50 border border-gray-600 rounded-xl px-4 py-3 text-white h-24 resize-none focus:outline-none focus:border-orange-500"
                  placeholder="Descreva o prato..."
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="stock"
                  checked={itemStock}
                  onChange={e => setItemStock(e.target.checked)}
                  className="w-5 h-5 rounded border-gray-600 text-orange-500 focus:ring-orange-500 bg-gray-800"
                />
                <label htmlFor="stock" className="text-white text-sm">Produto disponível em estoque</label>
              </div>

              {/* Composition Section */}
              <div className="border-t border-gray-700 pt-4 mt-4">
                <h4 className="text-white font-semibold mb-3">Composição (Ficha Técnica)</h4>
                
                <div className="flex gap-2 mb-3">
                  <select
                    value={selectedInventoryId}
                    onChange={(e) => setSelectedInventoryId(e.target.value)}
                    className="flex-1 bg-gray-800/50 border border-gray-600 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500"
                  >
                    <option value="">Selecione um item...</option>
                    {inventory.map(item => (
                      <option key={item.id} value={item.id}>{item.nome} ({item.unidade})</option>
                    ))}
                  </select>
                  <input
                    type="number"
                    value={selectedInventoryQty}
                    onChange={(e) => setSelectedInventoryQty(e.target.value)}
                    placeholder="Qtd"
                    className="w-20 bg-gray-800/50 border border-gray-600 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500"
                  />
                  <button
                    onClick={() => {
                      if (!selectedInventoryId || !selectedInventoryQty) return;
                      const qty = parseFloat(selectedInventoryQty);
                      if (qty <= 0) return;
                      
                      if (itemComposition.some(i => i.inventoryId === selectedInventoryId)) {
                        toast.error('Item já adicionado');
                        return;
                      }

                      setItemComposition([...itemComposition, { inventoryId: selectedInventoryId, quantity: qty }]);
                      setSelectedInventoryId('');
                      setSelectedInventoryQty('');
                    }}
                    className="bg-purple-600 hover:bg-purple-500 text-white p-2 rounded-xl transition-colors"
                    title="Adicionar à composição"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>

                {itemComposition.length > 0 && (
                  <div className="bg-gray-800/30 rounded-xl p-3 space-y-2 max-h-32 overflow-y-auto">
                    {itemComposition.map((comp, idx) => {
                      const invItem = inventory.find(i => i.id === comp.inventoryId);
                      return (
                        <div key={idx} className="flex justify-between items-center bg-gray-700/30 p-2 rounded-lg text-sm">
                          <span className="text-gray-300">
                            {invItem?.nome || 'Item desconhecido'} 
                            <span className="text-gray-500 ml-1">({comp.quantity} {invItem?.unidade})</span>
                          </span>
                          <button
                            onClick={() => setItemComposition(itemComposition.filter((_, i) => i !== idx))}
                            className="text-red-400 hover:text-red-300"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex gap-3 mt-6">
                <button onClick={handleSaveItem} className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 rounded-xl transition-colors">
                  Salvar
                </button>
                <button onClick={handleCloseItemModal} className="flex-1 bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 rounded-xl transition-colors">
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Category Modal */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#1e1a2b] border border-gray-700 rounded-3xl w-full max-w-md p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-white">Gerenciar Categorias</h3>
              <button onClick={() => setIsCategoryModalOpen(false)} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-6">
              {/* Add/Edit Form */}
              <div className="bg-gray-800/30 p-4 rounded-xl border border-gray-700/50">
                <label className="text-gray-400 text-xs mb-1 block">
                  {editingCategory ? 'Editar Categoria' : 'Nova Categoria'}
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newCategoryName}
                    onChange={e => setNewCategoryName(e.target.value)}
                    className="flex-1 bg-gray-800/50 border border-gray-600 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-orange-500"
                    placeholder="Nome da categoria..."
                  />
                  <button 
                    onClick={handleSaveCategory} 
                    className={`px-4 py-2 rounded-xl font-bold text-white transition-colors ${editingCategory ? 'bg-blue-600 hover:bg-blue-700' : 'bg-purple-600 hover:bg-purple-700'}`}
                  >
                    {editingCategory ? <Check className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                  </button>
                  {editingCategory && (
                    <button 
                      onClick={handleCancelEditCategory}
                      className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-xl transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Categories List */}
              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Categorias Existentes</h4>
                <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                  {categorias.length === 0 ? (
                    <p className="text-gray-500 text-center py-4 text-sm">Nenhuma categoria cadastrada</p>
                  ) : (
                    categorias.map((cat) => (
                      <div key={cat.id} className="flex items-center justify-between bg-purple-900/20 p-3 rounded-xl border border-purple-500/10 hover:border-purple-500/30 transition-all">
                        <span className="text-white font-medium">{cat.nome}</span>
                        <div className="flex gap-2">
                          <button 
                            onClick={() => handleEditCategoryStart(cat)}
                            className="p-2 bg-blue-500/10 text-blue-400 rounded-lg hover:bg-blue-500 hover:text-white transition-colors"
                            title="Editar"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleDeleteCategory(cat.id)}
                            className="p-2 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500 hover:text-white transition-colors"
                            title="Excluir"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
