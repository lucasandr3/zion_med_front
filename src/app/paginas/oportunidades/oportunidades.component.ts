import {
  ChangeDetectionStrategy,
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  ElementRef,
  OnInit,
  Signal,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  CommercialOpportunity,
  OpportunityCentral,
  OpportunityCentralCategory,
  OpportunityInsights,
  CrmAutomationStatus,
  OportunidadesService,
} from '../../core/services/oportunidades.service';
import { AuthService } from '../../core/services/auth.service';
import { LoadingService } from '../../shared/services/loading.service';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmDialogService } from '../../core/services/confirm-dialog.service';
import { ListSkeletonComponent } from '../../shared/components/list-skeleton/list-skeleton.component';
import { GestgoComboboxComponent, type GestgoComboboxOption } from '@/shared/components/combobox';

type NordModalElement = HTMLElement & {
  showModal: () => void;
  close: (returnValue?: string) => void;
  open?: boolean;
};

type AbaOportunidades = 'central' | 'pipeline' | 'kanban' | 'insights';
type SegmentoCentral = 'oportunidades' | 'orcamentos' | 'documentos' | 'tarefas';

const ETAPAS: { id: string; label: string }[] = [
  { id: 'all', label: 'Todas' },
  { id: 'new', label: 'Novo interessado' },
  { id: 'contacted', label: 'Contato realizado' },
  { id: 'evaluation_scheduled', label: 'Avaliação agendada' },
  { id: 'quote_presented', label: 'Orçamento apresentado' },
  { id: 'negotiating', label: 'Em negociação' },
  { id: 'won', label: 'Fechado' },
  { id: 'lost', label: 'Perdido' },
];

const KANBAN_STAGES = ETAPAS.filter(
  (e) => e.id !== 'all' && e.id !== 'won' && e.id !== 'lost',
);

const SEGMENTOS_CENTRAL: Array<{
  id: SegmentoCentral;
  label: string;
  keys: string[];
}> = [
  {
    id: 'oportunidades',
    label: 'Oportunidades',
    keys: ['new_interested', 'open_opportunities'],
  },
  {
    id: 'orcamentos',
    label: 'Orçamentos e retornos',
    keys: ['open_quotes', 'pending_followups', 'overdue_followups'],
  },
  {
    id: 'documentos',
    label: 'Documentos e agenda',
    keys: ['pending_documents', 'cancelled_appointments'],
  },
  {
    id: 'tarefas',
    label: 'Tarefas',
    keys: ['open_tasks'],
  },
];

@Component({
  selector: 'app-oportunidades',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'n-page-list' },
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [RouterLink, ListSkeletonComponent, GestgoComboboxComponent],
  templateUrl: './oportunidades.component.html',
  styleUrl: './oportunidades.component.css',
})
export class OportunidadesComponent implements OnInit {
  showSkeleton!: Signal<boolean>;
  readonly listaPronta = signal(false);
  readonly estadoErro = signal(false);
  readonly aba = signal<AbaOportunidades>('central');
  readonly segmentoCentral = signal<SegmentoCentral>('oportunidades');
  readonly central = signal<OpportunityCentral | null>(null);
  readonly oportunidades = signal<CommercialOpportunity[]>([]);
  readonly insights = signal<OpportunityInsights | null>(null);
  readonly automationStatus = signal<CrmAutomationStatus | null>(null);
  readonly automationRunning = signal(false);
  readonly automationResult = signal<Record<string, unknown> | null>(null);
  readonly filtroEtapa = signal('all');
  readonly etapas = ETAPAS;
  readonly kanbanStages = KANBAN_STAGES;
  readonly segmentosCentral = SEGMENTOS_CENTRAL;
  readonly opcoesEtapa: GestgoComboboxOption[] = ETAPAS.filter((e) => e.id !== 'all').map((e) => ({
    value: e.id,
    label: e.label,
  }));
  readonly salvando = signal(false);
  readonly arrastandoId = signal<number | null>(null);

  readonly novaTitulo = signal('');
  readonly novaPessoaId = signal('');
  readonly novaEtapa = signal('new');
  readonly novaValor = signal('');
  readonly novaOrigem = signal('');
  private readonly novaOppModalRef = viewChild<ElementRef<NordModalElement>>('novaOppModal');

  readonly segmentosCentralComContagem = computed(() => {
    const categories = this.central()?.categories ?? {};
    return this.segmentosCentral.map((seg) => {
      const count = seg.keys.reduce((acc, key) => acc + (categories[key]?.count ?? 0), 0);
      return { ...seg, count };
    });
  });

  readonly categoriasVisiveis = computed(() => {
    const c = this.central();
    if (!c?.categories) return [] as Array<{ key: string; cat: OpportunityCentralCategory }>;
    const keys = new Set(
      this.segmentosCentral.find((s) => s.id === this.segmentoCentral())?.keys ?? [],
    );
    return Object.entries(c.categories)
      .map(([key, cat]) => ({ key, cat }))
      .filter((row) => keys.has(row.key) && (row.cat.count ?? 0) > 0);
  });

  readonly totalPendenciasCentral = computed(() =>
    this.segmentosCentralComContagem().reduce((acc, seg) => acc + seg.count, 0),
  );

  readonly pipelineFiltrado = computed(() => {
    const stage = this.filtroEtapa();
    const list = this.oportunidades();
    if (stage === 'all') return list;
    return list.filter((item) => item.stage === stage);
  });

  readonly kanbanColunas = computed(() => {
    const list = this.oportunidades();
    return this.kanbanStages.map((stage) => ({
      ...stage,
      items: list.filter((item) => item.stage === stage.id),
    }));
  });

  private service = inject(OportunidadesService);
  private loadingService = inject(LoadingService);
  private toast = inject(ToastService);
  private confirm = inject(ConfirmDialogService);
  private auth = inject(AuthService);
  private router = inject(Router);

  get podeRodarAutomacao(): boolean {
    return this.auth.hasPermission('organization.manage');
  }

  ngOnInit(): void {
    this.carregarCentral();
  }

  atualizar(): void {
    this.carregarCentral();
    if (this.aba() === 'pipeline' || this.aba() === 'kanban') {
      this.carregarPipeline();
    }
    if (this.aba() === 'insights') {
      this.carregarInsights();
      this.carregarAutomacao();
    }
  }

  selecionarAba(aba: AbaOportunidades): void {
    this.aba.set(aba);
    if ((aba === 'pipeline' || aba === 'kanban') && this.oportunidades().length === 0) {
      this.carregarPipeline();
    }
    if (aba === 'insights') {
      if (!this.insights()) this.carregarInsights();
      if (!this.automationStatus()) this.carregarAutomacao();
    }
  }

  carregarCentral(): void {
    const { data$, showSkeleton } = this.loadingService.loadWithThreshold(this.service.getCentral());
    this.showSkeleton = showSkeleton;
    data$.subscribe({
      next: (data) => {
        this.listaPronta.set(true);
        this.estadoErro.set(false);
        this.central.set(data);
        this.garantirSegmentoComItens();
      },
      error: () => {
        this.listaPronta.set(true);
        this.estadoErro.set(true);
      },
    });
  }

  selecionarSegmentoCentral(id: SegmentoCentral): void {
    this.segmentoCentral.set(id);
  }

  private garantirSegmentoComItens(): void {
    const atual = this.segmentosCentralComContagem().find((s) => s.id === this.segmentoCentral());
    if (atual && atual.count > 0) return;
    const primeiro = this.segmentosCentralComContagem().find((s) => s.count > 0);
    if (primeiro) this.segmentoCentral.set(primeiro.id);
  }

  carregarPipeline(): void {
    this.service.list().subscribe({
      next: (list) => this.oportunidades.set(list),
      error: () => this.toast.error('Erro', 'Não foi possível carregar as oportunidades.'),
    });
  }

  carregarInsights(): void {
    this.service.getInsights().subscribe({
      next: (data) => this.insights.set(data),
      error: () => this.toast.error('Erro', 'Não foi possível carregar os indicadores.'),
    });
  }

  carregarAutomacao(): void {
    this.service.getAutomationStatus().subscribe({
      next: (data) => this.automationStatus.set(data),
      error: () => this.automationStatus.set(null),
    });
  }

  rodarAutomacao(dryRun: boolean): void {
    if (!this.podeRodarAutomacao || this.automationRunning()) return;
    this.automationRunning.set(true);
    this.service.runAutomation(dryRun).subscribe({
      next: (result) => {
        this.automationRunning.set(false);
        this.automationResult.set(result);
        this.toast.success(
          dryRun ? 'Simulação concluída' : 'Acompanhamento executado',
          dryRun
            ? 'Nenhuma tarefa foi criada (dry-run).'
            : `Tarefas: retornos ${result['followups'] ?? 0}, orçamentos ${result['quotes'] ?? 0}, oportunidades ${result['opportunities'] ?? 0}.`,
        );
        this.carregarCentral();
        this.carregarInsights();
      },
      error: () => {
        this.automationRunning.set(false);
        this.toast.error('Erro', 'Não foi possível executar o acompanhamento automático.');
      },
    });
  }

  onDragStart(item: CommercialOpportunity, event: DragEvent): void {
    this.arrastandoId.set(item.id);
    event.dataTransfer?.setData('text/plain', String(item.id));
    if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
  }

  onDragEnd(): void {
    this.arrastandoId.set(null);
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
    const col = (event.currentTarget as HTMLElement | null);
    col?.classList.add('is-drop-target');
  }

  onDragLeave(event: DragEvent): void {
    const col = event.currentTarget as HTMLElement | null;
    col?.classList.remove('is-drop-target');
  }

  onDrop(stageId: string, event: DragEvent): void {
    event.preventDefault();
    (event.currentTarget as HTMLElement | null)?.classList.remove('is-drop-target');
    const id = Number(event.dataTransfer?.getData('text/plain') || this.arrastandoId());
    this.arrastandoId.set(null);
    const item = this.oportunidades().find((row) => row.id === id);
    if (!item || item.stage === stageId) return;
    this.service.update(item.id, { stage: stageId }).subscribe({
      next: (updated) => {
        this.oportunidades.update((list) => list.map((row) => (row.id === item.id ? updated : row)));
        this.toast.success('Etapa atualizada', this.rotuloEtapa(stageId));
        this.carregarCentral();
        if (this.insights()) this.carregarInsights();
      },
      error: () => this.toast.error('Erro', 'Não foi possível mover a oportunidade.'),
    });
  }

  rotuloEtapa(stage?: string | null): string {
    return this.etapas.find((e) => e.id === stage)?.label ?? stage ?? '—';
  }

  formatarValor(valor?: number | null): string {
    if (valor == null) return '—';
    return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  formatarData(iso?: string | null): string {
    if (!iso) return '—';
    try {
      return new Date(iso).toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return String(iso);
    }
  }

  formatarDataCurta(iso?: string | null): string {
    if (!iso) return '—';
    try {
      return new Date(iso).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
      });
    } catch {
      return String(iso);
    }
  }

  itemTrack(item: Record<string, unknown>, index: number): string | number {
    return (item['id'] as string | number) ?? index;
  }

  itemTitulo(item: Record<string, unknown>, categoryKey?: string): string {
    return String(
      item['title'] ??
        item['client_name'] ??
        item['person_name'] ??
        item['patient_name'] ??
        item['name'] ??
        item['procedure'] ??
        'Registro',
    );
  }

  itemSub(item: Record<string, unknown>, categoryKey?: string): string {
    if (categoryKey === 'new_interested' || categoryKey === 'open_opportunities') {
      const parts = [
        item['person_name'] ? String(item['person_name']) : null,
        this.rotuloEtapa(item['stage'] != null ? String(item['stage']) : null),
        item['origin'] ? `Origem: ${item['origin']}` : null,
        item['estimated_value'] != null ? this.formatarValor(Number(item['estimated_value'])) : null,
      ].filter(Boolean);
      return parts.join(' · ') || 'Sem pessoa vinculada';
    }

    const parts = [
      item['detail'],
      item['procedure'],
      item['template_name'],
      item['service_name'],
      item['person_name'],
      item['client_name'],
      item['reason'],
      item['phone'],
      item['description'],
    ]
      .filter(Boolean)
      .map(String);
    return parts.slice(0, 2).join(' · ') || '—';
  }

  abrirItem(categoryKey: string, item: Record<string, unknown>): void {
    if (categoryKey === 'new_interested' || categoryKey === 'open_opportunities') {
      const personId = item['person_id'];
      if (personId != null && String(personId).length > 0) {
        void this.router.navigate(['/pessoas', personId]);
        return;
      }
      this.abrirPipeline(categoryKey === 'new_interested' ? 'new' : String(item['stage'] || 'all'));
      return;
    }

    if (categoryKey === 'open_quotes') {
      const personId = item['person_id'];
      if (personId != null && String(personId).length > 0) {
        void this.router.navigate(['/pessoas', personId]);
        return;
      }
      void this.router.navigateByUrl('/utilitarios/orcamento');
      return;
    }

    if (categoryKey === 'pending_followups' || categoryKey === 'overdue_followups') {
      const personId = item['person_id'];
      if (personId != null && String(personId).length > 0) {
        void this.router.navigate(['/pessoas', personId]);
        return;
      }
      void this.router.navigateByUrl('/utilitarios/retornos');
      return;
    }

    if (categoryKey === 'pending_documents') {
      const personId = item['person_id'];
      if (personId != null && String(personId).length > 0) {
        void this.router.navigate(['/pessoas', personId]);
        return;
      }
      void this.router.navigateByUrl('/envios');
      return;
    }

    if (categoryKey === 'cancelled_appointments') {
      void this.router.navigateByUrl('/agenda');
      return;
    }

    if (categoryKey === 'open_tasks') {
      void this.router.navigateByUrl('/automacoes/tarefas');
      return;
    }

    const route = item['route'];
    if (typeof route === 'string' && route && !route.startsWith('tab:')) {
      void this.router.navigateByUrl(route);
    }
  }

  verTodos(categoryKey: string, route?: string | null): void {
    if (route?.startsWith('tab:pipeline')) {
      const parts = route.split(':');
      const stage = parts[2] || (categoryKey === 'new_interested' ? 'new' : 'all');
      this.abrirPipeline(stage);
      return;
    }

    if (categoryKey === 'new_interested') {
      this.abrirPipeline('new');
      return;
    }
    if (categoryKey === 'open_opportunities') {
      this.abrirPipeline('all');
      return;
    }

    const destino =
      route && !route.startsWith('tab:')
        ? route
        : categoryKey === 'open_quotes'
          ? '/utilitarios/orcamento'
          : categoryKey === 'pending_followups' || categoryKey === 'overdue_followups'
            ? '/utilitarios/retornos'
            : categoryKey === 'pending_documents'
              ? '/envios'
              : categoryKey === 'cancelled_appointments'
                ? '/agenda'
                : categoryKey === 'open_tasks'
                  ? '/automacoes/tarefas'
                  : null;

    if (destino) {
      void this.router.navigateByUrl(destino);
    }
  }

  private abrirPipeline(stage: string): void {
    this.filtroEtapa.set(stage || 'all');
    this.selecionarAba('pipeline');
  }

  abrirNovaOportunidade(): void {
    if (this.aba() !== 'pipeline' && this.aba() !== 'kanban') {
      this.selecionarAba('pipeline');
    }
    setTimeout(() => this.modalEl()?.showModal(), 0);
  }

  fecharNovaOportunidade(): void {
    this.modalEl()?.close();
  }

  onNovaOportunidadeClose(): void {
    if (this.salvando()) return;
  }

  private limparFormNova(): void {
    this.novaTitulo.set('');
    this.novaPessoaId.set('');
    this.novaValor.set('');
    this.novaOrigem.set('');
    this.novaEtapa.set('new');
  }

  private modalEl(): NordModalElement | null {
    const ref = this.novaOppModalRef()?.nativeElement;
    return ref && typeof ref.showModal === 'function' ? ref : null;
  }

  criarOportunidade(): void {
    const title = this.novaTitulo().trim();
    if (!title) {
      this.toast.error('Informe o título', 'Descreva o interesse ou serviço.');
      return;
    }
    const personRaw = this.novaPessoaId().trim();
    const valorRaw = this.novaValor().trim().replace(',', '.');
    const payload: Partial<CommercialOpportunity> & { title: string } = {
      title,
      stage: this.novaEtapa(),
      origin: this.novaOrigem().trim() || null,
    };
    if (personRaw) payload.person_id = Number(personRaw);
    if (valorRaw) payload.estimated_value = Number(valorRaw);

    this.salvando.set(true);
    this.service.create(payload).subscribe({
      next: (created) => {
        this.salvando.set(false);
        this.oportunidades.update((list) => [created, ...list]);
        this.limparFormNova();
        this.fecharNovaOportunidade();
        this.toast.success('Oportunidade criada', created.title);
        this.carregarCentral();
        if (this.aba() !== 'pipeline') this.selecionarAba('pipeline');
      },
      error: () => {
        this.salvando.set(false);
        this.toast.error('Erro', 'Não foi possível criar a oportunidade.');
      },
    });
  }

  alterarEtapa(item: CommercialOpportunity, stage: string | null): void {
    if (!stage || stage === item.stage) return;
    const anterior = item.stage;
    this.oportunidades.update((list) =>
      list.map((row) => (row.id === item.id ? { ...row, stage } : row)),
    );
    this.service.update(item.id, { stage }).subscribe({
      next: (updated) => {
        this.oportunidades.update((list) => list.map((row) => (row.id === item.id ? updated : row)));
        this.toast.success('Etapa atualizada', this.rotuloEtapa(stage));
        this.carregarCentral();
      },
      error: () => {
        this.oportunidades.update((list) =>
          list.map((row) => (row.id === item.id ? { ...row, stage: anterior } : row)),
        );
        this.toast.error('Erro', 'Não foi possível atualizar a etapa.');
      },
    });
  }

  async excluir(item: CommercialOpportunity): Promise<void> {
    const ok = await this.confirm.request({
      title: 'Excluir oportunidade?',
      messageBefore: 'Remover ',
      emphasis: item.title,
      messageAfter: ' do pipeline. Os orçamentos e retornos vinculados não serão apagados.',
      confirmLabel: 'Excluir',
      variant: 'danger',
    });
    if (!ok) return;
    this.service.delete(item.id).subscribe({
      next: () => {
        this.oportunidades.update((list) => list.filter((row) => row.id !== item.id));
        this.toast.success('Oportunidade removida', item.title);
        this.carregarCentral();
      },
      error: () => this.toast.error('Erro', 'Não foi possível excluir.'),
    });
  }
}
