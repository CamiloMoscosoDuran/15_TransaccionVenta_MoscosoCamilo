import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { MixtureService } from '../../services/mixture.service';
import { FormulaService } from '../../services/formula.service';
import { InsumoService } from '../../services/insumo.service';
import { Formula } from '../../../../core/models/formula.model';
import { Insumo } from '../../../../core/models/product.model';
import { MixtureRequest, MixtureDetail } from '../../../../core/models/mixture.model';
import { NotificationService } from '../../../../core/services/notification.service';

@Component({
  selector: 'app-mixture-form',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, HttpClientModule],
  templateUrl: './mixture-form.html',
  styleUrl: './mixture-form.css'
})
export class MixtureFormComponent implements OnInit {
  mixtureForm!: FormGroup;
  formulas: Formula[] = [];
  insumos: Insumo[] = [];
  loading = false;
  submitted = false;
  successMessage = '';
  errorMessage = '';
  
  // Para la tabla dinámica de detalles
  detailsRows: any[] = [];
  nextLineNumber = 1;

  constructor(
    private fb: FormBuilder,
    private mixtureService: MixtureService,
    private formulaService: FormulaService,
    private insumoService: InsumoService,
    private notificationService: NotificationService
  ) {
    this.initializeForm();
  }

  ngOnInit(): void {
    this.loadFormulas();
    this.loadInsumos();
  }

  private initializeForm(): void {
    this.mixtureForm = this.fb.group({
      formulaId: ['', [Validators.required]],
      defaultQuantity: ['', [Validators.required, Validators.min(0.01)]],
      percentageQuantity: ['', [Validators.required, Validators.min(0)]],
      productionTime: [''],
      status: ['A'] // A = Activo por defecto
    });
  }

  /**
   * Cargar todas las fórmulas disponibles
   */
  private loadFormulas(): void {
    this.formulaService.getFormulas().subscribe({
      next: (formulas) => {
        this.formulas = formulas;
      },
      error: (err) => {
        console.error('Error al cargar fórmulas:', err);
        this.errorMessage = 'No se pudieron cargar las fórmulas';
      }
    });
  }

  /**
   * Cargar todos los insumos disponibles
   */
  private loadInsumos(): void {
    this.insumoService.getInsumos().subscribe({
      next: (insumos) => {
        this.insumos = insumos;
        console.log('✓ Insumos cargados exitosamente:', insumos.length, 'insumos');
        console.table(insumos.map(i => ({ id: i.idInsumo, nombre: i.nombre })));
      },
      error: (err) => {
        console.error('✗ Error al cargar insumos:', err);
        this.errorMessage = 'No se pudieron cargar los insumos';
      }
    });
  }

  /**
   * Agregar una nueva fila de detalle
   */
  addDetailRow(): void {
    this.detailsRows.push({
      lineNumber: this.nextLineNumber++,
      supplyId: null,
      description: '',
      quantity: 1,
      unitPrice: 0,
      subtotal: 0
    });
  }

  /**
   * Eliminar una fila de detalle
   */
  removeDetailRow(index: number): void {
    this.detailsRows.splice(index, 1);
    // Recalcular números de línea
    this.detailsRows.forEach((row, idx) => {
      row.lineNumber = idx + 1;
    });
    this.nextLineNumber = this.detailsRows.length + 1;
  }

  /**
   * Al seleccionar un insumo, cargar sus datos
   */
  onSupplySelected(index: number): void {
    const row = this.detailsRows[index];
    
    if (!row || !row.supplyId) {
      row.description = '';
      return;
    }

    // Buscar el insumo
    const supply = this.insumos.find(i => i.idInsumo === Number(row.supplyId));
    
    if (supply) {
      // Usar descripción del insumo si existe, sino usar nombre
      const desc = supply.descripcion?.trim() ? supply.descripcion : supply.nombre;
      row.description = desc || `Insumo ${row.supplyId}`;
      console.log(`✓ Insumo encontrado: ${supply.nombre} (ID: ${row.supplyId})`);
    } else {
      // Si no encuentra, intentar al menos asignar algo
      console.warn(`✗ No se encontró insumo ID: ${row.supplyId}`);
      console.warn(`  Total insumos cargados: ${this.insumos.length}`);
      console.warn(`  Insumos disponibles:`, this.insumos.map(i => ({ id: i.idInsumo, nombre: i.nombre })));
      // Asignar un placeholder
      row.description = `Insumo #${row.supplyId}`;
    }
  }

  /**
   * Calcular subtotal de una fila
   */
  calculateSubtotal(index: number): void {
    const row = this.detailsRows[index];
    if (row.quantity && row.unitPrice) {
      row.subtotal = row.quantity * row.unitPrice;
    }
  }

  /**
   * Obtener el total general
   */
  getTotal(): number {
    return this.detailsRows.reduce((sum, row) => sum + (row.subtotal || 0), 0);
  }

  /**
   * Validar los detalles antes de enviar
   */
  private validateDetails(): boolean {
    if (this.detailsRows.length === 0) {
      this.errorMessage = 'Debe agregar al menos un insumo a la mezcla';
      return false;
    }

    for (let i = 0; i < this.detailsRows.length; i++) {
      const row = this.detailsRows[i];
      
      if (!row.supplyId) {
        this.errorMessage = `Fila ${row.lineNumber}: Debe seleccionar un insumo`;
        return false;
      }

      // Auto-llenar descripción si está vacía
      if (!row.description || row.description.trim() === '') {
        const supply = this.insumos.find(i => i.idInsumo === row.supplyId);
        if (supply) {
          // Preferir usar descripcion del insumo, si no existe usar nombre
          row.description = supply.descripcion || supply.nombre || `Insumo ${row.supplyId}`;
        } else {
          // Si no encuentra el insumo, poner un placeholder
          row.description = `Insumo #${row.supplyId}`;
        }
      }

      if (!row.quantity || Number(row.quantity) <= 0) {
        this.errorMessage = `Fila ${row.lineNumber}: Cantidad debe ser mayor a 0`;
        return false;
      }

      if (row.unitPrice === null || row.unitPrice === undefined) {
        this.errorMessage = `Fila ${row.lineNumber}: Debe ingresar el precio unitario`;
        return false;
      }
    }

    return true;
  }

  /**
   * Enviar el formulario
   */
  onSubmit(): void {
    this.submitted = true;
    this.successMessage = '';
    this.errorMessage = '';

    if (!this.mixtureForm.valid || !this.validateDetails()) {
      return;
    }

    this.loading = true;

    // Construir el request con tipos de datos correctos
    const formValue = this.mixtureForm.value;
    
    // Convertir todos los valores numéricos explícitamente
    const formulaId = formValue.formulaId ? Number(formValue.formulaId) : null;
    const defaultQuantity = formValue.defaultQuantity ? Number(formValue.defaultQuantity) : 0;
    const percentageQuantity = formValue.percentageQuantity ? Number(formValue.percentageQuantity) : 0;
    const productionTime = formValue.productionTime ? Number(formValue.productionTime) : null;
    
    if (!formulaId || !defaultQuantity || percentageQuantity === null) {
      this.errorMessage = 'Fórmula, cantidad y porcentaje son requeridos';
      this.loading = false;
      return;
    }

    const details: MixtureDetail[] = this.detailsRows.map(row => ({
      lineNumber: row.lineNumber,
      supplyId: Number(row.supplyId),
      description: row.description || '',
      quantity: Number(row.quantity),
      unitPrice: Number(row.unitPrice)
    }));

    const request: MixtureRequest = {
      formulaId: formulaId,
      defaultQuantity: defaultQuantity,
      percentageQuantity: percentageQuantity,
      productionTime: productionTime || undefined,
      status: formValue.status || 'A',
      totalCost: this.getTotal(),
      details: details
    };

    console.log('Request enviado:', JSON.stringify(request, null, 2));

    this.mixtureService.createMixture(request).subscribe({
      next: (response) => {
        this.loading = false;
        this.successMessage = `Mezcla registrada exitosamente. ID: ${response.mixtureId}`;
        this.notificationService.showSuccess('Mezcla registrada exitosamente');
        this.resetForm();
      },
      error: (err) => {
        this.loading = false;
        console.error('Error completo:', err);
        console.error('Error status:', err.status);
        console.error('Error body:', err.error);
        const errorMsg = err.error?.message || err.error?.error || err.statusText || 'Error al registrar la mezcla. Intente nuevamente.';
        this.errorMessage = errorMsg;
        this.notificationService.showError(this.errorMessage);
      }
    });
  }

  /**
   * Limpiar el formulario
   */
  resetForm(): void {
    this.mixtureForm.reset({ status: 'A' });
    this.detailsRows = [];
    this.nextLineNumber = 1;
    this.submitted = false;
    this.errorMessage = '';
    this.successMessage = '';
  }

  /**
   * Obtener nombre de insumo por ID
   */
  getSupplyName(supplyId: number): string {
    if (!supplyId) return '';
    const supply = this.insumos.find(i => i.idInsumo === supplyId);
    return supply?.nombre || supply?.descripcion || `Insumo ${supplyId}`;
  }
}
