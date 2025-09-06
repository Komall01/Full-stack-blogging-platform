import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { environment } from '../../../environments/environments';
import { Observable } from 'rxjs';
import { Post } from '../../shared/models/post';

@Injectable({ providedIn: 'root' })
export class PostService {
  private api = `${environment.apiUrl}/posts`;

  constructor(private http: HttpClient) {}

  private getAuthHeaders(): HttpHeaders {
    return new HttpHeaders({
      Authorization: `Bearer ${localStorage.getItem('token') || ''}`
    });
  }

  // ✅ FIX: use "title" instead of "q"
  list(page: number, size: number, title?: string): Observable<any> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    if (title) params = params.set('title', title); // backend expects "title"
    return this.http.get<any>(this.api, { params });
  }

  byId(id: number): Observable<Post> {
    return this.http.get<Post>(`${this.api}/${id}`);
  }

  // ✅ fetch post by slug
  bySlug(slug: string): Observable<Post> {
    return this.http.get<Post>(`${this.api}/slug/${slug}`);
  }

  all(): Observable<Post[]> {
    return this.http.get<Post[]>(`${this.api}/all`);
  }

  create(formData: FormData): Observable<Post> {
    return this.http.post<Post>(this.api, formData, {
      headers: this.getAuthHeaders()
    });
  }

  update(id: number, formData: FormData): Observable<Post> {
    return this.http.put<Post>(`${this.api}/${id}`, formData, {
      headers: this.getAuthHeaders()
    });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.api}/${id}`, {
      headers: this.getAuthHeaders()
    });
  }
}
