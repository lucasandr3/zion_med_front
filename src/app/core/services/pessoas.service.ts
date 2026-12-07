import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { map, Observable } from 'rxjs';
import { Protocolo } from './protocolos.service';
import { emailExibivel } from '../utils/email-display';

export interface Pessoa {
  id: number;
  code: string;
  name: string;
  phone?: string | null;
  phone_alt?: string | null;
  email?: string | null;
  birth_date?: string | null;
  age?: number | null;
  sex?: 'F' | 'M' | 'O' | null;
  cpf?: string | null;
  rg?: string | null;
  marital_status?: string | null;
  profession?: string | null;
  referred_by?: string | null;
  address?: string | null;
  neighborhood?: string | null;
  city?: string | null;
  cep?: string | null;
  lead_source_instagram?: boolean | null;
  lead_source_google?: boolean | null;
  lead_source_facebook?: boolean | null;
  lead_source_indicacao_amigo?: boolean | null;
  lead_source_indicacao_medica?: boolean | null;
  lead_source_plano_saude?: boolean | null;
  lead_source_outro?: string | null;
  has_health_plan?: 'sim' | 'nao' | null;
  health_plan_operator?: string | null;
  health_plan_card_number?: string | null;
  lgpd_accept_comms?: boolean | null;
  lgpd_accept_reminders?: boolean | null;
  notes?: string | null;
  status: string;
  protocols_count?: number | null;
  last_protocol_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface PessoaConsentSummary {
  status: 'valid' | 'pending' | 'revoked' | 'expired' | 'inactive' | 'none' | string;
  label: string;
  active_protocol_id?: number | null;
  active_protocol_number?: string | null;
  template_id?: number | null;
  active_submitted_at?: string | null;
  valid_until?: string | null;
  consents_count?: number;
}

export interface PessoaDetalhe extends Pessoa {
  stats?: {
    protocols_count: number;
    pending_protocols: number;
    approved_protocols: number;
    rejected_protocols: number;
    revoked_protocols?: number;
  };
  consent_summary?: PessoaConsentSummary;
  recent_protocols?: Protocolo[];
}

interface ListResponse {
  data: Pessoa[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
  links?: { first: string; last: string; prev: string | null; next: string | null };
}

interface OneResponse {
  data: PessoaDetalhe;
}

interface OnePessoaResponse {
  data: Pessoa;
}

@Injectable({ providedIn: 'root' })
export class PessoasService {
  private api = inject(ApiService);

  list(params?: {
    search?: string;
    status?: string;
    has_protocols?: string;
    created_from?: string;
    created_to?: string;
    per_page?: number;
    page?: number;
  }): Observable<{ data: Pessoa[]; meta: ListResponse['meta'] }> {
    const p: Record<string, string | number | undefined> = { ...params };
    if (params?.page) p['page'] = params.page;
    return this.api.get<ListResponse>('/pessoas', p).pipe(
      map((r) => ({
        data: r.data.map((p) => this.sanitizePessoa(p)),
        meta: r.meta,
      }))
    );
  }

  get(id: number): Observable<PessoaDetalhe> {
    return this.api.get<OneResponse>(`/pessoas/${id}`).pipe(map((r) => this.sanitizePessoa(r.data)));
  }

  create(payload: {
    name: string;
    phone?: string | null;
    phone_alt?: string | null;
    email?: string | null;
    birth_date?: string | null;
    age?: number | null;
    sex?: 'F' | 'M' | 'O' | null;
    cpf?: string | null;
    rg?: string | null;
    marital_status?: string | null;
    profession?: string | null;
    referred_by?: string | null;
    address?: string | null;
    neighborhood?: string | null;
    city?: string | null;
    cep?: string | null;
    lead_source_instagram?: boolean;
    lead_source_google?: boolean;
    lead_source_facebook?: boolean;
    lead_source_indicacao_amigo?: boolean;
    lead_source_indicacao_medica?: boolean;
    lead_source_plano_saude?: boolean;
    lead_source_outro?: string | null;
    has_health_plan?: 'sim' | 'nao' | null;
    health_plan_operator?: string | null;
    health_plan_card_number?: string | null;
    lgpd_accept_comms?: boolean;
    lgpd_accept_reminders?: boolean;
    notes?: string | null;
    status?: string;
  }): Observable<Pessoa> {
    return this.api.post<OnePessoaResponse>('/pessoas', payload).pipe(map((r) => this.sanitizePessoa(r.data)));
  }

  update(
    id: number,
    payload: Partial<{
      name: string;
      phone: string | null;
      phone_alt: string | null;
      email: string | null;
      birth_date: string | null;
      age: number | null;
      sex: 'F' | 'M' | 'O' | null;
      cpf: string | null;
      rg: string | null;
      marital_status: string | null;
      profession: string | null;
      referred_by: string | null;
      address: string | null;
      neighborhood: string | null;
      city: string | null;
      cep: string | null;
      lead_source_instagram: boolean;
      lead_source_google: boolean;
      lead_source_facebook: boolean;
      lead_source_indicacao_amigo: boolean;
      lead_source_indicacao_medica: boolean;
      lead_source_plano_saude: boolean;
      lead_source_outro: string | null;
      has_health_plan: 'sim' | 'nao' | null;
      health_plan_operator: string | null;
      health_plan_card_number: string | null;
      lgpd_accept_comms: boolean;
      lgpd_accept_reminders: boolean;
      notes: string | null;
      status: string;
    }>
  ): Observable<Pessoa> {
    return this.api.put<OnePessoaResponse>(`/pessoas/${id}`, payload).pipe(map((r) => this.sanitizePessoa(r.data)));
  }

  private sanitizePessoa<T extends Pessoa>(pessoa: T): T {
    return { ...pessoa, email: emailExibivel(pessoa.email) };
  }

  destroy(id: number): Observable<{ message: string }> {
    return this.api.delete<{ data: { message: string } }>(`/pessoas/${id}`).pipe(map((r) => r.data));
  }

  solicitarReconsentimento(
    id: number,
    channel?: 'email' | 'whatsapp',
  ): Observable<{
    message: string;
    send_id: number;
    channel: string;
    protocol_id?: number;
    delivery_mode?: string;
    delivery_status?: string;
    public_url?: string;
    share_message?: string;
    recipient_phone?: string | null;
  }> {
    const body = channel ? { channel } : {};
    return this.api
      .post<{
        data: {
          message: string;
          send_id: number;
          channel: string;
          protocol_id?: number;
          delivery_mode?: string;
          delivery_status?: string;
          public_url?: string;
          share_message?: string;
          recipient_phone?: string | null;
        };
      }>(`/pessoas/${id}/reconsentimento`, body)
      .pipe(map((r) => r.data));
  }

  historicoDocumental(id: number, perPage = 30): Observable<PessoaHistoricoItem[]> {
    return this.api
      .get<{ data: PessoaHistoricoItem[] }>(`/pessoas/${id}/historico-documental`, { per_page: perPage })
      .pipe(map((r) => r.data ?? []));
  }

  getRelationship(id: number): Observable<PessoaRelationshipOverview> {
    return this.api
      .get<{ data: PessoaRelationshipOverview }>(`/pessoas/${id}/relationship`)
      .pipe(map((r) => r.data));
  }

  createRelationshipNote(
    id: number,
    payload: { body: string; category?: string | null },
  ): Observable<PessoaRelationshipNote> {
    return this.api
      .post<{ data: PessoaRelationshipNote }>(`/pessoas/${id}/relationship/notes`, payload)
      .pipe(map((r) => r.data));
  }

  deleteRelationshipNote(personId: number, noteId: number): Observable<{ id: number; deleted: boolean }> {
    return this.api
      .delete<{ data: { id: number; deleted: boolean } }>(`/pessoas/${personId}/relationship/notes/${noteId}`)
      .pipe(map((r) => r.data));
  }

  assignRelationshipTag(
    personId: number,
    payload: { name?: string; tag_id?: number; color?: string | null },
  ): Observable<PessoaRelationshipTag> {
    return this.api
      .post<{ data: PessoaRelationshipTag }>(`/pessoas/${personId}/relationship/tags`, payload)
      .pipe(map((r) => r.data));
  }

  removeRelationshipTag(personId: number, tagId: number): Observable<{ person_id: number; tag_id: number; deleted: boolean }> {
    return this.api
      .delete<{ data: { person_id: number; tag_id: number; deleted: boolean } }>(
        `/pessoas/${personId}/relationship/tags/${tagId}`,
      )
      .pipe(map((r) => r.data));
  }

  createRelationshipTask(
    personId: number,
    payload: { title: string; description?: string | null; priority?: string; due_at?: string | null },
  ): Observable<PessoaRelationshipTask> {
    return this.api
      .post<{ data: PessoaRelationshipTask }>(`/pessoas/${personId}/relationship/tasks`, payload)
      .pipe(map((r) => r.data));
  }
}

export interface PessoaHistoricoItem {
  kind: 'protocol' | 'document_send' | string;
  id: number;
  occurred_at?: string | null;
  title: string;
  status?: string | null;
  protocol_number?: string | null;
  template_id?: number | null;
  template_version?: number | string | null;
  review_status?: string | null;
  professional_name?: string | null;
  has_pdf?: boolean;
  signed_at?: string | null;
  channel?: string | null;
  route_hint?: string | null;
}

export interface PessoaRelationshipNote {
  id: number;
  person_id?: number;
  organization_id?: number;
  author_user_id?: number;
  category?: string | null;
  body: string;
  created_at?: string;
  updated_at?: string;
}

export interface PessoaRelationshipTag {
  id: number;
  name: string;
  color?: string | null;
  organization_id?: number;
  assigned_at?: string;
}

export interface PessoaRelationshipTask {
  id: number;
  title: string;
  description?: string | null;
  status?: string;
  priority?: string;
  due_at?: string | null;
  created_at?: string;
  completed_at?: string | null;
}

export interface PessoaRelationshipTimelineItem {
  type?: string;
  title?: string;
  description?: string | null;
  occurred_at?: string | null;
  ref_type?: string | null;
  ref_id?: string | number | null;
}

export interface PessoaRelationshipOverview {
  person_id: number;
  notes: PessoaRelationshipNote[];
  tags: PessoaRelationshipTag[];
  tasks: PessoaRelationshipTask[];
  notes_count?: number;
  tags_count?: number;
  open_tasks_count?: number;
  timeline?: PessoaRelationshipTimelineItem[];
}
