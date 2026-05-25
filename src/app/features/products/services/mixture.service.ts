import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { MixtureRequest, MixtureResponse } from '../../../core/models/mixture.model';

@Injectable({
  providedIn: 'root',
})
export class MixtureService {
  private apiUrl = 'http://localhost:8085/mixture';
  private httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  };

  constructor(private http: HttpClient) {}

  /**
   * Obtener todas las transacciones de mixture
   */
  getAllMixtures(): Observable<MixtureResponse[]> {
    return this.http.get<MixtureResponse[]>(this.apiUrl);
  }

  /**
   * Obtener una mezcla por ID
   */
  getMixtureById(id: number): Observable<MixtureResponse> {
    return this.http.get<MixtureResponse>(`${this.apiUrl}/${id}`);
  }

  /**
   * Registrar una nueva mezcla con sus detalles
   */
  createMixture(request: MixtureRequest): Observable<MixtureResponse> {
    return this.http.post<MixtureResponse>(
      `${this.apiUrl}/save`,
      request,
      this.httpOptions
    );
  }
}
