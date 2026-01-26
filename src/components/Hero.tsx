import React from 'react'
import {Sparkles, Zap} from 'lucide-react'

export function Hero() {
  return (
    <section className="min-h-screen flex items-center justify-center px-6 py-20 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1920&q=80')] bg-cover bg-center opacity-10" />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-purple-900/30 to-slate-900" />
      
      <div className="max-w-6xl mx-auto text-center relative z-10">
        {/* Logo Animation */}
        <div className="mb-8 inline-block animate-bounce">
          <div className="bg-gradient-to-br from-purple-500 to-pink-500 p-6 rounded-3xl shadow-2xl shadow-purple-500/50">
            <Sparkles className="w-16 h-16 text-white" />
          </div>
        </div>

        {/* Heading */}
        <h1 className="text-6xl md:text-8xl font-bold text-white mb-6 leading-tight">
          Construa o
          <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent animate-pulse">
            {' '}Futuro{' '}
          </span>
          com Lumi
        </h1>

        {/* Subtitle */}
        <p className="text-xl md:text-2xl text-gray-300 mb-12 max-w-3xl mx-auto leading-relaxed">
          Plataforma revolucionária para criar aplicações incríveis com IA, 
          design moderno e deploy instantâneo
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
          <button className="group px-10 py-5 bg-gradient-to-r from-purple-600 to-pink-600 text-white text-lg font-semibold rounded-full shadow-2xl shadow-purple-500/50 hover:shadow-purple-500/70 hover:scale-105 transition-all duration-300 flex items-center gap-3">
            Começar Agora
            <Zap className="w-5 h-5 group-hover:rotate-12 transition-transform" />
          </button>
          <button className="px-10 py-5 bg-white/10 backdrop-blur-lg text-white text-lg font-semibold rounded-full border-2 border-white/20 hover:bg-white/20 hover:scale-105 transition-all duration-300">
            Ver Exemplos
          </button>
        </div>

        {/* Stats */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          {[
            { value: '10K+', label: 'Projetos Criados' },
            { value: '50+', label: 'Modelos' },
            { value: '99.9%', label: 'Disponibilidade' }
          ].map((stat, index) => (
            <div key={index} className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
              <div className="text-4xl font-bold text-purple-400 mb-2">{stat.value}</div>
              <div className="text-gray-400">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
