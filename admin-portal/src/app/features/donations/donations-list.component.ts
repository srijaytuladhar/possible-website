import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { Donation, DonationFilters } from '../../core/models';
import { CsvColumn, downloadCsv, todayStamp } from '../../core/utils/csv';

@Component({
  selector: 'app-donations-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="donations-page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Donations & Pledges</h1>
          <p class="page-subtitle">Track supporter pledges and donations across healthcare campaigns</p>
        </div>
        <button type="button" class="btn btn-secondary" (click)="exportCsv()" [disabled]="!donations.length">
          Export CSV ({{ donations.length }})
        </button>
      </div>

      <!-- Financial Metric Cards (reflect the active filters) -->
      <div class="metric-row">
        <div class="card metric-card">
          <span class="metric-label">Total Amount Raised</span>
          <div class="metric-val text-success">
            $ {{ totalRaised | number:'1.2-2' }}
          </div>
          <span class="metric-sub">{{ hasActiveFilters ? 'For the current filters' : 'Across all healthcare campaigns' }}</span>
        </div>

        <div class="card metric-card">
          <span class="metric-label">Completed Transactions</span>
          <div class="metric-val">
            {{ donations.length }}
          </div>
          <span class="metric-sub">Active supporter contributions</span>
        </div>
      </div>

      <!-- Filters -->
      <div class="card filter-bar">
        <div class="filter-row">
          <input
            type="search"
            class="form-input filter-search"
            placeholder="Search donor, email, transaction ID or campaign..."
            [(ngModel)]="searchQuery"
            (ngModelChange)="onSearchChange()"
            aria-label="Search donations"
          />
          <select class="form-select filter-select" [(ngModel)]="selectedStatus" (ngModelChange)="loadDonations()" aria-label="Filter by status">
            <option value="ALL">All statuses</option>
            <option *ngFor="let s of statuses" [value]="s">{{ s }}</option>
          </select>
          <select class="form-select filter-select" [(ngModel)]="selectedType" (ngModelChange)="loadDonations()" aria-label="Filter by frequency">
            <option value="ALL">All frequencies</option>
            <option value="ONE_TIME">One-time</option>
            <option value="MONTHLY">Monthly</option>
          </select>
          <select class="form-select filter-select" [(ngModel)]="selectedCampaign" (ngModelChange)="loadDonations()" aria-label="Filter by campaign">
            <option value="ALL">All campaigns</option>
            <option *ngFor="let c of campaignOptions" [value]="c">{{ c }}</option>
          </select>
          <label class="date-field">
            <span>From</span>
            <input type="date" class="form-input" [(ngModel)]="dateFrom" (ngModelChange)="loadDonations()" [max]="dateTo || null" />
          </label>
          <label class="date-field">
            <span>To</span>
            <input type="date" class="form-input" [(ngModel)]="dateTo" (ngModelChange)="loadDonations()" [min]="dateFrom || null" />
          </label>
          <button *ngIf="hasActiveFilters" type="button" class="btn btn-sm btn-secondary" (click)="clearFilters()">Clear filters</button>
        </div>
      </div>

      <div class="card table-card">
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Donor Name</th>
                <th>Campaign</th>
                <th>Frequency</th>
                <th>Amount</th>
                <th>Transaction ID</th>
                <th>Status</th>
                <th>Date</th>
                <th style="text-align: right;">Action</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let d of donations">
                <td>
                  <div class="donor-cell">
                    <strong>{{ d.donor_name }}</strong>
                    <span class="text-xs text-muted">{{ d.donor_email }}</span>
                  </div>
                </td>
                <td>
                  <span class="font-medium text-sm">{{ d.campaign }}</span>
                </td>
                <td>
                  <span class="badge" [ngClass]="d.donation_type === 'MONTHLY' ? 'badge-purple' : 'badge-blue'">
                    {{ d.donation_type }}
                  </span>
                </td>
                <td>
                  <strong class="amount-val">{{ d.currency }} {{ d.amount | number:'1.2-2' }}</strong>
                </td>
                <td>
                  <code class="txn-code">{{ d.transaction_id || '—' }}</code>
                </td>
                <td>
                  <span class="badge" [ngClass]="statusBadge(d.status)">{{ d.status }}</span>
                </td>
                <td>
                  <span class="text-xs text-muted">{{ d.created_at | date:'mediumDate' }}</span>
                </td>
                <td style="text-align: right;">
                  <button type="button" class="btn btn-sm btn-secondary" (click)="openDetail(d)">View</button>
                </td>
              </tr>

              <tr *ngIf="!loading && !donations.length">
                <td colspan="8" class="empty-state">
                  <p>{{ loadError || 'No donations records found' }}</p>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Donation Detail Modal -->
      <div *ngIf="activeDonation" class="modal-backdrop" (click)="activeDonation = null">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>Donation Details</h3>
            <button class="close-btn" (click)="activeDonation = null">&times;</button>
          </div>
          <div class="modal-body">
            <dl class="detail-grid">
              <dt>Donor</dt><dd><strong>{{ activeDonation.donor_name }}</strong></dd>
              <dt>Email</dt><dd><a [href]="'mailto:' + activeDonation.donor_email">{{ activeDonation.donor_email }}</a></dd>
              <dt>Amount</dt><dd class="amount-val">{{ activeDonation.currency }} {{ activeDonation.amount | number:'1.2-2' }}</dd>
              <dt>Frequency</dt><dd>{{ activeDonation.donation_type }}</dd>
              <dt>Campaign</dt><dd>{{ activeDonation.campaign }}</dd>
              <dt>Status</dt><dd><span class="badge" [ngClass]="statusBadge(activeDonation.status)">{{ activeDonation.status }}</span></dd>
              <dt>Transaction ID</dt><dd><code class="txn-code">{{ activeDonation.transaction_id || '—' }}</code></dd>
              <dt>Date</dt><dd>{{ activeDonation.created_at | date:'medium' }}</dd>
              <dt>Message</dt><dd class="message-text">{{ activeDonation.message || '—' }}</dd>
            </dl>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" (click)="activeDonation = null">Close</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .donations-page { display: flex; flex-direction: column; gap: 1.5rem; }
    .page-header { display: flex; align-items: center; justify-content: space-between; gap: 1rem; flex-wrap: wrap; }
    .page-title { font-size: 1.75rem; font-weight: 700; color: var(--text-main); }
    .page-subtitle { color: var(--text-muted); font-size: 0.875rem; margin-top: 0.25rem; }

    .metric-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1.25rem; }
    .metric-card { padding: 1.5rem; display: flex; flex-direction: column; gap: 0.375rem; }
    .metric-label { font-size: 0.8125rem; font-weight: 600; text-transform: uppercase; color: var(--text-muted); }
    .metric-val { font-size: 2rem; font-weight: 800; font-family: 'Outfit', sans-serif; color: var(--text-main); }
    .metric-sub { font-size: 0.75rem; color: #64748b; }

    .filter-bar { padding: 1rem 1.25rem; }
    .filter-row { display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: flex-end; }
    .filter-search { flex: 1 1 260px; min-width: 200px; }
    .filter-select { flex: 0 1 180px; }
    .date-field { display: flex; flex-direction: column; gap: 0.2rem; font-size: 0.75rem; font-weight: 600; color: var(--text-muted); }
    .date-field input { min-width: 150px; }

    .table-card { overflow: hidden; }
    .table-responsive { overflow-x: auto; }

    .donor-cell { display: flex; flex-direction: column; }
    .amount-val { font-family: 'Outfit', sans-serif; color: #047857; font-size: 0.9375rem; }
    .txn-code { background: #f1f5f9; padding: 0.15rem 0.4rem; border-radius: 4px; font-size: 0.75rem; color: #334155; }
    .empty-state { text-align: center; padding: 3rem !important; color: var(--text-muted); }

    .modal-header { padding: 1.25rem 1.5rem; border-bottom: 1px solid var(--surface-border); display: flex; align-items: center; justify-content: space-between; }
    .modal-header h3 { font-size: 1.125rem; font-weight: 700; color: var(--text-main); }
    .close-btn { background: none; border: none; font-size: 1.5rem; color: var(--text-muted); cursor: pointer; }
    .modal-body { padding: 1.5rem; overflow-y: auto; max-height: calc(85vh - 130px); }
    .modal-footer { padding: 1rem 1.5rem; border-top: 1px solid var(--surface-border); display: flex; justify-content: flex-end; background: #f8fafc; }
    .detail-grid { display: grid; grid-template-columns: 130px 1fr; gap: 0.625rem 1rem; font-size: 0.875rem; margin: 0; }
    .detail-grid dt { color: var(--text-muted); font-weight: 600; }
    .detail-grid dd { margin: 0; color: var(--text-main); }
    .message-text { white-space: pre-line; line-height: 1.5; }
  `]
})
export class DonationsListComponent implements OnInit {
  donations: Donation[] = [];
  loading = false;
  loadError = '';
  activeDonation: Donation | null = null;

  searchQuery = '';
  selectedStatus = 'ALL';
  selectedType = 'ALL';
  selectedCampaign = 'ALL';
  dateFrom = '';
  dateTo = '';
  statuses = ['COMPLETED', 'PENDING', 'FAILED'];
  /** Campaigns seen so far (kept across filtered reloads so the dropdown doesn't shrink). */
  campaignOptions: string[] = [];
  private searchTimer: ReturnType<typeof setTimeout> | null = null;

  get totalRaised(): number {
    return this.donations.reduce((sum, d) => sum + Number(d.amount || 0), 0);
  }

  get hasActiveFilters(): boolean {
    return !!(
      this.searchQuery.trim() || this.dateFrom || this.dateTo ||
      this.selectedStatus !== 'ALL' || this.selectedType !== 'ALL' || this.selectedCampaign !== 'ALL'
    );
  }

  constructor(private apiService: ApiService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.loadDonations();
  }

  private currentFilters(): DonationFilters {
    return {
      search: this.searchQuery,
      status: this.selectedStatus,
      type: this.selectedType,
      campaign: this.selectedCampaign,
      from: this.dateFrom,
      to: this.dateTo,
    };
  }

  loadDonations() {
    this.loading = true;
    this.loadError = '';
    this.cdr.markForCheck();
    this.apiService.getDonations(this.currentFilters()).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.success) {
          this.donations = res.donations || [];
          const seen = new Set(this.campaignOptions);
          this.donations.forEach(d => d.campaign && seen.add(d.campaign));
          this.campaignOptions = [...seen].sort();
        }
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.loading = false;
        this.donations = [];
        // 403s also raise the global "Access denied" banner via the HTTP interceptor
        this.loadError = err.status === 403 ? 'You do not have access to donation records.' : 'Failed to load donations.';
        this.cdr.markForCheck();
      }
    });
  }

  onSearchChange() {
    if (this.searchTimer) clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => this.loadDonations(), 300);
  }

  clearFilters() {
    this.searchQuery = '';
    this.selectedStatus = 'ALL';
    this.selectedType = 'ALL';
    this.selectedCampaign = 'ALL';
    this.dateFrom = '';
    this.dateTo = '';
    this.loadDonations();
  }

  openDetail(d: Donation) {
    this.activeDonation = d;
  }

  statusBadge(status: string): string {
    switch (status) {
      case 'COMPLETED': return 'badge-success';
      case 'PENDING': return 'badge-warning';
      case 'FAILED': return 'badge-danger';
      default: return 'badge-secondary';
    }
  }

  /** Exports the rows currently listed (i.e. with the active filters applied). */
  exportCsv() {
    const columns: CsvColumn<Donation>[] = [
      { header: 'ID', value: r => r.id },
      { header: 'Date', value: r => r.created_at },
      { header: 'Donor Name', value: r => r.donor_name },
      { header: 'Donor Email', value: r => r.donor_email },
      { header: 'Amount', value: r => r.amount },
      { header: 'Currency', value: r => r.currency },
      { header: 'Frequency', value: r => r.donation_type },
      { header: 'Campaign', value: r => r.campaign },
      { header: 'Status', value: r => r.status },
      { header: 'Transaction ID', value: r => r.transaction_id },
      { header: 'Message', value: r => r.message },
    ];
    downloadCsv(`donations-${todayStamp()}.csv`, this.donations, columns);
  }
}
