import { Component, OnInit, ChangeDetectorRef, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { HttpClientModule } from '@angular/common/http';
import { MixtureService } from '../../services/mixture.service';
import { MixtureResponse } from '../../../../core/models/mixture.model';
import { NotificationService } from '../../../../core/services/notification.service';

@Component({
  selector: 'app-mixture-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, HttpClientModule],
  templateUrl: './mixture-list.html',
  styleUrl: './mixture-list.css'
})
export class MixtureListComponent implements OnInit {
  mixtures: MixtureResponse[] = [];
  filteredMixtures: MixtureResponse[] = [];
  loading = false;
  errorMessage = '';
  
  // Búsqueda y filtros
  searchTerm = '';
  statusFilter = '';
  sortBy = 'registrationDate';
  sortOrder: 'asc' | 'desc' = 'desc';
  
  // Paginación
  itemsPerPage = 10;
  currentPage = 1;
  totalPages = 1;
  
  // Exponer Math para el template
  Math = Math;

  constructor(
    private mixtureService: MixtureService,
    private notificationService: NotificationService,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone
  ) {}

  ngOnInit(): void {
    this.loadMixtures();
  }

  /**
   * Cargar todas las mezclas desde la API
   */
  private loadMixtures(): void {
    this.loading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    this.mixtureService.getAllMixtures().subscribe({
      next: (mixtures) => {
        this.ngZone.run(() => {
          this.mixtures = mixtures;
          this.applyFiltersAndSort();
          this.loading = false;
          this.cdr.detectChanges();
          this.notificationService.showSuccess(`Se cargaron ${mixtures.length} mezclas`);
        });
      },
      error: (err) => {
        this.ngZone.run(() => {
          this.loading = false;
          console.error('Error al cargar mezclas:', err);
          this.errorMessage = 'No se pudieron cargar las mezclas. Intente nuevamente.';
          this.cdr.detectChanges();
          this.notificationService.showError(this.errorMessage);
        });
      }
    });
  }

  /**
   * Aplicar filtros y ordenamiento
   */
  private applyFiltersAndSort(): void {
    let filtered = [...this.mixtures];

    // Filtrar por búsqueda
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(m =>
        m.formulaName?.toLowerCase().includes(term) ||
        m.mixtureId?.toString().includes(term) ||
        m.status?.toLowerCase().includes(term)
      );
    }

    // Filtrar por estado
    if (this.statusFilter) {
      filtered = filtered.filter(m => m.status === this.statusFilter);
    }

    // Ordenar
    filtered.sort((a, b) => {
      let aVal: any = a[this.sortBy as keyof MixtureResponse];
      let bVal: any = b[this.sortBy as keyof MixtureResponse];

      if (this.sortBy === 'registrationDate') {
        aVal = new Date(aVal).getTime();
        bVal = new Date(bVal).getTime();
      } else if (this.sortBy === 'totalCost' || this.sortBy === 'defaultQuantity') {
        aVal = Number(aVal);
        bVal = Number(bVal);
      }

      if (aVal < bVal) return this.sortOrder === 'asc' ? -1 : 1;
      if (aVal > bVal) return this.sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    this.filteredMixtures = filtered;
    this.currentPage = 1;
    this.calculateTotalPages();
  }

  /**
   * Calcular total de páginas
   */
  private calculateTotalPages(): void {
    this.totalPages = Math.ceil(this.filteredMixtures.length / this.itemsPerPage);
  }

  /**
   * Obtener las mezclas de la página actual
   */
  getPaginatedMixtures(): MixtureResponse[] {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    return this.filteredMixtures.slice(startIndex, endIndex);
  }

  /**
   * Cambiar página
   */
  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  /**
   * Obtener array de números de página para la paginación
   */
  getPageNumbers(): number[] {
    const pages = [];
    const maxPages = 5;
    let startPage = Math.max(1, this.currentPage - Math.floor(maxPages / 2));
    let endPage = Math.min(this.totalPages, startPage + maxPages - 1);

    if (endPage - startPage < maxPages - 1) {
      startPage = Math.max(1, endPage - maxPages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    return pages;
  }

  /**
   * Cuando cambia la búsqueda
   */
  onSearchChange(): void {
    this.applyFiltersAndSort();
  }

  /**
   * Cuando cambia el filtro de estado
   */
  onStatusFilterChange(): void {
    this.applyFiltersAndSort();
  }

  /**
   * Cambiar criterio de ordenamiento
   */
  onSortChange(): void {
    this.applyFiltersAndSort();
  }

  /**
   * Cambiar orden (ascendente/descendente)
   */
  toggleSortOrder(): void {
    this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    this.applyFiltersAndSort();
  }

  /**
   * Recargar datos
   */
  refresh(): void {
    this.searchTerm = '';
    this.statusFilter = '';
    this.sortBy = 'registrationDate';
    this.sortOrder = 'desc';
    this.currentPage = 1;
    this.loadMixtures();
  }

  /**
   * Obtener el nombre del estado
   */
  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'A':
        return 'badge bg-success';
      case 'I':
        return 'badge bg-secondary';
      case 'P':
        return 'badge bg-warning';
      default:
        return 'badge bg-info';
    }
  }

  /**
   * Obtener el nombre del estado en texto
   */
  getStatusLabel(status: string): string {
    switch (status) {
      case 'A':
        return 'Activo';
      case 'I':
        return 'Inactivo';
      case 'P':
        return 'Pendiente';
      default:
        return status;
    }
  }

  /**
   * Formatear fecha
   */
  formatDate(date: string | Date | undefined): string {
    if (!date) return '-';
    try {
      const d = new Date(date);
      return d.toLocaleDateString('es-ES', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return '-';
    }
  }

  /**
   * Formatear número
   */
  formatNumber(num: number | undefined): string {
    if (num === undefined || num === null) return '0.00';
    return Number(num).toFixed(2);
  }

  /**
   * Obtener conteo de mezclas activas
   */
  getActiveCount(): number {
    return this.mixtures.filter(m => m.status === 'A').length;
  }

  /**
   * Obtener conteo de mezclas pendientes
   */
  getPendingCount(): number {
    return this.mixtures.filter(m => m.status === 'P').length;
  }

  /**
   * Obtener conteo de mezclas inactivas
   */
  getInactiveCount(): number {
    return this.mixtures.filter(m => m.status === 'I').length;
  }

  /**
   * Ver detalles de una mezcla
   */
  viewDetails(mixture: MixtureResponse): void {
    console.log('Ver detalles de mezcla:', mixture);
    // Aquí puedes implementar una modal o navegación a una página de detalles
  }
}
