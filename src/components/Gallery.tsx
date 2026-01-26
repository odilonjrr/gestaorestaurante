import React from 'react'
import {ExternalLink} from 'lucide-react'

export function Gallery() {
  const projects = [
    {
      title: 'Painel de E-commerce',
      category: 'Negócios',
      image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80',
      gradient: 'from-blue-600 to-purple-600'
    },
    {
      title: 'Aplicação de Chat com IA',
      category: 'IA e ML',
      image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&q=80',
      gradient: 'from-purple-600 to-pink-600'
    },
    {
      title: 'Site de Portfólio',
      category: 'Criativo',
      image: 'https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?w=800&q=80',
      gradient: 'from-orange-600 to-red-600'
    },
    {
      title: 'Gerenciador de Tarefas',
      category: 'Produtividade',
      image: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&q=80',
      gradient: 'from-green-600 to-teal-600'
    },
    {
      title: 'App de Mídia Social',
      category: 'Social',
      image: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=800&q=80',
      gradient: 'from-pink-600 to-rose-600'
    },
    {
      title: 'Plataforma de Analytics',
      category: 'Dados',
      image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80',
      gradient: 'from-indigo-600 to-blue-600'
    }
  ]

  return (
    <section className="py-24 px-6 relative">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-5xl md:text-6xl font-bold text-white mb-6">
            Projetos
            <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              {' '}Inspiradores
            </span>
          </h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Veja o que a comunidade está construindo com Lumi
          </p>
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project, index) => (
            <div
              key={index}
              className="group relative bg-white/5 backdrop-blur-lg rounded-2xl overflow-hidden border border-white/10 hover:border-purple-500/50 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/20"
            >
              {/* Image */}
              <div className="relative h-64 overflow-hidden">
                <img
                  src={project.image}
                  alt={project.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className={`absolute inset-0 bg-gradient-to-t ${project.gradient} opacity-60 group-hover:opacity-40 transition-opacity duration-300`} />
                
                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                  <button className="px-6 py-3 bg-white text-slate-900 font-semibold rounded-full flex items-center gap-2 hover:bg-purple-400 hover:text-white transition-all">
                    Ver Projeto
                    <ExternalLink className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                <div className="text-sm text-purple-400 font-semibold mb-2">
                  {project.category}
                </div>
                <h3 className="text-xl font-bold text-white group-hover:text-purple-400 transition-colors">
                  {project.title}
                </h3>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
