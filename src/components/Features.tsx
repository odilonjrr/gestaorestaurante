import React from 'react'
import {Code, Palette, Rocket, Shield, Zap, Globe} from 'lucide-react'

export function Features() {
  const features = [
    {
      icon: Code,
      title: 'Desenvolvimento Ágil',
      description: 'Crie aplicações completas em minutos com nosso editor inteligente e templates prontos',
      color: 'from-blue-500 to-cyan-500'
    },
    {
      icon: Palette,
      title: 'Design Profissional',
      description: 'Interfaces modernas e responsivas com Tailwind CSS e componentes personalizáveis',
      color: 'from-purple-500 to-pink-500'
    },
    {
      icon: Rocket,
      title: 'Deploy Instantâneo',
      description: 'Publique seu projeto com um clique e compartilhe com o mundo em segundos',
      color: 'from-orange-500 to-red-500'
    },
    {
      icon: Shield,
      title: 'Segurança Garantida',
      description: 'Autenticação, banco de dados e APIs seguras já integradas na plataforma',
      color: 'from-green-500 to-emerald-500'
    },
    {
      icon: Zap,
      title: 'Performance Otimizada',
      description: 'Aplicações rápidas e eficientes com Vite, React e as melhores práticas',
      color: 'from-yellow-500 to-orange-500'
    },
    {
      icon: Globe,
      title: 'Comunidade Global',
      description: 'Explore projetos inspiradores e aprenda com milhares de desenvolvedores',
      color: 'from-indigo-500 to-purple-500'
    }
  ]

  return (
    <section className="py-24 px-6 relative">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-5xl md:text-6xl font-bold text-white mb-6">
            Recursos
            <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              {' '}Poderosos
            </span>
          </h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Tudo que você precisa para construir aplicações modernas e escaláveis
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="group bg-white/5 backdrop-blur-lg rounded-2xl p-8 border border-white/10 hover:bg-white/10 hover:border-purple-500/50 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/20"
            >
              {/* Icon */}
              <div className={`inline-flex p-4 rounded-xl bg-gradient-to-br ${feature.color} mb-6 group-hover:scale-110 transition-transform duration-300`}>
                <feature.icon className="w-8 h-8 text-white" />
              </div>

              {/* Content */}
              <h3 className="text-2xl font-bold text-white mb-4 group-hover:text-purple-400 transition-colors">
                {feature.title}
              </h3>
              <p className="text-gray-400 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
