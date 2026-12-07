import {
  Component,
  OnInit,
  inject,
  Signal,
  ChangeDetectionStrategy,
  signal,
  CUSTOM_ELEMENTS_SCHEMA,
  computed,
} from '@angular/core';
import { PlataformaService, PlatformLead } from '../../../core/services/plataforma.service';
import { LoadingService } from '../../../shared/services/loading.service';
import { ListSkeletonComponent } from '../../../shared/components/list-skeleton/list-skeleton.component';
import { ToastService } from '../../../core/services/toast.service';
import { GestgoComboboxComponent, type GestgoComboboxOption } from '@/shared/components/combobox';

const ETAPAS_LEAD: GestgoComboboxOption[] = [
  { value: 'new', label: 'Novo' },
  { value: 'contacted', label: 'Contatado' },
  { value: 'negotiating', label: 'Em negociação' },
  { value: 'converted', label: 'Convertido' },
  { value: 'lost', label: 'Perdido' },
];

@Component({
  selector: 'app-plataforma-leads',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'n-page-list' },
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [ListSkeletonComponent, GestgoComboboxComponent],
  templateUrl: './plataforma-leads.component.html',
  styleUrl: './plataforma-leads.component.css',
})
export class PlataformaLeadsComponent implements OnInit {
  showSkeleton!: Signal<boolean>;
  readonly listaPronta = signal(false);
  readonly estadoErro = signal(false);
  readonly leads = signal<PlatformLead[]>([]);
  readonly salvandoId = signal<number | null>(null);
  readonly filtroEtapa = signal('all');
  readonly opcoesEtapa = ETAPAS_LEAD;

  readonly filtrosEtapa = [
    { id: 'all', label: 'Todas' },
    ...ETAPAS_LEAD.map((e) => ({ id: e.value, label: e.label })),
  ];

  readonly leadsFiltrados = computed(() => {
    const stage = this.filtroEtapa();
    const list = this.leads();
    if (stage === 'all') return list;
    return list.filter((lead) => (lead.commercial_stage || 'new') === stage);
  });

  private plataformaService = inject(PlataformaService);
  private loadingService = inject(LoadingService);
  private toast = inject(ToastService);

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    const { data$, showSkeleton } = this.loadingService.loadWithThreshold(this.plataformaService.getLeads());
    this.showSkeleton = showSkeleton;
    this.listaPronta.set(false);
    this.estadoErro.set(false);
    data$.subscribe({
      next: (res) => {
        this.listaPronta.set(true);
        this.leads.set(res.data ?? []);
      },
      error: () => {
        this.listaPronta.set(true);
        this.estadoErro.set(true);
      },
    });
  }

  rotuloEtapa(stage?: string | null): string {
    const id = (stage || 'new').toLowerCase();
    return this.opcoesEtapa.find((e) => e.value === id)?.label ?? stage ?? 'Novo';
  }

  alterarEtapa(lead: PlatformLead, stage: string | null): void {
    if (!stage || stage === (lead.commercial_stage || 'new')) return;
    const anterior = lead.commercial_stage || 'new';

    this.salvandoId.set(lead.id);
    this.leads.update((list) =>
      list.map((item) => (item.id === lead.id ? { ...item, commercial_stage: stage } : item)),
    );

    this.plataformaService.updateLead(lead.id, { commercial_stage: stage }).subscribe({
      next: (res) => {
        this.salvandoId.set(null);
        this.leads.update((list) =>
          list.map((item) => (item.id === lead.id ? { ...item, ...res.data } : item)),
        );
        this.toast.success('Etapa atualizada', this.rotuloEtapa(stage));
      },
      error: () => {
        this.salvandoId.set(null);
        this.leads.update((list) =>
          list.map((item) => (item.id === lead.id ? { ...item, commercial_stage: anterior } : item)),
        );
        this.toast.error('Erro', 'Não foi possível atualizar a etapa do lead.');
      },
    });
  }

  formatarData(iso?: string): string {
    if (!iso) return '—';
    try {
      const d = new Date(iso);
      return d.toLocaleDateString('pt-BR', {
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
}
