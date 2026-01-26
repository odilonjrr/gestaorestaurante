import React, { Component, ErrorInfo, ReactNode } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean, error: Error | null }> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("ErrorBoundary caught error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 bg-red-100 border border-red-500 text-red-700">
          <h2 className="font-bold">Algo deu errado no gráfico:</h2>
          <pre className="mt-2 text-sm">{this.state.error?.toString()}</pre>
          <pre className="mt-2 text-xs">{this.state.error?.stack}</pre>
        </div>
      );
    }
    return this.props.children;
  }
}

const data = [
  { name: 'Page A', uv: 4000, pv: 2400, amt: 2400 },
];

export const DebugChart = () => {
  return (
    <div className="p-10 bg-white text-black h-screen" style={{ border: '5px solid purple', zIndex: 9999 }}>
      <h1 className="text-4xl font-bold text-purple-600">TESTE COM ERROR BOUNDARY</h1>
      <p className="text-xl mb-4">Se houver erro, ele deve aparecer abaixo (não tela branca).</p>
      
      <ErrorBoundary>
        <div style={{ width: 300, height: 200, border: '1px solid black' }}>
           <BarChart width={300} height={200} data={data}>
             <Bar dataKey="uv" fill="#8884d8" />
           </BarChart>
        </div>
      </ErrorBoundary>
    </div>
  );
};
