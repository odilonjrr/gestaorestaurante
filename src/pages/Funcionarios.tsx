import React, { useState, useEffect } from 'react';
import { Users, UserCheck, Clock, Award, Plus, X, Edit, UserMinus, AlertTriangle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { API_URL } from '../config';

interface Funcionario {
  id: string;
  nome: string;
  cargo: string;
  status: 'ativo' | 'folga' | 'ferias' | 'falta';
  turno: string;
  rating: number;
}

export function Funcionarios() {
  const [funcionarios, setFuncionarios] = useState<Funcionario[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form States
  const [newNome, setNewNome] = useState('');
  const [newCargo, setNewCargo] = useState('');
  const [newTurno, setNewTurno] = useState('Manhã');
  const [newStatus, setNewStatus] = useState<'ativo' | 'folga' | 'ferias' | 'falta'>('ativo');
  const [newRating, setNewRating] = useState('5.0');

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const res = await fetch(`${API_URL}/employees`, { headers: { 'Cache-Control': 'no-cache' } });
      const data = await res.json();
      setFuncionarios(data);
    } catch (error) {
      console.error('Erro ao buscar funcionários:', error);
      toast.error('Erro ao carregar funcionários');
    }
  };

  const handleOpenNewModal = () => {
    setEditingId(null);
    setNewNome('');
    setNewCargo('');
    setNewTurno('Manhã');
    setNewStatus('ativo');
    setNewRating('5.0');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (func: Funcionario) => {
    setEditingId(func.id);
    setNewNome(func.nome);
    setNewCargo(func.cargo);
    setNewTurno(func.turno);
    setNewStatus(func.status);
    setNewRating(func.rating.toString());
    setIsModalOpen(true);
  };

  const handleSaveEmployee = async () => {
    if (!newNome || !newCargo) {
      toast.error('Preencha nome e cargo!');
      return;
    }

    const employeeData = {
      nome: newNome,
      cargo: newCargo,
      status: newStatus,
      turno: newTurno,
      rating: parseFloat(newRating)
    };

    try {
      let res;
      if (editingId) {
        // Edit
        res = await fetch(`${API_URL}/employees/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(employeeData)
        });
      } else {
        // Create
        res = await fetch(`${API_URL}/employees`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(employeeData)
        });
      }

      if (res.ok) {
        const saved = await res.json();
        if (editingId) {
            setFuncionarios(funcionarios.map(f => f.id === editingId ? saved : f));
            toast.success('Funcionário atualizado!');
        } else {
            setFuncionarios([...funcionarios, saved]);
            toast.success('Funcionário cadastrado!');
        }
        handleCloseModal();
      } else {
        toast.error('Erro ao salvar funcionário');
      }
    } catch (error) {
      console.error(error);
      toast.error('Erro de conexão');
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setNewNome('');
    setNewCargo('');
    setNewTurno('Manhã');
    setNewStatus('ativo');
    setNewRating('5.0');
  };

  const counts = {
    total: funcionarios.length,
    ativos: funcionarios.filter(f => f.status === 'ativo').length,
    emTurno: funcionarios.filter(f => f.turno === 'Manhã').length, // Simplificação
    mediaRating: funcionarios.length > 0 
      ? (funcionarios.reduce((acc, f) => acc + f.rating, 0) / funcionarios.length).toFixed(1) 
      : '0.0'
  };

  const getStatusColor = (status: string) => {
    switch(status) {
        case 'ativo': return 'bg-green-500/20 text-green-400 border-green-500/30';
        case 'folga': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
        case 'ferias': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
        case 'falta': return 'bg-red-500/20 text-red-400 border-red-500/30';
        default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getStatusLabel = (status: string) => {
    switch(status) {
        case 'ativo': return 'Ativo';
        case 'folga': return 'Folga';
        case 'ferias': return 'Férias';
        case 'falta': return 'Falta';
        default: return status;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">Funcionários</h1>
        <button 
          onClick={handleOpenNewModal}
          className="px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-purple-500/50 transition-all flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Novo Funcionário
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Total', count: counts.total, icon: Users, color: 'purple' },
          { label: 'Ativos', count: counts.ativos, icon: UserCheck, color: 'green' },
          { label: 'Turno Manhã', count: counts.emTurno, icon: Clock, color: 'blue' },
          { label: 'Avaliação Média', count: counts.mediaRating, icon: Award, color: 'yellow' },
        ].map((stat, index) => {
          const Icon = stat.icon;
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
          );
        })}
      </div>

      {/* Funcionarios List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {funcionarios.length === 0 ? (
          <div className="col-span-2 text-center py-10 text-gray-500">
            <Users className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>Nenhum funcionário cadastrado</p>
          </div>
        ) : (
          funcionarios.map((func, index) => (
            <div
              key={func.id || index}
              className="bg-purple-900/30 backdrop-blur-sm border border-purple-500/30 rounded-2xl p-6 hover:shadow-xl hover:shadow-purple-500/20 transition-all relative group"
            >
              <button 
                onClick={() => handleOpenEditModal(func)}
                className="absolute top-4 right-4 p-2 bg-purple-500/20 rounded-lg text-purple-300 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-purple-500 hover:text-white"
                title="Editar"
              >
                <Edit className="w-4 h-4" />
              </button>

              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-4">
                  <div className="bg-gradient-to-br from-purple-500 to-pink-500 p-4 rounded-xl">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-white text-xl font-bold">{func.nome}</h3>
                    <p className="text-purple-300 text-sm">{func.cargo}</p>
                  </div>
                </div>
                
                <span className={`px-3 py-1 border ${getStatusColor(func.status)} text-xs font-semibold rounded-full`}>
                  {getStatusLabel(func.status)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-purple-400 text-xs mb-1">Turno</p>
                  <p className="text-white font-semibold">{func.turno}</p>
                </div>
                <div>
                  <p className="text-purple-400 text-xs mb-1">Avaliação</p>
                  <div className="flex items-center gap-1">
                    <Award className="w-4 h-4 text-yellow-400" />
                    <span className="text-white font-semibold">{func.rating}</span>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal */}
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
              {editingId ? 'Editar Funcionário' : 'Novo Funcionário'} <Users className="w-6 h-6 text-purple-400" />
            </h2>

            <div className="space-y-4">
              <div>
                <label className="text-gray-400 text-xs mb-1 block">Nome Completo</label>
                <input
                  type="text"
                  value={newNome}
                  onChange={(e) => setNewNome(e.target.value)}
                  className="w-full bg-purple-900/30 border border-purple-700/50 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500"
                  placeholder="Ex: João Silva"
                />
              </div>

              <div>
                <label className="text-gray-400 text-xs mb-1 block">Cargo</label>
                <input
                  type="text"
                  value={newCargo}
                  onChange={(e) => setNewCargo(e.target.value)}
                  className="w-full bg-purple-900/30 border border-purple-700/50 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500"
                  placeholder="Ex: Garçom"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="text-gray-400 text-xs mb-1 block">Turno</label>
                    <select
                    value={newTurno}
                    onChange={(e) => setNewTurno(e.target.value)}
                    className="w-full bg-purple-900/30 border border-purple-700/50 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500"
                    >
                    <option value="Manhã">Manhã</option>
                    <option value="Tarde">Tarde</option>
                    <option value="Noite">Noite</option>
                    </select>
                </div>
                <div>
                    <label className="text-gray-400 text-xs mb-1 block">Status</label>
                    <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as any)}
                    className="w-full bg-purple-900/30 border border-purple-700/50 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500"
                    >
                    <option value="ativo">Ativo</option>
                    <option value="folga">Folga</option>
                    <option value="falta">Falta</option>
                    <option value="ferias">Férias</option>
                    </select>
                </div>
              </div>
              
              <div>
                <label className="text-gray-400 text-xs mb-1 block">Avaliação (0.0 - 5.0)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="5"
                  value={newRating}
                  onChange={(e) => setNewRating(e.target.value)}
                  className="w-full bg-purple-900/30 border border-purple-700/50 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500"
                  placeholder="Ex: 5.0"
                />
              </div>

              <button
                onClick={handleSaveEmployee}
                className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold py-3 rounded-xl transition-all mt-4"
              >
                {editingId ? 'Salvar Alterações' : 'Cadastrar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}