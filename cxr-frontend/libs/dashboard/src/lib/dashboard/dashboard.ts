import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { TableModule } from 'primeng/table';
import { Card } from 'primeng/card';
import { Paginator, PaginatorState } from 'primeng/paginator';
import { AllReportsDTO, ReportService, ResultService } from '@org/data-access';
import { TableComponent } from './table-component/table-component';
import { InfoCard } from './info-card/info-card';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'lib-dashboard',
  imports: [TableModule, Card, Paginator, TableComponent, InfoCard],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {
  private reportService = inject(ReportService);
  private resultService = inject(ResultService);

  readonly noOfReports = computed(() => this.reports().length);

  readonly totalDrafts = computed(
    () => this.reports().filter((r) => r.statusReport === 'DRAFT').length,
  );

  readonly totalCompleted = computed(
    () => this.reports().filter((r) => r.statusReport === 'COMPLETED').length,
  );

  readonly reports = signal<AllReportsDTO[]>([]);

  readonly first = signal(0);
  readonly rows = signal(7);

  readonly sortedReports = computed(() =>
    [...this.reports()].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    ),
  );

  readonly pagedReports = computed(() =>
    this.sortedReports().slice(this.first(), this.first() + this.rows()),
  );

  ngOnInit(): void {
    this.load();
  }

  onPageChange(event: PaginatorState): void {
    this.first.set(event.first ?? 0);
    this.rows.set(event.rows ?? 7);
  }

  private load(): void {
    this.reportService.getAllReports().subscribe({
      next: (res) => this.reports.set(res.data ?? []),
    });
  }
}
