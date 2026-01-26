import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { Layout } from './components/Layout'
import { Dashboard } from './pages/Dashboard'
import { Mesas } from './pages/Mesas'
import { Pedidos } from './pages/Pedidos'
import { PedidosOnline } from './pages/PedidosOnline'
import { Whatsapp } from './pages/Whatsapp'
import { Cardapio } from './pages/Cardapio'
import { QRCodes } from './pages/QRCodes'
import { Estoque } from './pages/Estoque'
import { Funcionarios } from './pages/Funcionarios'
import { Vendas } from './pages/Vendas'
import { Configuracoes } from './pages/Configuracoes'

function App() {
  return (
    <Router>
      <Toaster position="top-right" toastOptions={{
        style: {
          background: '#333',
          color: '#fff',
        },
      }} />
      <Routes>
        <Route path="/*" element={
          <Layout>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/mesas" element={<Mesas />} />
              <Route path="/pedidos" element={<Pedidos />} />
              <Route path="/pedidos-online" element={<PedidosOnline />} />
              <Route path="/whatsapp" element={<Whatsapp />} />
              <Route path="/cardapio" element={<Cardapio />} />
              <Route path="/qr-codes" element={<QRCodes />} />
              <Route path="/estoque" element={<Estoque />} />
              <Route path="/funcionarios" element={<Funcionarios />} />
              <Route path="/vendas" element={<Vendas />} />
              <Route path="/configuracoes" element={<Configuracoes />} />
            </Routes>
          </Layout>
        } />
      </Routes>
    </Router>
  )
}

export default App
