import {
  ChangeDetectionStrategy,
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  OnInit,
  Signal,
  computed,
  inject,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import {
  PlataformaService,
  PlatformAttentionCategory,
  PlatformAttentionOverview,
} from '../../../core/services/plataforma.service';
import { LoadingService } from '../../../shared/services/loading.service';
import { ToastService } from '../../../core/services/toast.service';
import { ListSkeletonComponent } from '../../../shared/components/list-skeleton/list-skeleton.component';

type SegmentoAtencao = 'leads' | 'contas' | 'cobranca' | 'tarefas';

const SEGMENTOS: Array<{ id: SegmentoAtencao; label: string; keys: string[] }> = [
  { id: 'leads', label: 'Leads', keys: ['leads_without_contact'] },
  {
    id: 'contas',
    label: 'Contas',
    keys: ['trials_expiring', 'adoption_risk', 'tenants_without_users'],
  },
  { id: 'cobranca', label: 'Cobrança', keys: ['overdue_billing'] },
  { id: 'tarefas', label: 'Tarefas', keys: ['overdue_tasks'] },
];

@Component({
  selector: 'app-plataforma-atencao',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'n-page-list' },
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [ListSkeletonComponent],
  templateUrl: './plataforma-atencao.component.html',
  styleUrl: './plataforma-atencao.component.css',
})
export class PlataformaAtencaoComponent implements OnInit {
  showSkeleton!: Signal<boolean>;
  readonly listaPronta = signal(false);
  readonly estadoErro = signal(false);
  readonly data = signal<PlatformAttentionOverview | null>(null);
  readonly segmento = signal<SegmentoAtencao>('leads');
  readonly automationEnabled = signal<boolean | null>(null);
  readonly automationSchedule = signal('');
  readonly automationDescription = signal('');
  readonly automationRunning = signal(false);
  readonly automationResult = signal<Record<string, unknown> | null>(null);

  readonly segmentos = SEGMENTOS;

  readonly segmentosComContagem = computed(() => {
    const categories = this.data()?.categories ?? {};
    return this.segmentos.map((seg) => ({
      ...seg,
      count: seg.keys.reduce((acc, key) => acc + (categories[key]?.count ?? 0), 0),
    }));
  });

  readonly totalPendencias = computed(() =>
    this.segmentosComContagem().reduce((acc, seg) => acc + seg.count, 0),
  );

  readonly categoriasVisiveis = computed(() => {
    const overview = this.data();
    if (!overview?.categories) return [] as Array<{ key: string; cat: PlatformAttentionCategory }>;
    const keys = new Set(this.segmentos.find((s) => s.id === this.segmento())?.keys ?? []);
    return Object.entries(overview.categories)
      .map(([key, cat]) => ({ key, cat }))
      .filter((row) => keys.has(row.key) && (row.cat.count ?? 0) > 0);
  });

  readonly kpis = computed(() => {
    const summary = this.data()?.summary ?? {};
    return [
      {
        label: 'Leads sem contato',
        value: String(summary['leads_without_contact'] || 0),
        hint: 'Aguardando primeiro contato',
      },
      {
        label: 'Tarefas vencidas',
        value: String(summary['overdue_tasks'] || 0),
        hint: 'Relacionamento administrativo',
      },
      {
        label: 'Trials vencendo',
        value: String(summary['trials_expiring'] || 0),
        hint: 'Próximos do fim do trial',
      },
      {
        label: 'Cobrança atrasada',
        value: String(summary['overdue_billing'] || 0),
        hint: 'Assinaturas em atraso',
        accent: true,
      },
    ];
  });

  private plataformaService = inject(PlataformaService);
  private loadingService = inject(LoadingService);
  private toast = inject(ToastService);
  private router = inject(Router);

  ngOnInit(): void {
    this.carregar();
    this.carregarAutomacao();
  }

  carregar(): void {
    const { data$, showSkeleton } = this.loadingService.loadWithThreshold(
      this.plataformaService.getPlatformAttention(),
    );
    this.showSkeleton = showSkeleton;
    this.listaPronta.set(false);
    this.estadoErro.set(false);
    data$.subscribe({
      next: (res) => {
        this.listaPronta.set(true);
        this.data.set(res.data);
        this.garantirSegmentoComItens();
      },
      error: () => {
        this.listaPronta.set(true);
        this.estadoErro.set(true);
      },
    });
  }

  carregarAutomacao(): void {
    this.plataformaService.getPlatformCrmAutomationStatus().subscribe({
      next: (res) => {
        this.automationEnabled.set(!!res.data?.enabled);
        this.automationSchedule.set(res.data?.schedule ?? '');
        this.automationDescription.set(res.data?.description ?? '');
      },
      error: () => this.automationEnabled.set(null),
    });
  }

  selecionarSegmento(id: SegmentoAtencao): void {
    this.segmento.set(id);
  }

  private garantirSegmentoComItens(): void {
    const atual = this.segmentosComContagem().find((s) => s.id === this.segmento());
    if (atual && atual.count > 0) return;
    const primeiro = this.segmentosComContagem().find((s) => s.count > 0);
    if (primeiro) this.segmento.set(primeiro.id);
  }

  rodarAutomacao(dryRun: boolean): void {
    if (this.automationRunning()) return;
    this.automationRunning.set(true);
    this.plataformaService.runPlatformCrmAutomation(dryRun).subscribe({
      next: (res) => {
        this.automationRunning.set(false);
        this.automationResult.set(res.data);
        this.toast.success(
          dryRun ? 'Simulação concluída' : 'Varredura executada',
          `Leads ${res.data['leads'] ?? 0} · trials ${res.data['trials'] ?? 0} · expansões ${res.data['expansions'] ?? 0}`,
        );
        if (!dryRun) this.carregar();
      },
      error: () => {
        this.automationRunning.set(false);
        this.toast.error('Erro', 'Não foi possível executar a varredura CRM.');
      },
    });
  }

  itemTitulo(item: Record<string, unknown>): string {
    return String(item['name'] ?? item['title'] ?? item['clinic'] ?? 'Registro');
  }

  itemSub(item: Record<string, unknown>): string {
    return String(item['reason'] ?? item['email'] ?? item['slug'] ?? item['priority'] ?? '—');
  }

  itemRota(item: Record<string, unknown>, fallback?: string): string {
    const route = item['route'];
    if (typeof route === 'string' && route) return route;
    const tenantId = item['tenant_id'] ?? item['id'];
    if (tenantId != null) return `/plataforma/clientes/${tenantId}`;
    return fallback || '/plataforma/atencao';
  }

  abrirItem(item: Record<string, unknown>, fallback?: string): void {
    void this.router.navigateByUrl(this.itemRota(item, fallback));
  }

  verTodos(route?: string | null): void {
    if (route) void this.router.navigateByUrl(route);
  }

  itemTrack(item: Record<string, unknown>, index: number): string | number {
    return (item['id'] as string | number) ?? index;
  }
}
