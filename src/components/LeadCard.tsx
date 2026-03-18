import React, { useState } from 'react';
import { Check, Phone, DollarSign, Clock, User } from 'lucide-react';
import { Lead, UpdateLeadPayload } from '../types';

interface LeadCardProps {
  lead: Lead;
  onSave: (payload: UpdateLeadPayload) => Promise<void>;
}

export const LeadCard: React.FC<LeadCardProps> = ({ lead, onSave }) => {
  const [telefono, setTelefono] = useState('');
  const [monto, setMonto] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const handleSave = async () => {
    if (!telefono.trim()) {
      alert('El teléfono de cierre es obligatorio para registrar la venta.');
      return;
    }

    setIsSaving(true);
    try {
      await onSave({
        clientId: lead.clientId,
        telefonoCierre: telefono,
        montoOpcional: monto,
      });
      setIsSaved(true);
    } catch (error) {
      alert('Hubo un error al guardar. Intenta de nuevo.');
    } finally {
      setIsSaving(false);
    }
  };

  // Formatear hora
  const hora = new Date(lead.fechaLead).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  if (isSaved) {
    return (
      <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 mb-4 flex items-center justify-between transition-all duration-500 opacity-70">
        <div>
          <h3 className="font-bold text-emerald-800">{lead.clientId}</h3>
          <p className="text-sm text-emerald-600">Cierre registrado correctamente</p>
        </div>
        <div className="bg-emerald-100 p-2 rounded-full text-emerald-600">
          <Check size={24} />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-4 transition-all hover:shadow-md">
      {/* Header de la tarjeta */}
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center gap-2">
          <div className="bg-blue-50 text-blue-600 p-1.5 rounded-lg">
            <User size={20} />
          </div>
          <h2 className="text-2xl font-black text-gray-900 tracking-tight">{lead.clientId}</h2>
        </div>
        <div className="flex items-center text-gray-400 text-sm font-medium bg-gray-50 px-2 py-1 rounded-md">
          <Clock size={14} className="mr-1" />
          {hora}
        </div>
      </div>

      {/* Resumen */}
      <div className="mb-5">
        <p className="text-gray-600 text-sm leading-relaxed bg-gray-50 p-3 rounded-xl border border-gray-100">
          {lead.resumen}
        </p>
      </div>

      {/* Formulario de cierre */}
      <div className="space-y-3 bg-gray-50/50 p-4 rounded-xl border border-gray-100">
        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 ml-1">
            Teléfono de cierre *
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <Phone size={16} />
            </div>
            <input
              type="tel"
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              placeholder="Ej: +54 9 11 1234-5678"
              className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              disabled={isSaving}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 ml-1">
            Monto (Opcional)
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <DollarSign size={16} />
            </div>
            <input
              type="number"
              value={monto}
              onChange={(e) => setMonto(e.target.value)}
              placeholder="Ej: 15000"
              className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              disabled={isSaving}
            />
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={isSaving || !telefono.trim()}
          className={`w-full mt-2 py-3.5 rounded-xl font-bold text-white flex items-center justify-center gap-2 transition-all ${
            isSaving || !telefono.trim()
              ? 'bg-gray-300 cursor-not-allowed'
              : 'bg-blue-600 hover:bg-blue-700 active:scale-[0.98] shadow-sm hover:shadow'
          }`}
        >
          {isSaving ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Guardando...
            </>
          ) : (
            <>
              <Check size={20} />
              Registrar Cierre
            </>
          )}
        </button>
      </div>
    </div>
  );
}
