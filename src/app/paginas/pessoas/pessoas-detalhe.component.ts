import { ChangeDetectorRef, Component, OnInit, inject, signal, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { finalize } from 'rxjs';
import {
  PessoasService,
  PessoaDetalhe,
  PessoaHistoricoItem,
  PessoaRelationshipNote,
  PessoaRelationshipOverview,
  PessoaRelationshipTag,
  PessoaRelationshipTask,
} from '../../core/services/pessoas.service';
import {
  CommercialOpportunity,
  OportunidadesService,
} from '../../core/services/oportunidades.service';
import { ZmSkeletonPessoaDetalheComponent } from '../../shared/components/skeletons';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmDialogService } from '../../core/services/confirm-dialog.service';
import { AuthService } from '../../core/services/auth.service';
import { GestgoCardComponent } from '@/shared/components/card/card.component';
import { ZmPageBackLinkComponent } from '../../shared/components/ui';
import { NORD_FORM_IMPORTS } from '@/shared/nord';
import { formatarDataBr, formatarDataHoraBr } from '@/shared/utils/date';
import { digitsOnlyCpf, formatCpfDisplay } from '../../core/utils/cpf';
import { toolPersonQueryParams } from '../../mobile/tools/tool-person-context';
import { openWhatsappShare } from '../../core/utils/whatsapp-share.util';
import { ProductTelemetryService } from '../../core/services/product-telemetry.service';
import type { Protocolo } from '../../core/services/protocolos.service';

type AbaFicha = 'dados' | 'estatisticas' | 'protocolos' | 'historico' | 'relacionamento';
type FiltroProtocolo = 'all' | 'pending' | 'approved' | 'rejected' | 'revoked';
type CategoriaNotaRelacionamento =
  | 'geral'
  | 'contato'
  | 'orcamento'
  | 'retorno'
  | 'agendamento'
  | 'preferencia';

const CATEGORIAS_NOTA_RELACIONAMENTO: Array<{ id: CategoriaNotaRelacionamento; label: string }> = [
  { id: 'geral', label: 'Geral' },
  { id: 'contato', label: 'Contato' },
  { id: 'orcamento', label: 'Orçamento' },
  { id: 'retorno', label: 'Retorno' },
  { id: 'agendamento', label: 'Agendamento' },
  { id: 'preferencia', label: 'Preferência' },
];

@Component({
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  selector: 'app-pessoas-detalhe',
  standalone: true,
  host: { class: 'n-page n-page--flush' },
  imports: [
    ...NORD_FORM_IMPORTS,
    CommonModule,
    RouterLink,
    ZmSkeletonPessoaDetalheComponent,
    GestgoCardComponent,
    ZmPageBackLinkComponent,
  ],
  templateUrl: './pessoas-detalhe.component.html',
  styleUrls: ['./pessoas-detalhe.component.css'],
})
export class PessoasDetalheComponent implements OnInit {
  pessoa: PessoaDetalhe | null = null;
  readonly carregando = signal(true);
  erro = '';
  inativando = false;
  solicitandoReconsentimento = false;
  abaAtiva: AbaFicha = 'dados';
  filtroProtocolos: FiltroProtocolo = 'all';
  cpfRevelado = false;
  historico: PessoaHistoricoItem[] = [];
  historicoCarregando = false;
  historicoErro = '';

  relacionamento: PessoaRelationshipOverview | null = null;
  relacionamentoCarregando = false;
  relacionamentoErro = '';
  relacionamentoSalvando = false;
  readonly categoriasNotaRelacionamento = CATEGORIAS_NOTA_RELACIONAMENTO;
  novaNotaCorpo = '';
  novaNotaCategoria: CategoriaNotaRelacionamento = 'geral';
  novaTagNome = '';
  novaTarefaTitulo = '';
  novaTarefaDescricao = '';
  oportunidades: CommercialOpportunity[] = [];
  novaOportunidadeTitulo = '';
  novaOportunidadeValor = '';

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private pessoasService = inject(PessoasService);
  private oportunidadesService = inject(OportunidadesService);
  private toast = inject(ToastService);
  private confirm = inject(ConfirmDialogService);
  private productTelemetry = inject(ProductTelemetryService);
  private auth = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);

  get podeInativar(): boolean {
    return this.auth.hasPermission('people.deactivate');
  }

  get podeSolicitarReconsentimento(): boolean {
    return this.pessoa?.consent_summary?.status?.toLowerCase() === 'expired';
  }

  temConsentimentoValido(): boolean {
    const s = this.pessoa?.consent_summary?.status?.toLowerCase();
    return s === 'valid';
  }

  /** Timeline no formato da referência: protocolos + cadastro. */
  linhaDoTempo(): Array<{ id: string; title: string; sub: string; at: string; icon: string; route?: string }> {
    const p = this.pessoa;
    if (!p) return [];
    const events: Array<{ id: string; title: string; sub: string; at: string; icon: string; route?: string; sort: number }> = [];

    if (this.historico.length > 0) {
      for (const item of this.historico) {
        const at = item.occurred_at || '';
        const title = item.kind === 'protocol' ? 'Protocolo criado' : item.kind === 'document_send' ? 'Envio de documento' : item.title;
        const subParts = [
          item.protocol_number,
          item.title && item.kind === 'protocol' ? item.title : null,
          item.channel,
        ].filter(Boolean);
        events.push({
          id: `${item.kind}-${item.id}`,
          title,
          sub: subParts.join(' · ') || this.labelHistoricoKind(item.kind),
          at,
          icon: item.kind === 'protocol' ? 'description' : item.kind === 'document_send' ? 'send' : 'person',
          route: item.route_hint || undefined,
          sort: new Date(at).getTime() || 0,
        });
      }
    } else {
      for (const pr of p.recent_protocols ?? []) {
        const at = pr.submitted_at || pr.created_at || '';
        events.push({
          id: `proto-${pr.id}`,
          title: 'Protocolo criado',
          sub: [pr.protocol_number || pr.id, pr.template_name].filter(Boolean).join(' · '),
          at,
          icon: 'description',
          route: `/protocolos/${pr.id}`,
          sort: new Date(at).getTime() || 0,
        });
      }
    }

    if (p.created_at) {
      events.push({
        id: 'cadastro',
        title: 'Pessoa cadastrada',
        sub: `Código ${p.code}`,
        at: p.created_at,
        icon: 'person',
        sort: new Date(p.created_at).getTime() || 0,
      });
    }

    return events
      .sort((a, b) => b.sort - a.sort)
      .map(({ sort: _s, ...rest }) => rest);
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id || Number.isNaN(Number(id))) {
      this.carregando.set(false);
      this.erro = 'ID inválido';
      return;
    }

    this.carregando.set(true);
    this.erro = '';
    this.pessoa = null;
    this.relacionamento = null;
    this.relacionamentoErro = '';

    this.pessoasService
      .get(Number(id))
      .pipe(finalize(() => this.carregando.set(false)))
      .subscribe({
        next: (p) => {
          if (!p?.id) {
            this.pessoa = null;
            this.erro = 'Pessoa não encontrada.';
            return;
          }
          this.pessoa = p;
          this.erro = '';
        },
        error: () => {
          this.pessoa = null;
          this.erro = 'Pessoa não encontrada.';
        },
      });
  }

  setAbaAtiva(aba: AbaFicha): void {
    this.abaAtiva = aba;
    if (aba === 'historico' && this.pessoa && !this.historico.length && !this.historicoCarregando) {
      this.carregarHistorico();
    }
    if (aba === 'relacionamento' && this.pessoa && !this.relacionamento && !this.relacionamentoCarregando) {
      this.carregarRelacionamento();
    }
  }

  filtrarProtocolos(filtro: FiltroProtocolo): void {
    this.filtroProtocolos = filtro;
    this.abaAtiva = 'protocolos';
  }

  limparFiltroProtocolos(): void {
    this.filtroProtocolos = 'all';
  }

  protocolosFiltrados(): Protocolo[] {
    const list = this.pessoa?.recent_protocols ?? [];
    if (this.filtroProtocolos === 'all') return list;
    return list.filter((p) => (p.status || '').toLowerCase() === this.filtroProtocolos);
  }

  totalProtocolos(): number {
    return this.pessoa?.stats?.protocols_count ?? this.pessoa?.recent_protocols?.length ?? 0;
  }

  ultimoProtocoloLabel(): string {
    const raw = this.pessoa?.last_protocol_at
      ?? this.pessoa?.recent_protocols?.[0]?.submitted_at
      ?? this.pessoa?.recent_protocols?.[0]?.created_at;
    if (!raw) return '—';
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return '—';
    const hoje = new Date();
    const a = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
    const b = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const diff = Math.round((a.getTime() - b.getTime()) / 864e5);
    if (diff === 0) return 'Hoje';
    if (diff === 1) return 'Ontem';
    return formatarDataBr(d) || '—';
  }

  iniciais(name: string): string {
    return name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0])
      .join('')
      .toUpperCase();
  }

  copiar(texto: string): void {
    void navigator.clipboard?.writeText(texto);
  }

  telefoneHref(phone: string): string {
    return phone.replace(/\D/g, '');
  }

  /** MSG-03A — abre conversa WhatsApp (sem marcar entrega). */
  abrirWhatsapp(phone: string, nome?: string | null): void {
    const saudacao = nome?.trim() ? `Olá, ${nome.trim()}!` : 'Olá!';
    openWhatsappShare(saudacao, phone);
  }

  /** PAC-05 — deep-link para Envios com pessoa + modelo sugerido. */
  queryParamsEnvioDocumento(): Record<string, string | number> {
    if (!this.pessoa) return {};
    const params: Record<string, string | number> = { person_id: this.pessoa.id };
    const templateId = this.sugerirTemplateIdEnvio();
    if (templateId) params['template_id'] = templateId;
    return params;
  }

  /** OPS-11 / PAC-05 — telemetria ao abrir envio recorrente (sem PII). */
  onEnviarDocumentoClick(): void {
    this.productTelemetry.trackRecurringPatientDocumentSend({
      template_id: this.sugerirTemplateIdEnvio(),
      consent_status: this.pessoa?.consent_summary?.status ?? null,
    });
  }

  private sugerirTemplateIdEnvio(): number | null {
    const consent = this.pessoa?.consent_summary;
    const consentTid = Number(consent?.template_id ?? 0);
    // Consentimento expirado / ausente: prioriza o mesmo modelo do último termo.
    if (consentTid > 0 && consent?.status?.toLowerCase() !== 'valid') {
      return consentTid;
    }
    for (const pr of this.pessoa?.recent_protocols ?? []) {
      const tid = Number(pr.template_id ?? 0);
      if (tid > 0) return tid;
    }
    return consentTid > 0 ? consentTid : null;
  }

  utilitarioQueryParams(): Record<string, string> {
    if (!this.pessoa) return {};
    return toolPersonQueryParams(this.pessoa);
  }

  cpfVisivel(): string {
    const raw = this.pessoa?.cpf ?? '';
    const d = digitsOnlyCpf(raw);
    if (!d) return raw || '—';
    if (this.cpfRevelado) return formatCpfDisplay(d);
    if (d.length >= 11) return `***.${d.slice(3, 6)}.***-**`;
    return raw;
  }

  alternarCpf(): void {
    this.cpfRevelado = !this.cpfRevelado;
  }

  idadeAnos(): number | null {
    const birth = this.pessoa?.birth_date;
    if (!birth) return this.pessoa?.age ?? null;
    const b = new Date(birth);
    if (Number.isNaN(b.getTime())) return this.pessoa?.age ?? null;
    const now = new Date();
    let age = now.getFullYear() - b.getFullYear();
    if (now < new Date(now.getFullYear(), b.getMonth(), b.getDate())) age--;
    return age;
  }

  mesmaDataCadastro(): boolean {
    if (!this.pessoa?.created_at || !this.pessoa?.updated_at) return false;
    const a = new Date(this.pessoa.created_at).getTime();
    const b = new Date(this.pessoa.updated_at).getTime();
    if (Number.isNaN(a) || Number.isNaN(b)) return false;
    return Math.abs(a - b) < 60_000;
  }

  consentBadgeVariant(): 'success' | 'warning' | 'danger' | 'neutral' {
    const s = this.pessoa?.consent_summary?.status?.toLowerCase();
    if (s === 'valid') return 'success';
    if (s === 'pending' || s === 'expired') return 'warning';
    if (s === 'revoked') return 'danger';
    return 'neutral';
  }

  distribuicao(): Array<{ key: string; label: string; count: number; pct: number; color: string }> {
    const stats = this.pessoa?.stats;
    if (!stats) return [];
    const total = stats.protocols_count || 0;
    const parts = [
      { key: 'pending', label: 'Pendente', count: stats.pending_protocols || 0, color: '#e8a300' },
      { key: 'approved', label: 'Aprovado', count: stats.approved_protocols || 0, color: '#12b886' },
      { key: 'rejected', label: 'Reprovado', count: stats.rejected_protocols || 0, color: '#d64545' },
      { key: 'revoked', label: 'Revogado', count: stats.revoked_protocols || 0, color: '#8a9494' },
    ];
    return parts
      .filter((p) => p.count > 0)
      .map((p) => ({ ...p, pct: total > 0 ? (p.count / total) * 100 : 0 }));
  }

  dataFormatada(val: string | undefined | null): string {
    return formatarDataHoraBr(val) || '—';
  }

  formatarDataCurta(val: string | undefined | null): string {
    return formatarDataBr(val) || '—';
  }

  dataCurta(val: string | undefined | null): string {
    return formatarDataBr(val) || '—';
  }

  horaCurta(val: string | undefined | null): string {
    if (!val) return '';
    const d = new Date(val);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }

  statusProtocolo(s: string): string {
    const map: Record<string, string> = {
      pending: 'Pendente',
      approved: 'Aprovado',
      rejected: 'Reprovado',
      revoked: 'Revogado',
    };
    return map[s?.toLowerCase()] ?? s;
  }

  badgeProtocoloVariant(status: string): 'warning' | 'success' | 'danger' | 'neutral' {
    const s = status?.toLowerCase();
    if (s === 'pending') return 'warning';
    if (s === 'approved') return 'success';
    if (s === 'revoked') return 'neutral';
    return 'danger';
  }

  carregarHistorico(): void {
    if (!this.pessoa) return;
    this.historicoCarregando = true;
    this.historicoErro = '';
    this.pessoasService.historicoDocumental(this.pessoa.id).subscribe({
      next: (items) => {
        this.historico = items;
        this.historicoCarregando = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.historicoCarregando = false;
        this.historicoErro = 'Não foi possível carregar o histórico documental.';
        this.cdr.markForCheck();
      },
    });
  }

  carregarRelacionamento(): void {
    if (!this.pessoa) return;
    this.relacionamentoCarregando = true;
    this.relacionamentoErro = '';
    this.pessoasService.getRelationship(this.pessoa.id).subscribe({
      next: (overview) => {
        this.relacionamento = {
          ...overview,
          notes: overview.notes ?? [],
          tags: overview.tags ?? [],
          tasks: overview.tasks ?? [],
        };
        this.relacionamentoCarregando = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.relacionamentoCarregando = false;
        this.relacionamentoErro = 'Não foi possível carregar o relacionamento.';
        this.cdr.markForCheck();
      },
    });
    this.oportunidadesService.list({ person_id: this.pessoa.id }).subscribe({
      next: (list) => {
        this.oportunidades = list ?? [];
        this.cdr.markForCheck();
      },
      error: () => {
        this.oportunidades = [];
        this.cdr.markForCheck();
      },
    });
  }

  rotuloEtapaOportunidade(stage?: string | null): string {
    const map: Record<string, string> = {
      new: 'Novo interessado',
      contacted: 'Contato realizado',
      evaluation_scheduled: 'Avaliação agendada',
      quote_presented: 'Orçamento apresentado',
      negotiating: 'Em negociação',
      won: 'Fechado',
      lost: 'Perdido',
    };
    return map[(stage ?? '').toLowerCase()] ?? stage ?? '—';
  }

  onNovaOportunidadeTituloInput(event: Event): void {
    this.novaOportunidadeTitulo = (event.target as HTMLInputElement).value ?? '';
  }

  onNovaOportunidadeValorInput(event: Event): void {
    this.novaOportunidadeValor = (event.target as HTMLInputElement).value ?? '';
  }

  criarOportunidadePessoa(): void {
    if (!this.pessoa || this.relacionamentoSalvando) return;
    const title = this.novaOportunidadeTitulo.trim();
    if (!title) {
      this.toast.error('Informe o título', 'Descreva o interesse comercial.');
      return;
    }
    const valorRaw = this.novaOportunidadeValor.trim().replace(',', '.');
    this.relacionamentoSalvando = true;
    this.oportunidadesService
      .create({
        title,
        person_id: this.pessoa.id,
        stage: 'new',
        estimated_value: valorRaw ? Number(valorRaw) : null,
      })
      .subscribe({
        next: (created) => {
          this.relacionamentoSalvando = false;
          this.oportunidades = [created, ...this.oportunidades];
          this.novaOportunidadeTitulo = '';
          this.novaOportunidadeValor = '';
          this.toast.success('Oportunidade criada', created.title);
          this.cdr.markForCheck();
        },
        error: (err) => {
          this.relacionamentoSalvando = false;
          this.toast.error('Erro', err.error?.message ?? 'Não foi possível criar a oportunidade.');
          this.cdr.markForCheck();
        },
      });
  }

  notasRelacionamento(): PessoaRelationshipNote[] {
    const notes = this.relacionamento?.notes ?? [];
    return [...notes].sort((a, b) => {
      const ta = new Date(a.created_at ?? 0).getTime();
      const tb = new Date(b.created_at ?? 0).getTime();
      return tb - ta;
    });
  }

  tarefasRelacionamento(): PessoaRelationshipTask[] {
    const tasks = this.relacionamento?.tasks ?? [];
    return [...tasks].sort((a, b) => {
      const ta = new Date(a.created_at ?? 0).getTime();
      const tb = new Date(b.created_at ?? 0).getTime();
      return tb - ta;
    });
  }

  labelCategoriaNota(categoria: string | null | undefined): string {
    const id = (categoria ?? 'geral').toLowerCase() as CategoriaNotaRelacionamento;
    return CATEGORIAS_NOTA_RELACIONAMENTO.find((c) => c.id === id)?.label ?? categoria ?? 'Geral';
  }

  labelStatusTarefa(status: string | null | undefined): string {
    const s = (status ?? 'open').toLowerCase();
    if (s === 'done' || s === 'completed') return 'Concluída';
    if (s === 'cancelled' || s === 'canceled') return 'Cancelada';
    return 'Aberta';
  }

  onNovaNotaCorpoInput(event: Event): void {
    const el = event.target as HTMLTextAreaElement;
    this.novaNotaCorpo = el.value ?? '';
  }

  onNovaNotaCategoriaChange(event: Event): void {
    const el = event.target as HTMLSelectElement;
    this.novaNotaCategoria = (el.value as CategoriaNotaRelacionamento) || 'geral';
  }

  onNovaTagNomeInput(event: Event): void {
    const el = event.target as HTMLInputElement;
    this.novaTagNome = el.value ?? '';
  }

  onNovaTarefaTituloInput(event: Event): void {
    const el = event.target as HTMLInputElement;
    this.novaTarefaTitulo = el.value ?? '';
  }

  onNovaTarefaDescricaoInput(event: Event): void {
    const el = event.target as HTMLTextAreaElement;
    this.novaTarefaDescricao = el.value ?? '';
  }

  adicionarNotaRelacionamento(): void {
    if (!this.pessoa || this.relacionamentoSalvando) return;
    const body = this.novaNotaCorpo.trim();
    if (!body) {
      this.toast.error('Nota vazia', 'Digite o texto da nota.');
      return;
    }
    this.relacionamentoSalvando = true;
    this.pessoasService
      .createRelationshipNote(this.pessoa.id, { body, category: this.novaNotaCategoria })
      .subscribe({
        next: (note) => {
          this.relacionamentoSalvando = false;
          if (this.relacionamento) {
            this.relacionamento = {
              ...this.relacionamento,
              notes: [note, ...this.relacionamento.notes],
              notes_count: (this.relacionamento.notes_count ?? this.relacionamento.notes.length) + 1,
            };
          }
          this.novaNotaCorpo = '';
          this.novaNotaCategoria = 'geral';
          this.toast.success('Nota registrada', '');
          this.cdr.markForCheck();
        },
        error: (err) => {
          this.relacionamentoSalvando = false;
          this.toast.error('Erro', err.error?.message ?? 'Não foi possível salvar a nota.');
          this.cdr.markForCheck();
        },
      });
  }

  async excluirNotaRelacionamento(note: PessoaRelationshipNote): Promise<void> {
    if (!this.pessoa || this.relacionamentoSalvando) return;
    const ok = await this.confirm.request({
      title: 'Excluir nota?',
      message: 'A nota será removida do relacionamento desta pessoa.',
      confirmLabel: 'Excluir',
      variant: 'danger',
    });
    if (!ok) return;
    this.relacionamentoSalvando = true;
    this.pessoasService.deleteRelationshipNote(this.pessoa.id, note.id).subscribe({
      next: () => {
        this.relacionamentoSalvando = false;
        if (this.relacionamento) {
          const notes = this.relacionamento.notes.filter((n) => n.id !== note.id);
          this.relacionamento = {
            ...this.relacionamento,
            notes,
            notes_count: Math.max(0, (this.relacionamento.notes_count ?? notes.length + 1) - 1),
          };
        }
        this.toast.success('Nota excluída', '');
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.relacionamentoSalvando = false;
        this.toast.error('Erro', err.error?.message ?? 'Não foi possível excluir a nota.');
        this.cdr.markForCheck();
      },
    });
  }

  adicionarTagRelacionamento(): void {
    if (!this.pessoa || this.relacionamentoSalvando) return;
    const name = this.novaTagNome.trim();
    if (!name) {
      this.toast.error('Tag vazia', 'Informe o nome da tag.');
      return;
    }
    this.relacionamentoSalvando = true;
    this.pessoasService.assignRelationshipTag(this.pessoa.id, { name }).subscribe({
      next: (tag) => {
        this.relacionamentoSalvando = false;
        if (this.relacionamento) {
          const exists = this.relacionamento.tags.some((t) => t.id === tag.id);
          const tags = exists
            ? this.relacionamento.tags.map((t) => (t.id === tag.id ? tag : t))
            : [...this.relacionamento.tags, tag];
          this.relacionamento = {
            ...this.relacionamento,
            tags,
            tags_count: exists ? this.relacionamento.tags_count : (this.relacionamento.tags_count ?? tags.length - 1) + 1,
          };
        }
        this.novaTagNome = '';
        this.toast.success('Tag adicionada', '');
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.relacionamentoSalvando = false;
        this.toast.error('Erro', err.error?.message ?? 'Não foi possível adicionar a tag.');
        this.cdr.markForCheck();
      },
    });
  }

  removerTagRelacionamento(tag: PessoaRelationshipTag): void {
    if (!this.pessoa || this.relacionamentoSalvando) return;
    this.relacionamentoSalvando = true;
    this.pessoasService.removeRelationshipTag(this.pessoa.id, tag.id).subscribe({
      next: () => {
        this.relacionamentoSalvando = false;
        if (this.relacionamento) {
          const tags = this.relacionamento.tags.filter((t) => t.id !== tag.id);
          this.relacionamento = {
            ...this.relacionamento,
            tags,
            tags_count: Math.max(0, (this.relacionamento.tags_count ?? tags.length + 1) - 1),
          };
        }
        this.toast.success('Tag removida', '');
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.relacionamentoSalvando = false;
        this.toast.error('Erro', err.error?.message ?? 'Não foi possível remover a tag.');
        this.cdr.markForCheck();
      },
    });
  }

  criarTarefaRelacionamento(): void {
    if (!this.pessoa || this.relacionamentoSalvando) return;
    const title = this.novaTarefaTitulo.trim();
    if (!title) {
      this.toast.error('Título obrigatório', 'Informe o título da tarefa.');
      return;
    }
    const description = this.novaTarefaDescricao.trim() || null;
    this.relacionamentoSalvando = true;
    this.pessoasService.createRelationshipTask(this.pessoa.id, { title, description }).subscribe({
      next: (task) => {
        this.relacionamentoSalvando = false;
        if (this.relacionamento) {
          this.relacionamento = {
            ...this.relacionamento,
            tasks: [task, ...this.relacionamento.tasks],
            open_tasks_count:
              (task.status ?? 'open').toLowerCase() === 'open'
                ? (this.relacionamento.open_tasks_count ?? 0) + 1
                : this.relacionamento.open_tasks_count,
          };
        }
        this.novaTarefaTitulo = '';
        this.novaTarefaDescricao = '';
        this.toast.success('Tarefa criada', '');
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.relacionamentoSalvando = false;
        this.toast.error('Erro', err.error?.message ?? 'Não foi possível criar a tarefa.');
        this.cdr.markForCheck();
      },
    });
  }

  labelHistoricoKind(kind: string): string {
    if (kind === 'protocol') return 'Protocolo';
    if (kind === 'document_send') return 'Envio';
    return kind;
  }

  async inativar(): Promise<void> {
    if (!this.pessoa || !this.podeInativar) return;
    const ok = await this.confirm.request({
      title: 'Inativar pessoa?',
      message: 'A ficha ficará inativa. Formulários públicos com código não aceitarão mais esta pessoa até reativar.',
      confirmLabel: 'Sim, inativar',
      variant: 'danger',
    });
    if (!ok) return;
    this.inativando = true;
    this.pessoasService.destroy(this.pessoa.id).subscribe({
      next: () => {
        this.inativando = false;
        this.toast.success('Pessoa inativada', '');
        this.router.navigate(['/pessoas']);
      },
      error: (err) => {
        this.inativando = false;
        this.toast.error('Erro', err.error?.message ?? 'Não foi possível inativar.');
      },
    });
  }

  async solicitarReconsentimento(): Promise<void> {
    if (!this.pessoa || !this.podeSolicitarReconsentimento) return;
    const ok = await this.confirm.request({
      title: 'Solicitar reconsentimento?',
      message:
        'Será preparado um novo link do termo (e-mail automático ou compartilhamento manual no WhatsApp da ficha).',
      confirmLabel: 'Enviar link',
    });
    if (!ok) return;
    this.solicitandoReconsentimento = true;
    this.pessoasService.solicitarReconsentimento(this.pessoa.id).subscribe({
      next: (res) => {
        this.solicitandoReconsentimento = false;
        this.productTelemetry.trackReconsentRequested({
          template_id: this.pessoa?.consent_summary?.template_id ?? null,
          document_send_id: res.send_id ?? null,
          delivery_mode: res.delivery_mode ?? null,
          consent_status: this.pessoa?.consent_summary?.status ?? null,
        });
        if (res.delivery_mode === 'manual' && res.share_message) {
          this.productTelemetry.trackDocumentShare({
            source: 'pessoas',
            channel: 'whatsapp',
            template_id: this.pessoa?.consent_summary?.template_id ?? null,
            document_send_id: res.send_id ?? null,
          });
          openWhatsappShare(res.share_message, res.recipient_phone ?? this.pessoa?.phone ?? null);
          this.toast.success(
            'WhatsApp',
            'Link gerado. Abra o WhatsApp e envie a mensagem — não marcamos como entregue.',
          );
        } else {
          this.toast.success('Reconsentimento enviado', res.message);
        }
      },
      error: (err) => {
        this.solicitandoReconsentimento = false;
        this.toast.error('Erro', err.error?.message ?? 'Não foi possível solicitar reconsentimento.');
      },
    });
  }
}
