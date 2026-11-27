import { inject, Injectable, signal } from '@angular/core';
import { Affection, NewAffectionDTO } from '../models/affection.models';
import { HttpClient } from '@angular/common/http';
import { APIResponse } from '../models/common.models';
import { map, tap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AffectionService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/affection';
  private readonly affections = signal<Affection[]>([]);

  readonly all = this.affections.asReadonly();

  constructor() {
    this.load();
  }

  colorOf(id: number): string {
    return this.affections().find((a) => a.id === id)?.color ?? '#888888';
  }

  nameOf(id: number): string {
    return this.affections().find((a) => a.id === id)?.name ?? 'Unknown';
  }

  load(): void {
    this.http
      .get<APIResponse<Affection[]>>(`${this.apiUrl}`, { withCredentials: true })
      .pipe(
        map((res) => {return res.data}),
        tap((data) => this.affections.set(data)),
      )
      .subscribe();
  }

  add(affection: NewAffectionDTO): void {
    this.http
      .post<APIResponse<Affection>>(`${this.apiUrl}`, affection, { withCredentials: true })
      .subscribe(() => this.load());
  }
}
