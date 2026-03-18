export interface Lead {
  clientId: string;
  fechaLead: string;
  resumen: string;
  estado: string;
  telefonoCierre?: string;
  montoOpcional?: string;
  ultimaActualizacion?: string;
  origenActualizacion?: string;
}

export interface UpdateLeadPayload {
  clientId: string;
  telefonoCierre: string;
  montoOpcional: string;
}
