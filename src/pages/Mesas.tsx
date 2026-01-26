import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Clock, 
  CheckSquare, 
  CreditCard, 
  Calendar, 
  X,
  Circle,
  Hourglass,
  MapPin
} from 'lucide-react';
import toast from 'react-hot-toast';
import { API_URL } from '../config';

type TableStatus = 'Livre' | 'Ocupada' | 'Aguardando Pedido' | 'Aguardando Pagamento' | 'Reservada';

interface Table {
  id: number;
  numero: number;
  capacidade: number;
  status: TableStatus;
  observacoes: string;
  localizacao?: string;
  tempo?: string;
}

export function Mesas() {
  const [mesas, setMesas] = useState<Table[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isNewTableModalOpen, setIsNewTableModalOpen] = useState(false);
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);
  
  // Edit Form states
  const [editStatus, setEditStatus] = useState<TableStatus>('Livre');
  const [editCapacity, setEditCapacity] = useState<number>(0);
  const [editObs, setEditObs] = useState<string>('');

  // New Table Form states
  const [newTableNum, setNewTableNum] = useState('');
  const [newTableCap, setNewTableCap] = useState('');
  const [newTableLoc, setNewTableLoc] = useState('');
  const [newTableObs, setNewTableObs] = useState('');

  useEffect(() => {
    fetchTables();
  }, []);

  const fetchTables = async () => {
    try {
      const res = await fetch(`${API_URL}/tables`);
      const data = await res.json();
      setMesas(data);
    } catch (error) {
      console.error('Erro ao buscar mesas:', error);
      toast.error('Erro ao carregar mesas');
    }
  };

  const handleOpenModal = (mesa: Table) => {
    setSelectedTable(mesa);
    setEditStatus(mesa.status);
    setEditCapacity(mesa.capacidade);
    setEditObs(mesa.observacoes);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedTable(null);
  };

  const handleUpdateTable = async () => {
    if (selectedTable) {
      try {
        await fetch(`${API_URL}/tables/${selectedTable.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            status: editStatus,
            capacidade: editCapacity,
            observacoes: editObs
          })
        });
        
        const updatedMesas = mesas.map(m => 
          m.id === selectedTable.id 
            ? { ...m, status: editStatus, capacidade: editCapacity, observacoes: editObs }
            : m
        );
        setMesas(updatedMesas);
        handleCloseModal();
        toast.success('Mesa atualizada!');
      } catch (error) {
        toast.error('Erro ao atualizar mesa');
      }
    }
  };

  const handleCreateTable = async () => {
    if (!newTableNum || !newTableCap) {
      toast.error('Preencha número e capacidade!');
      return;
    }

    if (mesas.some(m => m.numero === Number(newTableNum))) {
      toast.error('Já existe uma mesa com este número!');
      return;
    }

    try {
      const newTable = {
        numero: Number(newTableNum),
        capacidade: Number(newTableCap),
        status: 'Livre',
        observacoes: newTableObs,
        localizacao: newTableLoc
      };

      const res = await fetch(`${API_URL}/tables`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTable)
      });
      
      const savedTable = await res.json();
      setMesas([...mesas, savedTable]);
      setIsNewTableModalOpen(false);
      
      // Reset form
      setNewTableNum('');
      setNewTableCap('');
      setNewTableLoc('');
      setNewTableObs('');
      
      toast.success('Mesa criada com sucesso!');
    } catch (error) {
      toast.error('Erro ao criar mesa');
    }
  };

  const getStatusColor = (status: TableStatus) => {
    switch (status) {
      case 'Livre': return 'bg-green-500';
      case 'Ocupada': return 'bg-red-500';
      case 'Aguardando Pedido': return 'bg-orange-500';
      case 'Aguardando Pagamento': return 'bg-blue-500';
      case 'Reservada': return 'bg-purple-500'; // Or a darker/lighter shade
      default: return 'bg-gray-500';
    }
  };

  const getStatusTextClass = (status: TableStatus) => {
     switch (status) {
      case 'Livre': return 'text-green-500';
      case 'Ocupada': return 'text-red-500';
      case 'Aguardando Pedido': return 'text-orange-500';
      case 'Aguardando Pagamento': return 'text-blue-500';
      case 'Reservada': return 'text-purple-500';
      default: return 'text-gray-500';
    }
  };

  const getStatusIcon = (status: TableStatus) => {
    switch (status) {
      case 'Livre': return <CheckSquare className="w-8 h-8 mb-2" />;
      case 'Ocupada': return <Circle className="w-8 h-8 mb-2 fill-current" />;
      case 'Aguardando Pedido': return <Hourglass className="w-8 h-8 mb-2" />;
      case 'Aguardando Pagamento': return <CreditCard className="w-8 h-8 mb-2" />;
      case 'Reservada': return <Calendar className="w-8 h-8 mb-2" />;
    }
  };

  const getSmallStatusIcon = (status: TableStatus) => {
     switch (status) {
      case 'Livre': return <CheckSquare className="w-4 h-4" />;
      case 'Ocupada': return <Circle className="w-4 h-4 fill-current" />;
      case 'Aguardando Pedido': return <Hourglass className="w-4 h-4" />;
      case 'Aguardando Pagamento': return <CreditCard className="w-4 h-4" />;
      case 'Reservada': return <Calendar className="w-4 h-4" />;
    }
  };

  const counts = {
    Livre: mesas.filter(m => m.status === 'Livre').length,
    Ocupada: mesas.filter(m => m.status === 'Ocupada').length,
    'Aguardando Pedido': mesas.filter(m => m.status === 'Aguardando Pedido').length,
    'Aguardando Pagamento': mesas.filter(m => m.status === 'Aguardando Pagamento').length,
    Reservada: mesas.filter(m => m.status === 'Reservada').length,
  };

  const statusOptions: TableStatus[] = [
    'Livre', 
    'Ocupada', 
    'Aguardando Pedido', 
    'Aguardando Pagamento', 
    'Reservada'
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-2">
            Gestão de Mesas <span className="text-yellow-400">✨</span>
          </h1>
          <p className="text-purple-200">Controle total do seu salão em tempo real</p>
        </div>
        <button 
          onClick={() => setIsNewTableModalOpen(true)}
          className="px-6 py-2 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl transition-colors"
        >
          + NOVA MESA
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {statusOptions.map((status) => (
          <div key={status} className="bg-purple-900/40 border border-purple-700/50 rounded-2xl p-4 flex flex-col items-center justify-center text-center h-32 hover:bg-purple-800/40 transition-colors">
             <div className={`${getStatusTextClass(status)}`}>
               {getStatusIcon(status)}
             </div>
             <span className="text-white text-2xl font-bold">{counts[status]}</span>
             <span className="text-purple-200 text-xs mt-1">{status}</span>
          </div>
        ))}
      </div>

      {/* Tables Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
        {mesas.map((mesa) => (
          <div 
            key={mesa.id}
            onClick={() => handleOpenModal(mesa)}
            className="relative bg-purple-900/40 border border-purple-700/50 rounded-2xl p-6 flex flex-col items-center justify-between min-h-[220px] cursor-pointer hover:border-purple-500 transition-all hover:shadow-lg hover:shadow-purple-500/20 group"
          >
            {/* Top Right Corner Indicator */}
            <div className={`absolute top-0 right-0 w-16 h-16 overflow-hidden rounded-tr-2xl`}>
               <div className={`absolute top-0 right-0 w-8 h-8 transform translate-x-1/2 -translate-y-1/2 rotate-45 ${getStatusColor(mesa.status)}`}></div>
            </div>

            <div className="w-full text-center mt-4">
              <h3 className="text-white text-2xl font-bold">Mesa {mesa.numero}</h3>
              <div className="flex items-center justify-center gap-2 text-purple-200 text-sm mt-2">
                <Users className="w-4 h-4" />
                <span>{mesa.capacidade} pessoas</span>
              </div>
            </div>

            <div className="w-full mt-4">
               <button className={`w-full py-2 rounded-full font-bold text-xs uppercase text-white ${getStatusColor(mesa.status)} shadow-lg`}>
                 {mesa.status}
               </button>
               {mesa.tempo && (
                 <div className="text-center text-purple-300 text-xs mt-2 flex items-center justify-center gap-1">
                   <Clock className="w-3 h-3" />
                   {mesa.tempo}
                 </div>
               )}
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {isModalOpen && selectedTable && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#1a1625] border border-purple-700/50 rounded-3xl w-full max-w-md p-6 relative shadow-2xl">
            <button 
              onClick={handleCloseModal}
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
            >
              <X className="w-6 h-6" />
            </button>

            <h2 className="text-2xl font-bold text-white mb-6">Mesa {selectedTable.numero}</h2>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-400 text-xs mb-1">Número da Mesa</label>
                  <input 
                    type="number" 
                    value={selectedTable.numero} 
                    disabled
                    className="w-full bg-purple-900/30 border border-purple-700/50 rounded-xl px-4 py-3 text-gray-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 text-xs mb-1">Capacidade</label>
                  <input 
                    type="number" 
                    value={editCapacity}
                    onChange={(e) => setEditCapacity(Number(e.target.value))}
                    className="w-full bg-purple-900/30 border border-purple-700/50 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-400 text-xs mb-2">Status</label>
                <div className="space-y-2">
                  {statusOptions.map((status) => (
                    <button
                      key={status}
                      onClick={() => setEditStatus(status)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border transition-all ${
                        editStatus === status 
                          ? `${getStatusColor(status)} border-transparent text-white font-bold` 
                          : 'bg-purple-900/30 border-purple-700/50 text-gray-300 hover:bg-purple-800/50'
                      }`}
                    >
                      {getSmallStatusIcon(status)}
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-gray-400 text-xs mb-1">Observações</label>
                <textarea 
                  value={editObs}
                  onChange={(e) => setEditObs(e.target.value)}
                  placeholder="Observações sobre a mesa..."
                  className="w-full bg-purple-900/30 border border-purple-700/50 rounded-xl px-4 py-3 text-white h-24 resize-none focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="flex gap-3 mt-6">
                <button 
                  onClick={handleUpdateTable}
                  className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 rounded-xl transition-colors"
                >
                  ATUALIZAR MESA
                </button>
                <button 
                  onClick={handleCloseModal}
                  className="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 rounded-xl transition-colors"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* New Table Modal */}
      {isNewTableModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#1a1625] border border-purple-700/50 rounded-3xl w-full max-w-md p-6 relative shadow-2xl">
            <button 
              onClick={() => setIsNewTableModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
            >
              <X className="w-6 h-6" />
            </button>

            <h2 className="text-2xl font-bold text-white mb-6">Nova Mesa</h2>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-400 text-xs mb-1">Número da Mesa</label>
                  <input 
                    type="number" 
                    value={newTableNum} 
                    onChange={(e) => setNewTableNum(e.target.value)}
                    className="w-full bg-purple-900/30 border border-purple-700/50 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500"
                    placeholder="Ex: 10"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 text-xs mb-1">Capacidade</label>
                  <input 
                    type="number" 
                    value={newTableCap}
                    onChange={(e) => setNewTableCap(e.target.value)}
                    className="w-full bg-purple-900/30 border border-purple-700/50 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500"
                    placeholder="Ex: 4"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-400 text-xs mb-1">Localização</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input 
                    type="text" 
                    value={newTableLoc}
                    onChange={(e) => setNewTableLoc(e.target.value)}
                    placeholder="Ex: Varanda, Salão Principal"
                    className="w-full bg-purple-900/30 border border-purple-700/50 rounded-xl pl-10 pr-4 py-3 text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-400 text-xs mb-1">Observações</label>
                <textarea 
                  value={newTableObs}
                  onChange={(e) => setNewTableObs(e.target.value)}
                  placeholder="Observações sobre a mesa..."
                  className="w-full bg-purple-900/30 border border-purple-700/50 rounded-xl px-4 py-3 text-white h-24 resize-none focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="flex gap-3 mt-6">
                <button 
                  onClick={handleCreateTable}
                  className="flex-1 bg-green-500 hover:bg-green-600 text-white font-bold py-3 rounded-xl transition-colors"
                >
                  CRIAR MESA
                </button>
                <button 
                  onClick={() => setIsNewTableModalOpen(false)}
                  className="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 rounded-xl transition-colors"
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
