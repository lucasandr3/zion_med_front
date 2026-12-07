import { Component, OnInit, OnDestroy, inject, Signal, ChangeDetectionStrategy, signal, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { GestgoCardComponent } from '@/shared/components/card/card.component';
import { GestgoBadgeComponent } from '@/shared/components/badge/badge.component';

import {
  PlataformaService,
  PlatformTenantClinic,
  PlatformTenantCommercial,
  PlatformTenantDetail,
  PlatformRelationshipNote,
  PlatformTenantTask,
  PlatformTenantTimeline,
  PlatformTenantTimelineEvent,
  PlatformAccountHealth,
} from '../../../core/services/plataforma.service';
import { PlataformaHeaderService } from '../../../core/services/plataforma-header.service';
import { ConfirmDialogService } from '../../../core/services/confirm-dialog.service';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingService } from '../../../shared/services/loading.service';
import { ZmSkeletonListComponent } from '../../../shared/components/skeletons';
import { ZmEmptyStateComponent, ZmPageBackLinkComponent } from '../../../shared/components/ui';
import { statusAssinaturaOuCobrancaPt } from '../../../core/utils/status-labels-pt';

type AbaClienteDetalhe = 'visao' | 'relacionamento' | 'notas' | 'tarefas' | 'atividade' | 'empresas';

const CATEGORIAS_NOTA: { id: string; label: string }[] = [
  { id: 'geral', label: 'Geral' },
  { id: 'comercial', label: 'Comercial' },
  { id: 'onboarding', label: 'Onboarding' },
  { id: 'suporte', label: 'Suporte' },
  { id: 'financeiro', label: 'Financeiro' },
  { id: 'risco', label: 'Risco' },
];

const ETAPAS_COMERCIAIS: { id: string; label: string }[] = [
  { id: 'new_lead', label: 'Novo lead' },
  { id: 'contacted', label: 'Contatado' },
  { id: 'negotiating', label: 'Em negociação' },
  { id: 'converted', label: 'Convertido' },
  { id: 'lost', label: 'Perdido' },
];

const ETAPAS_ADOCAO: { id: string; label: string }[] = [
  { id: 'not_started', label: 'Não iniciado' },
  { id: 'onboarding', label: 'Em onboarding' },
  { id: 'activated', label: 'Ativado' },
  { id: 'healthy', label: 'Saudável' },
  { id: 'attention', label: 'Em atenção' },
  { id: 'at_risk', label: 'Em risco' },
  { id: 'inactive', label: 'Inativo' },
];

const PRIORIDADES_TAREFA: { id: string; label: string }[] = [
  { id: 'low', label: 'Baixa' },
  { id: 'normal', label: 'Normal' },
  { id: 'high', label: 'Alta' },
];

@Component({
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  selector: 'app-plataforma-cliente-detalhe',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'n-page n-page--flush' },
  imports: [
    GestgoCardComponent,
    GestgoBadgeComponent,
    ZmSkeletonListComponent,
    ZmEmptyStateComponent,
    ZmPageBackLinkComponent],
  templateUrl: './plataforma-cliente-detalhe.component.html',
  styleUrl: './plataforma-cliente-detalhe.component.css',
})
export class PlataformaClienteDetalheComponent implements OnInit, OnDestroy {
  protected readonly rotuloStatusAssinaturaCobranca = statusAssinaturaOuCobrancaPt;

  showSkeleton!: Signal<boolean>;
  readonly listaPronta = signal(false);
  readonly estadoErro = signal(false);
  readonly excluindo = signal(false);
  readonly data = signal<PlatformTenantDetail | null>(null);
  readonly abaAtiva = signal<AbaClienteDetalhe>('visao');
  readonly categoriasNota = CATEGORIAS_NOTA;
  readonly etapasComerciais = ETAPAS_COMERCIAIS;
  readonly etapasAdocao = ETAPAS_ADOCAO;
  readonly prioridadesTarefa = PRIORIDADES_TAREFA;

  readonly notas = signal<PlatformRelationshipNote[]>([]);
  readonly notasCarregando = signal(false);
  readonly novaNotaCorpo = signal('');
  readonly novaNotaCategoria = signal('geral');
  readonly salvandoNota = signal(false);
  readonly excluindoNotaId = signal<number | null>(null);

  readonly tarefas = signal<PlatformTenantTask[]>([]);
  readonly tarefasCarregando = signal(false);
  readonly novaTarefaTitulo = signal('');
  readonly novaTarefaDescricao = signal('');
  readonly novaTarefaPrioridade = signal('normal');
  readonly salvandoTarefa = signal(false);
  readonly concluindoTarefaId = signal<number | null>(null);

  readonly timeline = signal<PlatformTenantTimeline | null>(null);
  readonly timelineCarregando = signal(false);

  readonly commercialForm = signal<Partial<PlatformTenantCommercial>>({});
  readonly commercialSalvando = signal(false);
  readonly health = signal<PlatformAccountHealth | null>(null);
  readonly healthAvaliando = signal(false);

  clinicasExpandidas = new Set<number>();
  private tenantId: number | null = null;

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private plataformaService = inject(PlataformaService);
  private headerService = inject(PlataformaHeaderService);
  private confirm = inject(ConfirmDialogService);
  private toast = inject(ToastService);
  private loadingService = inject(LoadingService);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    this.tenantId = +id;
    const { data$, showSkeleton } = this.loadingService.loadWithThreshold(this.plataformaService.getTenant(this.tenantId));
    this.showSkeleton = showSkeleton;
    data$.subscribe({
      next: (res) => {
        this.listaPronta.set(true);
        this.data.set(res.data);
        this.syncCommercialForm(res.data?.commercial);
        if (res.data?.commercial?.health_score != null || res.data?.commercial?.health_label) {
          this.health.set({
            tenant_id: res.data.tenant.id,
            score: res.data.commercial.health_score ?? null,
            label: res.data.commercial.health_label ?? 'not_evaluated',
            evaluated_at: res.data.commercial.health_evaluated_at ?? null,
            adoption_stage: res.data.commercial.adoption_stage ?? null,
          });
        }
        if (res.data?.tenant) {
          this.headerService.setHeader(
            'Cliente',
            res.data.tenant.name + ' · ' + res.data.tenant.slug,
          );
        }
      },
      error: () => {
        this.listaPronta.set(true);
        this.estadoErro.set(true);
      },
    });
  }

  ngOnDestroy(): void {
    this.headerService.clearHeader();
  }

  iniciais(nome: string): string {
    const partes = (nome || '').trim().split(/\s+/).filter(Boolean);
    if (partes.length === 0) return '?';
    if (partes.length === 1) return partes[0].charAt(0).toUpperCase();
    return (partes[0].charAt(0) + partes[partes.length - 1].charAt(0)).toUpperCase();
  }

  alternarDetalhes(clinicId: number): void {
    if (this.clinicasExpandidas.has(clinicId)) {
      this.clinicasExpandidas.delete(clinicId);
    } else {
      this.clinicasExpandidas.add(clinicId);
    }
  }

  detalheExpandido(clinicId: number): boolean {
    return this.clinicasExpandidas.has(clinicId);
  }

  formatarData(iso?: string | null): string {
    if (!iso) return '—';
    try {
      const d = new Date(iso);
      return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    } catch {
      return iso;
    }
  }

  formatarDataHora(iso?: string | null): string {
    if (!iso) return '—';
    try {
      const d = new Date(iso);
      return d.toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return iso;
    }
  }

  formatarValor(valor?: number | null): string {
    if (valor == null) return '—';
    return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  formatarDocumento(doc?: string | null): string {
    if (!doc) return '—';
    const digits = doc.replace(/\D/g, '');
    if (digits.length === 14) {
      return digits.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5');
    }
    if (digits.length === 11) {
      return digits.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4');
    }
    return doc;
  }

  badgeTipoStatus(status?: string | null): 'default' | 'secondary' | 'destructive' | 'outline' {
    const k = (status ?? '').toLowerCase();
    if (['active', 'ok', 'paid', 'received', 'confirmed'].includes(k)) return 'default';
    if (['trial', 'trialing', 'attention', 'pending', 'past_due'].includes(k)) return 'secondary';
    if (['blocked', 'inactive', 'canceled', 'cancelled', 'unpaid', 'overdue'].includes(k)) return 'destructive';
    return 'outline';
  }

  badgeTipoAcesso(acesso?: boolean): 'default' | 'destructive' {
    return acesso ? 'default' : 'destructive';
  }

  planoRotulo(clinic: PlatformTenantClinic): string {
    if (clinic.plan_name) return clinic.plan_name;
    return clinic.plan_key ?? '—';
  }

  clinicaPrincipal(detail: PlatformTenantDetail): PlatformTenantClinic | null {
    return detail.clinics[0] ?? null;
  }

  statusPrincipal(clinic: PlatformTenantClinic): string | null {
    return clinic.billing_status || clinic.subscription_status || null;
  }

  possuiAcessoBloqueado(detail: PlatformTenantDetail): boolean {
    return detail.clinics.some((clinic) => clinic.can_access_app === false);
  }

  possuiIntegracoes(clinic: PlatformTenantClinic): boolean {
    return !!clinic.whatsapp_notifications_enabled || !!clinic.feegow_enabled;
  }

  linkWhatsapp(clinic: PlatformTenantClinic | null): string | null {
    if (!clinic?.phone) return null;
    const digits = clinic.phone.replace(/\D/g, '');
    if (!digits) return null;
    return `https://wa.me/${digits.startsWith('55') ? digits : `55${digits}`}`;
  }

  abrirWhatsapp(clinic: PlatformTenantClinic | null): void {
    const link = this.linkWhatsapp(clinic);
    if (link) window.open(link, '_blank', 'noopener,noreferrer');
  }

  enviarEmail(clinic: PlatformTenantClinic | null): void {
    if (clinic?.contact_email) window.location.href = `mailto:${clinic.contact_email}`;
  }

  statusAcesso(detail: PlatformTenantDetail): string {
    if (this.possuiAcessoBloqueado(detail)) return 'Acesso bloqueado';
    if (detail.clinics.some((clinic) => clinic.is_on_trial)) return 'Período de teste';
    return 'Acesso liberado';
  }

  limiteUsuarios(clinic: PlatformTenantClinic): string {
    const max = clinic.max_users;
    if (max == null) return `${clinic.users_count}`;
    return `${clinic.users_count}/${max}`;
  }

  selecionarAba(aba: AbaClienteDetalhe): void {
    this.abaAtiva.set(aba);
    const id = this.tenantId ?? this.data()?.tenant?.id;
    if (id == null) return;
    if (aba === 'notas') this.carregarNotas(id);
    if (aba === 'tarefas') this.carregarTarefas(id);
    if (aba === 'atividade') this.carregarTimeline(id);
  }

  irParaAba(aba: AbaClienteDetalhe): void {
    this.selecionarAba(aba);
  }

  rotuloEtapaComercial(valor?: string | null): string {
    if (!valor) return '—';
    return ETAPAS_COMERCIAIS.find((e) => e.id === valor)?.label ?? valor;
  }

  rotuloEtapaAdocao(valor?: string | null): string {
    if (!valor) return '—';
    return ETAPAS_ADOCAO.find((e) => e.id === valor)?.label ?? valor;
  }

  rotuloCategoriaNota(valor?: string | null): string {
    if (!valor) return 'Geral';
    return CATEGORIAS_NOTA.find((c) => c.id === valor)?.label ?? valor;
  }

  rotuloPrioridadeTarefa(valor?: string | null): string {
    if (!valor) return 'Normal';
    return PRIORIDADES_TAREFA.find((p) => p.id === valor)?.label ?? valor;
  }

  rotuloStatusTarefa(status?: string | null): string {
    const k = (status ?? 'open').toLowerCase();
    if (['done', 'completed', 'concluida', 'concluída'].includes(k)) return 'Concluída';
    if (['cancelled', 'canceled', 'cancelada'].includes(k)) return 'Cancelada';
    if (['in_progress', 'progress'].includes(k)) return 'Em andamento';
    return 'Pendente';
  }

  tarefaAberta(task: PlatformTenantTask): boolean {
    const k = (task.status ?? 'open').toLowerCase();
    return !['done', 'completed', 'concluida', 'concluída', 'cancelled', 'canceled', 'cancelada'].includes(k);
  }

  private syncCommercialForm(commercial?: PlatformTenantCommercial | null): void {
    this.commercialForm.set({ ...(commercial ?? {}) });
  }

  patchCommercial(campo: keyof PlatformTenantCommercial, valor: string): void {
    if (campo === 'last_contact_at' || campo === 'next_contact_at') {
      this.commercialForm.update((f) => ({ ...f, [campo]: this.deInputDatetime(valor) }));
      return;
    }
    this.commercialForm.update((f) => ({ ...f, [campo]: valor || null }));
  }

  onCommercialSelect(campo: keyof PlatformTenantCommercial, event: Event): void {
    const el = event.target as HTMLSelectElement;
    this.patchCommercial(campo, el.value);
  }

  rotuloHealth(label?: string | null): string {
    const map: Record<string, string> = {
      healthy: 'Saudável',
      attention: 'Em atenção',
      at_risk: 'Em risco',
      inactive: 'Inativo',
      not_evaluated: 'Ainda não avaliada',
    };
    return map[(label ?? 'not_evaluated').toLowerCase()] ?? label ?? 'Ainda não avaliada';
  }

  avaliarSaude(): void {
    const id = this.tenantId;
    if (!id || this.healthAvaliando()) return;
    this.healthAvaliando.set(true);
    this.plataformaService.evaluateTenantHealth(id).subscribe({
      next: (res) => {
        this.healthAvaliando.set(false);
        this.health.set(res.data);
        this.data.update((d) =>
          d
            ? {
                ...d,
                commercial: {
                  ...(d.commercial ?? {}),
                  health_score: res.data.score ?? null,
                  health_label: res.data.label ?? null,
                  health_evaluated_at: res.data.evaluated_at ?? null,
                  adoption_stage: res.data.adoption_stage ?? d.commercial?.adoption_stage,
                },
              }
            : d,
        );
        this.toast.success('Saúde atualizada', this.rotuloHealth(res.data.label));
      },
      error: () => {
        this.healthAvaliando.set(false);
        this.toast.error('Erro', 'Não foi possível calcular a saúde da conta.');
      },
    });
  }

  salvarComercial(): void {
    const detail = this.data();
    if (!detail?.tenant || this.commercialSalvando()) return;
    this.commercialSalvando.set(true);
    this.plataformaService.updateTenantCommercial(detail.tenant.id, this.commercialForm()).subscribe({
      next: (res) => {
        this.commercialSalvando.set(false);
        this.data.update((d) => (d ? { ...d, commercial: res.data } : d));
        this.commercialForm.set({ ...res.data });
        this.toast.success('Salvo', 'Perfil comercial atualizado.');
      },
      error: () => {
        this.commercialSalvando.set(false);
        this.toast.error('Erro', 'Não foi possível salvar o perfil comercial.');
      },
    });
  }

  carregarNotas(tenantId?: number): void {
    const id = tenantId ?? this.tenantId;
    if (id == null || this.notasCarregando()) return;
    this.notasCarregando.set(true);
    this.plataformaService.getTenantNotes(id).subscribe({
      next: (res) => {
        this.notasCarregando.set(false);
        this.notas.set(res.data ?? []);
      },
      error: () => {
        this.notasCarregando.set(false);
        this.toast.error('Erro', 'Não foi possível carregar as notas.');
      },
    });
  }

  onNovaNotaInput(event: Event): void {
    const el = event.target as HTMLTextAreaElement | null;
    this.novaNotaCorpo.set(el?.value ?? '');
  }

  onNovaNotaCategoria(event: Event): void {
    const el = event.target as HTMLSelectElement;
    this.novaNotaCategoria.set(el.value);
  }

  criarNota(): void {
    const detail = this.data();
    const body = this.novaNotaCorpo().trim();
    if (!detail?.tenant || !body || this.salvandoNota()) return;
    this.salvandoNota.set(true);
    this.plataformaService
      .createTenantNote(detail.tenant.id, { body, category: this.novaNotaCategoria() })
      .subscribe({
        next: (res) => {
          this.salvandoNota.set(false);
          this.novaNotaCorpo.set('');
          this.notas.update((lista) => [res.data, ...lista]);
          this.toast.success('Nota adicionada', 'A anotação foi registrada.');
        },
        error: () => {
          this.salvandoNota.set(false);
          this.toast.error('Erro', 'Não foi possível criar a nota.');
        },
      });
  }

  async excluirNota(nota: PlatformRelationshipNote): Promise<void> {
    const detail = this.data();
    if (!detail?.tenant || this.excluindoNotaId() != null) return;
    const ok = await this.confirm.request({
      title: 'Excluir anotação',
      message: 'Esta ação não pode ser desfeita. Deseja excluir a anotação?',
      confirmLabel: 'Excluir',
      variant: 'danger',
    });
    if (!ok) return;
    this.excluindoNotaId.set(nota.id);
    this.plataformaService.deleteTenantNote(detail.tenant.id, nota.id).subscribe({
      next: () => {
        this.excluindoNotaId.set(null);
        this.notas.update((lista) => lista.filter((n) => n.id !== nota.id));
        this.toast.success('Removida', 'Anotação excluída.');
      },
      error: () => {
        this.excluindoNotaId.set(null);
        this.toast.error('Erro', 'Não foi possível excluir a nota.');
      },
    });
  }

  carregarTarefas(tenantId?: number): void {
    const id = tenantId ?? this.tenantId;
    if (id == null || this.tarefasCarregando()) return;
    this.tarefasCarregando.set(true);
    this.plataformaService.getTenantTasks(id).subscribe({
      next: (res) => {
        this.tarefasCarregando.set(false);
        this.tarefas.set(res.data ?? []);
      },
      error: () => {
        this.tarefasCarregando.set(false);
        this.toast.error('Erro', 'Não foi possível carregar as tarefas.');
      },
    });
  }

  onNovaTarefaTitulo(event: Event): void {
    const el = event.target as HTMLInputElement | null;
    this.novaTarefaTitulo.set(el?.value ?? '');
  }

  onNovaTarefaDescricao(event: Event): void {
    const el = event.target as HTMLTextAreaElement | null;
    this.novaTarefaDescricao.set(el?.value ?? '');
  }

  onNovaTarefaPrioridade(event: Event): void {
    const el = event.target as HTMLSelectElement;
    this.novaTarefaPrioridade.set(el.value);
  }

  criarTarefa(): void {
    const detail = this.data();
    const title = this.novaTarefaTitulo().trim();
    if (!detail?.tenant || !title || this.salvandoTarefa()) return;
    this.salvandoTarefa.set(true);
    this.plataformaService
      .createTenantTask(detail.tenant.id, {
        title,
        description: this.novaTarefaDescricao().trim() || null,
        priority: this.novaTarefaPrioridade(),
      })
      .subscribe({
        next: (res) => {
          this.salvandoTarefa.set(false);
          this.novaTarefaTitulo.set('');
          this.novaTarefaDescricao.set('');
          this.novaTarefaPrioridade.set('normal');
          this.tarefas.update((lista) => [res.data, ...lista]);
          this.toast.success('Tarefa criada', 'Acompanhamento adicionado.');
        },
        error: () => {
          this.salvandoTarefa.set(false);
          this.toast.error('Erro', 'Não foi possível criar a tarefa.');
        },
      });
  }

  async concluirTarefa(task: PlatformTenantTask): Promise<void> {
    if (!this.tarefaAberta(task) || this.concluindoTarefaId() != null) return;
    const ok = await this.confirm.request({
      title: 'Concluir tarefa',
      message: `Marcar "${task.title}" como concluída?`,
      confirmLabel: 'Concluir',
    });
    if (!ok) return;
    this.concluindoTarefaId.set(task.id);
    this.plataformaService.completeRelationshipTask(task.id).subscribe({
      next: () => {
        this.concluindoTarefaId.set(null);
        this.tarefas.update((lista) =>
          lista.map((t) => (t.id === task.id ? { ...t, status: 'done', completed_at: new Date().toISOString() } : t)),
        );
        this.toast.success('Concluída', 'Tarefa atualizada.');
      },
      error: () => {
        this.concluindoTarefaId.set(null);
        this.toast.error('Erro', 'Não foi possível concluir a tarefa.');
      },
    });
  }

  carregarTimeline(tenantId?: number): void {
    const id = tenantId ?? this.tenantId;
    if (id == null || this.timelineCarregando()) return;
    this.timelineCarregando.set(true);
    this.plataformaService.getTenantTimeline(id).subscribe({
      next: (res) => {
        this.timelineCarregando.set(false);
        this.timeline.set(res.data ?? null);
      },
      error: () => {
        this.timelineCarregando.set(false);
        this.timeline.set(null);
      },
    });
  }

  timelineTemApi(): boolean {
    return (this.timeline()?.items?.length ?? 0) > 0;
  }

  dotClasseTimeline(evento: PlatformTenantTimelineEvent): string {
    const t = (evento.type ?? '').toLowerCase();
    if (['subscription_activated', 'payment_received', 'converted', 'signed', 'success'].some((k) => t.includes(k))) {
      return 'is-success';
    }
    if (['trial_ending', 'attention', 'warning', 'past_due', 'risk'].some((k) => t.includes(k))) {
      return 'is-warning';
    }
    if (['canceled', 'cancelled', 'lost', 'blocked', 'danger'].some((k) => t.includes(k))) {
      return 'is-danger';
    }
    return '';
  }

  paraInputDatetime(iso?: string | null): string {
    if (!iso) return '';
    try {
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return '';
      const pad = (n: number) => String(n).padStart(2, '0');
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
    } catch {
      return '';
    }
  }

  deInputDatetime(value: string): string | null {
    if (!value) return null;
    try {
      const d = new Date(value);
      if (Number.isNaN(d.getTime())) return null;
      return d.toISOString();
    } catch {
      return null;
    }
  }

  valorCommercial(campo: keyof PlatformTenantCommercial): string {
    const v = this.commercialForm()[campo];
    if (v == null) return '';
    return String(v);
  }

  async excluirTenant(): Promise<void> {
    const detail = this.data();
    if (!detail?.tenant || this.excluindo()) return;

    const nome = detail.tenant.name;
    const ok = await this.confirm.request({
      title: 'Excluir cliente e todos os dados?',
      messageBefore: 'Isso remove permanentemente ',
      emphasis: nome,
      messageAfter:
        ', suas empresas, usuários, pessoas e fichas. Digite o nome do cliente na próxima etapa para confirmar.',
      confirmLabel: 'Continuar',
      variant: 'danger',
    });
    if (!ok) return;

    const typed = window.prompt(`Para confirmar, digite exatamente o nome do cliente:\n${nome}`);
    if (typed == null) return;
    if (typed.trim().toLowerCase() !== nome.trim().toLowerCase()) {
      this.toast.error('Nome incorreto', 'A exclusão foi cancelada.');
      return;
    }

    this.excluindo.set(true);
    this.plataformaService.deleteTenant(detail.tenant.id, typed.trim()).subscribe({
      next: () => {
        this.excluindo.set(false);
        this.toast.success('Cliente removido', `${nome} e os dados vinculados foram excluídos.`);
        void this.router.navigate(['/plataforma/clientes']);
      },
      error: (err) => {
        this.excluindo.set(false);
        const msg =
          err?.error?.errors?.confirm_name?.[0] ||
          err?.error?.message ||
          'Não foi possível excluir o cliente.';
        this.toast.error('Erro ao excluir', msg);
      },
    });
  }
}
