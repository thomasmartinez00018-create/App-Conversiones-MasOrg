import React, { useEffect, useState } from 'react';
import { RefreshCw, MessageCircle, Check } from 'lucide-react';
import { Lead, UpdateLeadPayload } from './types';
import { fetchTodayLeads, updateLeadClose } from './services/api';
import { LeadCard } from './components/LeadCard';

export default function App() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadLeads = async (showRefreshIndicator = false) => {
    if (showRefreshIndicator) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    setError(null);

    try {
      const data = await fetchTodayLeads();
      // Filtrar leads que ya están ganados por si acaso
      setLeads(data.filter(l => l.estado !== 'Ganado'));
    } catch (err: any) {
      setError(err.message || 'No se pudieron cargar los leads. Verifica tu conexión o la URL de Apps Script.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadLeads();
  }, []);

  const handleSaveLead = async (payload: UpdateLeadPayload) => {
    await updateLeadClose(payload);
    // No eliminamos el lead inmediatamente del estado para que la tarjeta
    // pueda mostrar su estado de "Guardado" (animación/feedback).
    // Si quisieramos recargar la lista completa:
    // setTimeout(() => loadLeads(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans selection:bg-blue-100">
      {/* Header Fijo */}
      <header className="sticky top-0 z-10 bg-white border-b border-gray-200 shadow-sm px-4 py-4 flex justify-between items-center">
        <div>
          <h1 className="text-xl font-black tracking-tight flex items-center gap-2">
            <MessageCircle className="text-green-500" size={24} />
            Mi Negocio
          </h1>
          <p className="text-sm text-gray-500 font-medium mt-0.5">Leads de hoy</p>
        </div>
        <button 
          onClick={() => loadLeads(true)}
          disabled={isLoading || isRefreshing}
          className="p-2.5 bg-gray-50 text-gray-600 rounded-full hover:bg-gray-100 active:bg-gray-200 transition-colors disabled:opacity-50"
          aria-label="Actualizar leads"
        >
          <RefreshCw size={20} className={isRefreshing ? 'animate-spin text-blue-600' : ''} />
        </button>
      </header>

      {/* Contenido Principal */}
      <main className="p-4 max-w-md mx-auto pb-24">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <div className="w-10 h-10 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin mb-4" />
            <p className="font-medium">Cargando leads...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-100 text-red-700 p-5 rounded-2xl text-center">
            <p className="font-bold mb-2">Ups, algo salió mal</p>
            <p className="text-sm mb-4 whitespace-pre-wrap">{error}</p>
            <button 
              onClick={() => loadLeads()}
              className="px-4 py-2 bg-red-100 hover:bg-red-200 rounded-xl font-medium transition-colors"
            >
              Reintentar
            </button>
          </div>
        ) : leads.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="bg-gray-100 p-4 rounded-full mb-4">
              <Check size={32} className="text-gray-400" />
            </div>
            <h2 className="text-xl font-bold text-gray-700 mb-1">¡Todo al día!</h2>
            <p className="text-gray-500">No hay leads pendientes por cerrar hoy.</p>
          </div>
        ) : (
          <div className="space-y-1">
            <div className="flex justify-between items-center mb-4 px-1">
              <span className="text-sm font-bold text-gray-500 uppercase tracking-wider">
                Pendientes ({leads.length})
              </span>
            </div>
            {leads.map((lead) => (
              <LeadCard 
                key={lead.clientId} 
                lead={lead} 
                onSave={handleSaveLead} 
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
