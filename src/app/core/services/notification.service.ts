import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {

  constructor() { }

  /**
   * Mostrar notificación de éxito
   */
  showSuccess(message: string, duration: number = 3000): void {
    console.log('✓ Éxito:', message);
    // Aquí puedes implementar una librería de toasts como ngx-toastr
  }

  /**
   * Mostrar notificación de error
   */
  showError(message: string, duration: number = 4000): void {
    console.error('✗ Error:', message);
    // Aquí puedes implementar una librería de toasts como ngx-toastr
  }

  /**
   * Mostrar notificación de advertencia
   */
  showWarning(message: string, duration: number = 3000): void {
    console.warn('⚠ Advertencia:', message);
    // Aquí puedes implementar una librería de toasts como ngx-toastr
  }

  /**
   * Mostrar notificación de información
   */
  showInfo(message: string, duration: number = 3000): void {
    console.info('ℹ Información:', message);
    // Aquí puedes implementar una librería de toasts como ngx-toastr
  }
}
