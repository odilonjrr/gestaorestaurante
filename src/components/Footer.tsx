import React from 'react'

export function Footer() {
  return (
    <footer className="bg-slate-900/50 backdrop-blur-sm border-t border-purple-500/20 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div>
            <h3 className="text-white font-bold text-lg mb-4">Comunidade Lumi</h3>
            <p className="text-purple-200 text-sm">
              Criando experiências incríveis com tecnologia moderna
            </p>
          </div>
          
          <div>
            <h4 className="text-white font-semibold mb-4">Produto</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-purple-200 hover:text-white transition-colors">Recursos</a></li>
              <li><a href="#" className="text-purple-200 hover:text-white transition-colors">Preços</a></li>
              <li><a href="#" className="text-purple-200 hover:text-white transition-colors">Documentação</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-white font-semibold mb-4">Empresa</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-purple-200 hover:text-white transition-colors">Sobre</a></li>
              <li><a href="#" className="text-purple-200 hover:text-white transition-colors">Blog</a></li>
              <li><a href="#" className="text-purple-200 hover:text-white transition-colors">Carreiras</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-white font-semibold mb-4">Social</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-purple-200 hover:text-white transition-colors">Twitter</a></li>
              <li><a href="#" className="text-purple-200 hover:text-white transition-colors">GitHub</a></li>
              <li><a href="#" className="text-purple-200 hover:text-white transition-colors">Discord</a></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-purple-500/20 pt-8 text-center">
          <p className="text-purple-200 text-sm">
            © 2024 Comunidade Lumi. Todos os direitos reservados.
          </p>
        </div>
      </div>
    </footer>
  )
}
