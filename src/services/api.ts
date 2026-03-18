/// <reference types="vite/client" />

import { Lead, UpdateLeadPayload } from '../types';

// En desarrollo, si no hay URL, usamos datos de prueba
const DEFAULT_URL = 'https://script.google.com/macros/s/AKfycbwBBS115vlN0WVa0Cb4JVxpin4yY24EobF41WeH8Z-V50ErOFx-kTmu-3X2tYyMlHvIxQ/exec';

const APPS_SCRIPT_URL = import.meta.env.VITE_APPS_SCRIPT_URL && import.meta.env.VITE_APPS_SCRIPT_URL !== 'YOUR_APPS_SCRIPT_WEB_APP_URL' 
  ? import.meta.env.VITE_APPS_SCRIPT_URL 
  : DEFAULT_URL;

const MOCK_MODE = false; // Desactivado porque ya tenemos la URL real

// Datos falsos para poder ver la UI mientras no se conecta el Apps Script
const MOCK_LEADS: Lead[] = [
  {
    clientId: 'CLI-8492',
    fechaLead: new Date().toISOString(),
    resumen: 'Consulta por promo zapatillas deportivas talle 42.',
    estado: 'Nuevo',
  },
  {
    clientId: 'CLI-1034',
    fechaLead: new Date(Date.now() - 3600000).toISOString(),
    resumen: 'Pregunta precios por mayor de remeras básicas.',
    estado: 'En progreso',
  },
  {
    clientId: 'CLI-5521',
    fechaLead: new Date(Date.now() - 7200000).toISOString(),
    resumen: 'Duda sobre envíos al interior, código postal 5000.',
    estado: 'Nuevo',
  }
];

export const fetchTodayLeads = async (): Promise<Lead[]> => {
  if (MOCK_MODE) {
    console.log('Usando datos de prueba (MOCK_MODE). Configura VITE_APPS_SCRIPT_URL para usar datos reales.');
    return new Promise((resolve) => setTimeout(() => resolve([...MOCK_LEADS]), 800));
  }

  try {
    const response = await fetch(`${APPS_SCRIPT_URL}?action=list_today`, {
      method: 'GET',
    });
    
    if (!response.ok) {
      throw new Error('Error al obtener los leads');
    }
    
    const data = await response.json();
    
    // Si el script devuelve un error explícito (ej: falta el ID de la hoja)
    if (data.ok === false || data.error) {
      throw new Error(data.error || 'Error desconocido desde Apps Script');
    }

    // Mapeamos los datos por si vienen en snake_case o con los nombres de las columnas
    const rawLeads = data.items || data.leads || (Array.isArray(data) ? data : []);
    
    if (!Array.isArray(rawLeads)) {
      console.error('Respuesta inesperada:', data);
      throw new Error('La respuesta del servidor no tiene el formato correcto (se esperaba una lista).');
    }

    return rawLeads.map((lead: any) => ({
      clientId: lead.client_id || lead.clientId || lead['Client ID'] || '',
      fechaLead: lead.fecha_lead || lead.fechaLead || lead['Fecha lead'] || new Date().toISOString(),
      resumen: lead.resumen || lead.Resumen || '',
      estado: lead.estado || lead.Estado || '',
      telefonoCierre: lead.telefono_cierre || lead.telefonoCierre || lead['Teléfono cierre'] || '',
      montoOpcional: lead.monto_opcional || lead.montoOpcional || lead['Monto opcional'] || '',
    }));
  } catch (error: any) {
    console.error('Error fetching leads:', error);
    if (error.message === 'Failed to fetch') {
      throw new Error(`Error de conexión (CORS o 403). Asegúrate de que el Apps Script esté publicado con acceso para "Cualquier persona" (Anyone).\n\nURL actual: ${APPS_SCRIPT_URL}`);
    }
    throw error;
  }
};

export const updateLeadClose = async (payload: UpdateLeadPayload): Promise<boolean> => {
  if (MOCK_MODE) {
    console.log('Simulando guardado (MOCK_MODE):', payload);
    return new Promise((resolve) => setTimeout(() => resolve(true), 1000));
  }

  try {
    // Usamos POST con no-cors o form-urlencoded dependiendo de cómo esté configurado el Apps Script.
    // Para Web Apps de Apps Script, a menudo es más fácil enviar POST como form data o usar text/plain
    // para evitar preflight requests de CORS si no están bien manejados en el script.
    
    const response = await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8', // Evita preflight CORS en Apps Script a veces
      },
      body: JSON.stringify({
        action: 'update_close',
        client_id: payload.clientId,
        telefono_cierre: payload.telefonoCierre,
        monto_opcional: payload.montoOpcional || ""
      }),
    });

    // Apps Script a veces devuelve redirecciones o HTML si hay error, 
    // pero asumimos que devuelve JSON con { success: true }
    const result = await response.json();
    return result.success === true;
  } catch (error) {
    console.error('Error updating lead:', error);
    throw error;
  }
};
