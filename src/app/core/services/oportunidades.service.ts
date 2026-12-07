import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { map, Observable } from 'rxjs';

export type OpportunityStage =
  | 'new'
  | 'contacted'
  | 'evaluation_scheduled'
  | 'quote_presented'
  | 'negotiating'
  | 'won'
  | 'lost'
  | string;

export interface CommercialOpportunity {
  id: number;
  organization_id?: number;
  person_id?: number | null;
  person_name?: string | null;
  person_phone?: string | null;
  title: string;
  service_interest?: string | null;
  origin?: string | null;
  stage: OpportunityStage;
  estimated_value?: number | null;
  owner_user_id?: number | null;
  last_contact_at?: string | null;
  next_action_at?: string | null;
  next_action_label?: string | null;
  closed_at?: string | null;
  loss_reason?: string | null;
  quote_id?: number | null;
  followup_id?: number | null;
  appointment_id?: number | null;
  notes?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface OpportunityCentralCategory {
  title: string;
  reason?: string;
  count: number;
  items: Array<Record<string, unknown>>;
  route?: string;
}

export interface OpportunityCentralSummary {
  open_opportunities: number;
  new_interested: number;
  pending_followups: number;
  overdue_followups: number;
  open_quotes: number;
  quotes_potential?: number | null;
  opportunities_potential?: number | null;
  pending_documents: number;
  cancelled_appointments: number;
  open_tasks: number;
}

export interface OpportunityCentral {
  summary: OpportunityCentralSummary;
  categories: Record<string, OpportunityCentralCategory>;
}

export interface OpportunityInsights {
  total_opportunities: number;
  open_opportunities: number;
  won_last_30_days: number;
  lost_last_30_days: number;
  conversion_rate_last_30_days: number;
  open_estimated_value?: number | null;
  by_stage?: Record<string, number>;
  recovery_candidates?: CommercialOpportunity[];
  overdue_followups?: Array<Record<string, unknown>>;
  stale_quotes?: Array<Record<string, unknown>>;
  disclaimer?: string;
}

export interface CrmAutomationStatus {
  enabled: boolean;
  description?: string;
  schedule?: string;
}

@Injectable({ providedIn: 'root' })
export class OportunidadesService {
  private api = inject(ApiService);

  getCentral(): Observable<OpportunityCentral> {
    return this.api.get<{ data: OpportunityCentral }>('/oportunidades/central').pipe(map((r) => r.data));
  }

  getInsights(): Observable<OpportunityInsights> {
    return this.api.get<{ data: OpportunityInsights }>('/oportunidades/insights').pipe(map((r) => r.data));
  }

  getAutomationStatus(): Observable<CrmAutomationStatus> {
    return this.api
      .get<{ data: CrmAutomationStatus }>('/oportunidades/automations/status')
      .pipe(map((r) => r.data));
  }

  runAutomation(dryRun = false): Observable<Record<string, unknown>> {
    return this.api
      .post<{ data: Record<string, unknown> }>(`/oportunidades/automations/run?dry_run=${dryRun}`, {})
      .pipe(map((r) => r.data));
  }

  list(params?: { stage?: string; person_id?: number }): Observable<CommercialOpportunity[]> {
    return this.api
      .get<{ data: CommercialOpportunity[] }>('/oportunidades', params)
      .pipe(map((r) => r.data ?? []));
  }

  get(id: number): Observable<CommercialOpportunity> {
    return this.api.get<{ data: CommercialOpportunity }>(`/oportunidades/${id}`).pipe(map((r) => r.data));
  }

  create(payload: Partial<CommercialOpportunity> & { title: string }): Observable<CommercialOpportunity> {
    return this.api.post<{ data: CommercialOpportunity }>('/oportunidades', payload).pipe(map((r) => r.data));
  }

  update(id: number, payload: Partial<CommercialOpportunity>): Observable<CommercialOpportunity> {
    return this.api.put<{ data: CommercialOpportunity }>(`/oportunidades/${id}`, payload).pipe(map((r) => r.data));
  }

  delete(id: number): Observable<{ id: number; deleted: boolean }> {
    return this.api.delete<{ data: { id: number; deleted: boolean } }>(`/oportunidades/${id}`).pipe(map((r) => r.data));
  }
}
