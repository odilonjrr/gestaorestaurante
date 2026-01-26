import {QrCode, Download, Eye} from 'lucide-react'

export function QRCodes() {
  const mesas = Array.from({ length: 12 }, (_, i) => i + 1)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">QR Codes</h1>
        <button className="px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-purple-500/50 transition-all flex items-center gap-2">
          <Download className="w-5 h-5" />
          Baixar Todos
        </button>
      </div>

      <div className="bg-gradient-to-r from-orange-500/20 to-red-500/20 border border-orange-500/30 rounded-2xl p-6">
        <h2 className="text-white text-xl font-bold mb-2">Cardápio Digital</h2>
        <p className="text-orange-200 mb-4">QR Codes para acesso rápido ao cardápio por mesa</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {mesas.map((mesa) => (
          <div
            key={mesa}
            className="bg-purple-900/30 backdrop-blur-sm border border-purple-500/30 rounded-2xl p-6 hover:shadow-xl hover:shadow-purple-500/20 transition-all"
          >
            <div className="bg-white rounded-xl p-6 mb-4 flex items-center justify-center aspect-square">
              <QrCode className="w-full h-full text-purple-900" />
            </div>
            
            <h3 className="text-white text-lg font-bold mb-3 text-center">Mesa {mesa}</h3>
            
            <div className="flex gap-2">
              <button className="flex-1 px-3 py-2 bg-purple-600 text-white text-sm rounded-lg hover:bg-purple-700 transition-colors flex items-center justify-center gap-1">
                <Eye className="w-4 h-4" />
                Ver
              </button>
              <button className="flex-1 px-3 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-1">
                <Download className="w-4 h-4" />
                Baixar
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
