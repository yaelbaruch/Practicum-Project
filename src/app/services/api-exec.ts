import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private http = inject(HttpClient);
  
  private readonly apiUrl = 'https://localhost:7020/api/exec';

  /**
   * @param procedureName 
   * @param parameters
   */
  execute<T>(procedureName: string, parameters: any = {}): Observable<T[]> {
    const payload = {
      procedureName,
      parameters
    };

    return this.http.post<T[]>(this.apiUrl, payload).pipe(
      catchError(this.handleError)
    );
  }

  private handleError(error: HttpErrorResponse) {
    console.error('API Error:', error);
    let errorMessage = 'קרתה שגיאה בתקשורת עם השרת.';
    
    if (error.error instanceof ErrorEvent) {
      errorMessage = `שגיאה: ${error.error.message}`;
    } else {
      errorMessage = `קוד שגיאה: ${error.status}, הודעה: ${error.message}`;
    }
    
    return throwError(() => new Error(errorMessage));
  }
}