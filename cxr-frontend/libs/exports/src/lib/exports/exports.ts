import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { TableModule } from 'primeng/table';
import { Card } from 'primeng/card';
import { Paginator, PaginatorState } from 'primeng/paginator';
import {
  Export,
  ExportService,
} from '@org/data-access';
import { TableComponent } from './table-component/table-component';
import { MessageService } from 'primeng/api';
import { HttpErrorResponse } from '@angular/common/http';
import { InfoCard } from './info-card/info-card';

@Component({
  selector: 'lib-dashboard',
  imports: [TableModule, Card, Paginator, TableComponent, InfoCard, InfoCard],
  templateUrl: './exports.html',
  styleUrl: './exports.scss',
})
export class Exports implements OnInit {
  private exportService = inject(ExportService);
  private toastService = inject(MessageService);

  readonly exports = signal<Export[]>([]);

  readonly noOfExports = computed(() => this.exports().length);

  readonly totalExpired = computed(
    () =>
      this.exports().filter((e) => new Date(e.availableUntil) < new Date())
        .length,
  );

  readonly totalActive = computed(
    () =>
      this.exports().filter((e) => new Date(e.availableUntil) >= new Date())
        .length,
  );

  readonly first = signal(0);
  readonly rows = signal(7);

  readonly sortedReports = computed(() =>
    [...this.exports()].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    ),
  );

  readonly pagedExports = computed(() =>
    this.sortedReports().slice(this.first(), this.first() + this.rows()),
  );

  onPageChange(event: PaginatorState): void {
    this.first.set(event.first ?? 0);
    this.rows.set(event.rows ?? 7);
  }

  ngOnInit(): void {
    this.exportService.getAll().subscribe({
      next: (res) => {
        if (res.success) this.exports.set(res.data);
      },
      error: (err: HttpErrorResponse) => {
        const message = err.error?.message ?? 'Failed to load exports';
        this.toastService.add({
          severity: 'error',
          summary: 'Error',
          detail: message,
        });
      },
    });
  }
}
