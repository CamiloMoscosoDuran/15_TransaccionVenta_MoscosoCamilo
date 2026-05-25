export interface Formula {
  formulaId: number;
  name: string;
  description?: string | null;
  standardBatch: number;
  unit?: string | null;
  productionTime: number;
  gallonType?: string | null;
  gallonQuantity?: number;
  estado: boolean;
  createdAt?: string | Date;
  updatedAt?: string | Date;
  deletedAt?: string | Date | null;
  restoredAt?: string | Date | null;
}
