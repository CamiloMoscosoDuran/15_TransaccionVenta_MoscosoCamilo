// Interfaz para Detalle de Mixture
export interface MixtureDetail {
  mixtureDetailId?: number;
  lineNumber: number;
  supplyId: number;
  description: string;
  quantity: number;
  unitPrice: number;
  subtotal?: number;
}

// Interfaz para Mixture Request (enviar al backend)
export interface MixtureRequest {
  formulaId: number;
  defaultQuantity: number;
  percentageQuantity: number;
  productionTime?: number;
  status?: string;
  totalCost?: number;
  details: MixtureDetail[];
}

// Interfaz para Mixture Response (recibir del backend)
export interface MixtureResponse {
  mixtureId: number;
  formulaId: number;
  formulaName: string;
  defaultQuantity: number;
  percentageQuantity: number;
  productionTime: number;
  status: string;
  registrationDate: string | Date;
  totalCost: number;
  details: MixtureDetail[];
}

// Interfaz para usar en el formulario (estado interno)
export interface MixtureFormData {
  formulaId: number;
  defaultQuantity: number;
  percentageQuantity: number;
  productionTime?: number;
  status: string;
  details: MixtureDetailForm[];
}

export interface MixtureDetailForm {
  lineNumber: number;
  supplyId: number;
  description: string;
  quantity: number;
  unitPrice: number;
}
