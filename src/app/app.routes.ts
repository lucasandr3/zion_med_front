import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { billingGuard } from './core/guards/billing.guard';
import { devGuard } from './core/guards/dev.guard';
import { platformGuard } from './core/guards/platform.guard';
import { permissionGuard } from './core/guards/permission.guard';
import { canSwitchOrganizationGuard } from './core/guards/can-switch-organization.guard';
import {
  mobileExperienceGuard,
  mobileLoginEnabledGuard,
  mobileRoutesEnabledGuard,
} from './core/guards/mobile-experience.guard';

export const routes: Routes = [
  {
    path: 'dev/ui',
    canActivate: [devGuard],
    loadComponent: () => import('./paginas/dev/dev-ui.component').then((m) => m.DevUiComponent),
  },
  { path: 'autenticacao', canActivate: [mobileExperienceGuard], loadComponent: () => import('./paginas/login/login.component').then(m => m.LoginComponent) },
  { path: 'esqueci-a-senha', loadComponent: () => import('./paginas/auth/esqueci-senha.component').then(m => m.EsqueciSenhaComponent) },
  { path: 'redefinir-senha', loadComponent: () => import('./paginas/auth/redefinir-senha.component').then(m => m.RedefinirSenhaComponent) },
  { path: 'verificar-email', loadComponent: () => import('./paginas/auth/verificar-email.component').then(m => m.VerificarEmailComponent) },
  { path: 'verificar/:code', loadComponent: () => import('./paginas/verificar/verificar-documento.component').then(m => m.VerificarDocumentoComponent) },
  { path: 'verificar', loadComponent: () => import('./paginas/verificar/verificar-documento.component').then(m => m.VerificarDocumentoComponent) },
  { path: 'verificacao-pendente', loadComponent: () => import('./paginas/auth/verificacao-pendente.component').then(m => m.VerificacaoPendenteComponent) },
  { path: 'termos-de-uso', loadComponent: () => import('./paginas/termos/termos.component').then(m => m.TermosComponent) },
  { path: 'privacidade', loadComponent: () => import('./paginas/privacidade/privacidade.component').then(m => m.PrivacidadeComponent) },
  { path: 'f/sucesso', loadComponent: () => import('./paginas/formulario-publico/formulario-publico-sucesso.component').then(m => m.FormularioPublicoSucessoComponent) },
  { path: 'f/:token', loadComponent: () => import('./paginas/formulario-publico/formulario-publico-show.component').then(m => m.FormularioPublicoShowComponent) },
  { path: 'templates/:id/preview', canActivate: [authGuard, permissionGuard], loadComponent: () => import('./paginas/templates/templates-preview.component').then(m => m.TemplatesPreviewComponent), data: { titulo: 'Pre-visualizacao do modelo', permission: 'templates.manage' } },
  { path: 'l/demo/:model', loadComponent: () => import('./paginas/demo/demo-link-bio.component').then(m => m.DemoLinkBioComponent) },
  { path: 'l/:slug', loadComponent: () => import('./paginas/link-bio-public/link-bio-public.component').then(m => m.LinkBioPublicComponent) },
  {
    path: 'planos',
    loadComponent: () => import('./paginas/marketing/planos.component').then((m) => m.PlanosComponent),
  },
  {
    path: 'para/:slug',
    loadComponent: () => import('./paginas/marketing/para-segmento.component').then((m) => m.ParaSegmentoComponent),
  },
  {
    path: 'como-funciona/:slug',
    loadComponent: () => import('./paginas/marketing/como-funciona.component').then((m) => m.ComoFuncionaComponent),
  },
  {
    path: 'link-na-bio',
    loadComponent: () =>
      import('./paginas/marketing/link-na-bio-vitrine.component').then((m) => m.LinkNaBioVitrineComponent),
  },
  {
    path: 'a/:slug',
    loadComponent: () => import('./paginas/agenda/agenda-publica.component').then((m) => m.AgendaPublicaComponent),
  },
  {
    path: 'm/login',
    canActivate: [mobileLoginEnabledGuard],
    loadComponent: () => import('./mobile/mobile-login.component').then((m) => m.MobileLoginComponent),
    data: { titulo: 'Entrar · Gestgo Mobile' },
  },
  {
    path: 'm',
    canActivate: [mobileRoutesEnabledGuard, authGuard, billingGuard],
    loadComponent: () => import('./mobile/layout-mobile.component').then((m) => m.LayoutMobileComponent),
    children: [
      {
        path: '',
        loadComponent: () => import('./mobile/mobile-home.component').then((m) => m.MobileHomeComponent),
        data: { titulo: 'Gestgo Mobile' },
      },
      {
        path: 'pacientes',
        loadComponent: () => import('./mobile/mobile-pacientes.component').then((m) => m.MobilePacientesComponent),
        data: { titulo: 'Pacientes' },
      },
      {
        path: 'agenda',
        loadComponent: () => import('./mobile/mobile-agenda.component').then((m) => m.MobileAgendaComponent),
        data: { titulo: 'Agenda' },
      },
      {
        path: 'tarefas',
        loadComponent: () => import('./mobile/mobile-tarefas.component').then((m) => m.MobileTarefasComponent),
        data: { titulo: 'Tarefas' },
      },
      {
        path: 'fichas',
        loadComponent: () => import('./mobile/mobile-fichas.component').then((m) => m.MobileFichasComponent),
        data: { titulo: 'Fichas' },
      },
      {
        path: 'enviar',
        loadComponent: () => import('./mobile/mobile-send.component').then((m) => m.MobileSendComponent),
        data: { titulo: 'Enviar ficha' },
      },
      {
        path: 'documentos',
        loadComponent: () => import('./mobile/mobile-documentos.component').then((m) => m.MobileDocumentosComponent),
        data: { titulo: 'Documentos' },
      },
      {
        path: 'documentos/:id',
        loadComponent: () =>
          import('./mobile/mobile-documento-detalhe.component').then((m) => m.MobileDocumentoDetalheComponent),
        data: { titulo: 'Documento' },
      },
      {
        path: 'envios',
        loadComponent: () => import('./mobile/mobile-envios.component').then((m) => m.MobileEnviosComponent),
        data: { titulo: 'Envios' },
      },
      {
        path: 'avisos',
        loadComponent: () => import('./mobile/mobile-avisos.component').then((m) => m.MobileAvisosComponent),
        data: { titulo: 'Notificações' },
      },
      {
        path: 'configuracoes',
        loadComponent: () =>
          import('./mobile/mobile-configuracoes.component').then((m) => m.MobileConfiguracoesComponent),
        data: { titulo: 'Configurações' },
      },
      {
        path: 'atendimento',
        loadComponent: () =>
          import('./mobile/mobile-atendimento.component').then((m) => m.MobileAtendimentoComponent),
        data: { titulo: 'Atendimento' },
      },
      {
        path: 'ferramentas',
        loadComponent: () =>
          import('./mobile/mobile-ferramentas.component').then((m) => m.MobileFerramentasComponent),
        data: { titulo: 'Ferramentas' },
      },
      {
        path: 'ferramentas/preco',
        loadComponent: () =>
          import('./mobile/tools/mobile-tool-preco.component').then((m) => m.MobileToolPrecoComponent),
        data: { titulo: 'Preço e lucro' },
      },
      {
        path: 'ferramentas/orcamento',
        loadComponent: () =>
          import('./mobile/tools/mobile-tool-orcamento.component').then((m) => m.MobileToolOrcamentoComponent),
        data: { titulo: 'Orçamentos', toolMode: 'list' },
      },
      {
        path: 'ferramentas/orcamento/novo',
        loadComponent: () =>
          import('./mobile/tools/mobile-tool-orcamento.component').then((m) => m.MobileToolOrcamentoComponent),
        data: { titulo: 'Nova proposta', toolMode: 'form' },
      },
      {
        path: 'ferramentas/notificacoes',
        loadComponent: () =>
          import('./mobile/tools/mobile-tool-mensagens.component').then((m) => m.MobileToolMensagensComponent),
        data: { titulo: 'Notificações' },
      },
      {
        path: 'ferramentas/mensagens',
        redirectTo: 'ferramentas/notificacoes',
        pathMatch: 'full',
      },
      {
        path: 'ferramentas/checklist',
        loadComponent: () =>
          import('./mobile/tools/mobile-tool-checklist.component').then((m) => m.MobileToolChecklistComponent),
        data: { titulo: 'Checklist da sala' },
      },
      {
        path: 'ferramentas/pacotes',
        loadComponent: () =>
          import('./mobile/tools/mobile-tool-pacotes.component').then((m) => m.MobileToolPacotesComponent),
        data: { titulo: 'Pacotes e sessões' },
      },
      {
        path: 'ferramentas/estoque',
        loadComponent: () =>
          import('./mobile/tools/mobile-tool-estoque.component').then((m) => m.MobileToolEstoqueComponent),
        data: { titulo: 'Estoque e validade' },
      },
      {
        path: 'ferramentas/cartao',
        loadComponent: () =>
          import('./mobile/tools/mobile-tool-cartao.component').then((m) => m.MobileToolCartaoComponent),
        data: { titulo: 'Taxas de cartão' },
      },
      {
        path: 'ferramentas/retornos',
        loadComponent: () =>
          import('./mobile/tools/mobile-tool-retornos.component').then((m) => m.MobileToolRetornosComponent),
        data: { titulo: 'Retornos', toolMode: 'list' },
      },
      {
        path: 'ferramentas/retornos/novo',
        loadComponent: () =>
          import('./mobile/tools/mobile-tool-retornos.component').then((m) => m.MobileToolRetornosComponent),
        data: { titulo: 'Agendar retorno', toolMode: 'form' },
      },
    ],
  },
  {
    path: '',
    loadComponent: () => import('./componentes/layout/layout-app/layout-app.component').then(m => m.LayoutAppComponent),
    canActivate: [authGuard, billingGuard, mobileExperienceGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        canActivate: [permissionGuard],
        loadComponent: () => import('./paginas/dashboard/dashboard.component').then(m => m.DashboardComponent),
        data: { titulo: 'Visão geral', permission: 'dashboard.access' },
      },
      {
        path: 'documentos',
        canActivate: [permissionGuard],
        loadComponent: () => import('./paginas/hubs/hub-page.component').then((m) => m.HubPageComponent),
        data: {
          titulo: 'Documentos',
          hubId: 'documentos',
          permissionAny: ['templates.manage', 'submissions.view'],
        },
      },
      {
        path: 'configuracoes',
        canActivate: [permissionGuard],
        loadComponent: () => import('./paginas/hubs/hub-page.component').then((m) => m.HubPageComponent),
        data: {
          titulo: 'Configurações',
          hubId: 'configuracoes',
          permissionAny: ['organization.manage', 'users.manage', 'billing.manage'],
        },
      },
      {
        path: 'agenda',
        canActivate: [permissionGuard],
        loadComponent: () => import('./paginas/agenda/agenda.component').then((m) => m.AgendaComponent),
        data: { titulo: 'Agenda', permission: 'organization.manage' },
      },
      {
        path: 'servicos',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import('./paginas/servicos/servicos-listagem.component').then((m) => m.ServicosListagemComponent),
        data: {
          titulo: 'Serviços',
          permission: 'organization.manage',
        },
      },
      {
        path: 'servicos/criar',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import('./paginas/servicos/servicos-formulario.component').then((m) => m.ServicosFormularioComponent),
        data: {
          titulo: 'Novo serviço',
          permission: 'organization.manage',
          urlVoltar: '/servicos',
          labelVoltar: 'Voltar para Serviços',
          voltarIntegrado: true,
        },
      },
      {
        path: 'servicos/:id/editar',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import('./paginas/servicos/servicos-formulario.component').then((m) => m.ServicosFormularioComponent),
        data: {
          titulo: 'Editar serviço',
          permission: 'organization.manage',
          urlVoltar: '/servicos',
          labelVoltar: 'Voltar para Serviços',
          voltarIntegrado: true,
        },
      },
      {
        path: 'utilitarios',
        canActivate: [permissionGuard],
        loadComponent: () => import('./paginas/hubs/hub-page.component').then((m) => m.HubPageComponent),
        data: {
          titulo: 'Ferramentas',
          hubId: 'utilitarios',
          permissionAny: ['submissions.view', 'organization.manage'],
        },
      },
      {
        path: 'automacoes',
        canActivate: [permissionGuard],
        loadComponent: () => import('./paginas/automacoes/automacoes.component').then((m) => m.AutomacoesComponent),
        data: {
          titulo: 'Automações',
          subtitulo: 'Quando acontece → avisar a equipe ou criar tarefa.',
          permission: 'organization.manage',
          urlVoltar: '/utilitarios',
          labelVoltar: 'Ferramentas',
          voltarIntegrado: true,
        },
      },
      {
        path: 'automacoes/nova',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import('./paginas/automacoes/automacoes-formulario.component').then((m) => m.AutomacoesFormularioComponent),
        data: {
          titulo: 'Nova automação',
          subtitulo: 'Defina gatilho, condições e ações da clínica.',
          permission: 'organization.manage',
          urlVoltar: '/automacoes',
          labelVoltar: 'Automações',
          voltarIntegrado: true,
        },
      },
      {
        path: 'automacoes/tarefas',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import('./paginas/automacoes/automacoes-tarefas/automacoes-tarefas.component').then(
            (m) => m.AutomacoesTarefasComponent,
          ),
        data: {
          titulo: 'Tarefas operacionais',
          subtitulo: 'Fila gerada por automações ou criada pela equipe.',
          permission: 'organization.manage',
          urlVoltar: '/automacoes',
          labelVoltar: 'Automações',
          voltarIntegrado: true,
        },
      },
      {
        path: 'automacoes/:id/editar',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import('./paginas/automacoes/automacoes-formulario.component').then((m) => m.AutomacoesFormularioComponent),
        data: {
          titulo: 'Editar automação',
          subtitulo: 'Ajuste gatilho, condições e ações da clínica.',
          permission: 'organization.manage',
          urlVoltar: '/automacoes',
          labelVoltar: 'Automações',
          voltarIntegrado: true,
        },
      },
      {
        path: 'utilitarios/orcamento',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import('./mobile/tools/mobile-tool-orcamento.component').then((m) => m.MobileToolOrcamentoComponent),
        data: {
          titulo: 'Orçamentos',
          toolMode: 'list',
          permissionAny: ['submissions.view', 'organization.manage'],
          urlVoltar: '/utilitarios',
          labelVoltar: 'Ferramentas',
          voltarIntegrado: true,
        },
      },
      {
        path: 'utilitarios/orcamento/novo',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import('./mobile/tools/mobile-tool-orcamento.component').then((m) => m.MobileToolOrcamentoComponent),
        data: {
          titulo: 'Nova proposta',
          toolMode: 'form',
          permissionAny: ['submissions.view', 'organization.manage'],
          urlVoltar: '/utilitarios/orcamento',
          labelVoltar: 'Orçamentos',
          voltarIntegrado: true,
        },
      },
      {
        path: 'utilitarios/notificacoes',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import('./mobile/tools/mobile-tool-mensagens.component').then((m) => m.MobileToolMensagensComponent),
        data: {
          titulo: 'Notificações',
          permissionAny: ['submissions.view', 'organization.manage'],
          urlVoltar: '/utilitarios',
          labelVoltar: 'Ferramentas',
          voltarIntegrado: true,
        },
      },
      {
        path: 'utilitarios/mensagens',
        redirectTo: 'utilitarios/notificacoes',
        pathMatch: 'full',
      },
      {
        path: 'utilitarios/retornos',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import('./mobile/tools/mobile-tool-retornos.component').then((m) => m.MobileToolRetornosComponent),
        data: {
          titulo: 'Retornos',
          toolMode: 'list',
          permissionAny: ['submissions.view', 'organization.manage'],
          urlVoltar: '/utilitarios',
          labelVoltar: 'Ferramentas',
          voltarIntegrado: true,
        },
      },
      {
        path: 'utilitarios/retornos/novo',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import('./mobile/tools/mobile-tool-retornos.component').then((m) => m.MobileToolRetornosComponent),
        data: {
          titulo: 'Agendar retorno',
          toolMode: 'form',
          permissionAny: ['submissions.view', 'organization.manage'],
          urlVoltar: '/utilitarios/retornos',
          labelVoltar: 'Retornos',
          voltarIntegrado: true,
        },
      },
      {
        path: 'utilitarios/preco',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import('./mobile/tools/mobile-tool-preco.component').then((m) => m.MobileToolPrecoComponent),
        data: {
          titulo: 'Preço e lucro',
          permissionAny: ['submissions.view', 'organization.manage'],
          urlVoltar: '/utilitarios',
          labelVoltar: 'Ferramentas',
          voltarIntegrado: true,
        },
      },
      {
        path: 'utilitarios/cartao',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import('./mobile/tools/mobile-tool-cartao.component').then((m) => m.MobileToolCartaoComponent),
        data: {
          titulo: 'Taxas de cartão',
          permissionAny: ['submissions.view', 'organization.manage'],
          urlVoltar: '/utilitarios',
          labelVoltar: 'Ferramentas',
          voltarIntegrado: true,
        },
      },
      {
        path: 'utilitarios/checklist',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import('./mobile/tools/mobile-tool-checklist.component').then((m) => m.MobileToolChecklistComponent),
        data: {
          titulo: 'Checklist da sala',
          permissionAny: ['submissions.view', 'organization.manage'],
          urlVoltar: '/utilitarios',
          labelVoltar: 'Ferramentas',
          voltarIntegrado: true,
        },
      },
      {
        path: 'utilitarios/pacotes',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import('./mobile/tools/mobile-tool-pacotes.component').then((m) => m.MobileToolPacotesComponent),
        data: {
          titulo: 'Pacotes e sessões',
          permissionAny: ['submissions.view', 'organization.manage'],
          urlVoltar: '/utilitarios',
          labelVoltar: 'Ferramentas',
          voltarIntegrado: true,
        },
      },
      {
        path: 'utilitarios/estoque',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import('./mobile/tools/mobile-tool-estoque.component').then((m) => m.MobileToolEstoqueComponent),
        data: {
          titulo: 'Estoque e validade',
          permissionAny: ['submissions.view', 'organization.manage'],
          urlVoltar: '/utilitarios',
          labelVoltar: 'Ferramentas',
          voltarIntegrado: true,
        },
      },
      { path: 'billing', redirectTo: 'assinatura', pathMatch: 'full' },
      {
        path: 'assinatura',
        canActivate: [permissionGuard],
        loadComponent: () => import('./paginas/billing/billing.component').then(m => m.BillingComponent),
        data: {
          titulo: 'Meu plano e cobrança',
          permission: 'billing.manage',
          urlVoltar: '/configuracoes',
          labelVoltar: 'Voltar para Configurações',
          voltarIntegrado: true,
        },
      },
      {
        path: 'conta/perfil',
        loadComponent: () => import('./paginas/conta/conta-perfil.component').then((m) => m.ContaPerfilComponent),
        data: { titulo: 'Meu perfil' },
      },
      { path: 'links-publicos', canActivate: [permissionGuard], loadComponent: () => import('./paginas/links-publicos/links-publicos.component').then(m => m.LinksPublicosComponent), data: { titulo: 'Formulários públicos', permissionAny: ['templates.manage', 'submissions.view'], urlVoltar: '/documentos', labelVoltar: 'Documentos', voltarIntegrado: true } },
      { path: 'envios', canActivate: [permissionGuard], loadComponent: () => import('./paginas/envios/envios.component').then(m => m.EnviosComponent), data: { titulo: 'Envios de documento', permissionAny: ['templates.manage', 'submissions.view'], urlVoltar: '/documentos', labelVoltar: 'Documentos', voltarIntegrado: true } },
      { path: 'protocolos', canActivate: [permissionGuard], loadComponent: () => import('./paginas/protocolos/protocolos-listagem.component').then(m => m.ProtocolosListagemComponent), data: { titulo: 'Protocolos', permission: 'submissions.view', urlVoltar: '/documentos', labelVoltar: 'Documentos', voltarIntegrado: true } },
      { path: 'protocolos/:id', canActivate: [permissionGuard], loadComponent: () => import('./paginas/protocolos/protocolos-detalhe.component').then(m => m.ProtocolosDetalheComponent), data: { titulo: 'Detalhe do protocolo', permission: 'submissions.view', urlVoltar: '/protocolos', labelVoltar: 'Voltar para Protocolos', voltarIntegrado: true } },
      { path: 'pessoas', canActivate: [permissionGuard], loadComponent: () => import('./paginas/pessoas/pessoas-listagem.component').then(m => m.PessoasListagemComponent), data: { titulo: 'Pessoas', permission: 'submissions.view' } },
      {
        path: 'oportunidades',
        canActivate: [permissionGuard],
        loadComponent: () => import('./paginas/oportunidades/oportunidades.component').then((m) => m.OportunidadesComponent),
        data: {
          titulo: 'Oportunidades',
          subtitulo: 'Central de acompanhamento comercial e operacional.',
          permission: 'submissions.view',
        },
      },
      { path: 'pessoas/criar', canActivate: [permissionGuard], loadComponent: () => import('./paginas/pessoas/pessoas-formulario.component').then(m => m.PessoasFormularioComponent), data: { titulo: 'Nova pessoa', permission: 'submissions.view', urlVoltar: '/pessoas', labelVoltar: 'Voltar para Pessoas', voltarIntegrado: true } },
      { path: 'pessoas/:id/editar', canActivate: [permissionGuard], loadComponent: () => import('./paginas/pessoas/pessoas-formulario.component').then(m => m.PessoasFormularioComponent), data: { titulo: 'Editar pessoa', permission: 'submissions.view', urlVoltar: '/pessoas', labelVoltar: 'Voltar para Pessoas', voltarIntegrado: true } },
      { path: 'pessoas/:id', canActivate: [permissionGuard], loadComponent: () => import('./paginas/pessoas/pessoas-detalhe.component').then(m => m.PessoasDetalheComponent), data: { titulo: 'Ficha da pessoa', permission: 'submissions.view', urlVoltar: '/pessoas', labelVoltar: 'Voltar para Pessoas', voltarIntegrado: true } },
      { path: 'notificacoes', canActivate: [permissionGuard], loadComponent: () => import('./paginas/notificacoes/notificacoes.component').then(m => m.NotificacoesComponent), data: { titulo: 'Notificações', permission: 'notifications.access' } },
      {
        path: 'suporte',
        loadComponent: () => import('./paginas/suporte/suporte.component').then(m => m.SuporteComponent),
        data: {
          titulo: 'Atendimento Gestgo',
          subtitulo: 'Fale com a equipe Gestgo de forma assíncrona.',
        },
      },
      { path: 'ajuda', loadComponent: () => import('./paginas/ajuda/ajuda.component').then(m => m.AjudaComponent), data: { titulo: 'Central de ajuda', subtitulo: 'Artigos e tutoriais do Gestgo.' } },
      { path: 'novidades', loadComponent: () => import('./paginas/novidades/novidades.component').then(m => m.NovidadesComponent), data: { titulo: 'Novidades' } },
      { path: 'templates', canActivate: [permissionGuard], loadComponent: () => import('./paginas/templates/templates-listagem.component').then(m => m.TemplatesListagemComponent), data: { titulo: 'Modelos de fichas', permission: 'templates.manage' } },
      { path: 'templates/criar', canActivate: [permissionGuard], loadComponent: () => import('./paginas/templates/templates-criar.component').then(m => m.TemplatesCriarComponent), data: { titulo: 'Novo modelo', permission: 'templates.manage', urlVoltar: '/templates', labelVoltar: 'Voltar para modelos', voltarIntegrado: true } },
      { path: 'templates/criar-em-branco', canActivate: [permissionGuard], loadComponent: () => import('./paginas/templates/templates-criar-em-branco.component').then(m => m.TemplatesCriarEmBrancoComponent), data: { titulo: 'Novo modelo (em branco)', permission: 'templates.manage', urlVoltar: '/templates', labelVoltar: 'Voltar para modelos', voltarIntegrado: true } },
      { path: 'templates/importar', canActivate: [permissionGuard], loadComponent: () => import('./paginas/templates/templates-importar.component').then(m => m.TemplatesImportarComponent), data: { titulo: 'Importar ficha', permission: 'templates.manage', urlVoltar: '/documentos', labelVoltar: 'Documentos', voltarIntegrado: true } },
      { path: 'templates/:id/editar', canActivate: [permissionGuard], loadComponent: () => import('./paginas/templates/templates-editar.component').then(m => m.TemplatesEditarComponent), data: { titulo: 'Editar modelo', permission: 'templates.manage', urlVoltar: '/templates', labelVoltar: 'Voltar para modelos', voltarIntegrado: true } },
      { path: 'templates/:id/aparencia-pdf', canActivate: [permissionGuard], loadComponent: () => import('./paginas/templates/templates-aparencia-pdf.component').then(m => m.TemplatesAparenciaPdfComponent), data: { titulo: 'Aparência do PDF', permission: 'templates.manage', urlVoltar: '/templates', labelVoltar: 'Voltar para modelos', voltarIntegrado: true, voltarParaEditarModelo: true } },
      { path: 'templates/:id/campos', canActivate: [permissionGuard], loadComponent: () => import('./paginas/templates/templates-campos.component').then(m => m.TemplatesCamposComponent), data: { titulo: 'Campos do modelo', permission: 'templates.manage', urlVoltar: '/templates', labelVoltar: 'Voltar para modelos', voltarIntegrado: true } },
      { path: 'clinica/configuracoes', canActivate: [permissionGuard], loadComponent: () => import('./paginas/clinica/clinica-configuracoes.component').then(m => m.ClinicaConfiguracoesComponent), data: { titulo: 'Empresa', permission: 'organization.manage', urlVoltar: '/configuracoes', labelVoltar: 'Voltar para Configurações', voltarIntegrado: true } },
      { path: 'clinica/escolher', canActivate: [canSwitchOrganizationGuard], loadComponent: () => import('./paginas/clinica/clinica-escolher.component').then(m => m.ClinicaEscolherComponent), data: { titulo: 'Escolher empresa', urlVoltar: '/dashboard', labelVoltar: 'Dashboard', voltarIntegrado: true } },
      { path: 'clinica/integracoes', canActivate: [permissionGuard], loadComponent: () => import('./paginas/clinica/clinica-integracoes.component').then(m => m.ClinicaIntegracoesComponent), data: { titulo: 'Integrações', permission: 'organization.manage', urlVoltar: '/configuracoes', labelVoltar: 'Voltar para Configurações', voltarIntegrado: true } },
      { path: 'clinica/integracoes/sistemas/feegow', canActivate: [permissionGuard], loadComponent: () => import('./paginas/clinica/clinica-integracao-feegow.component').then(m => m.ClinicaIntegracaoFeegowComponent), data: { titulo: 'Integração Feegow', permission: 'organization.manage', urlVoltar: '/clinica/integracoes', labelVoltar: 'Voltar para integrações', voltarIntegrado: true } },
      { path: 'clinica/integracoes/sistemas/:sistema', canActivate: [permissionGuard], loadComponent: () => import('./paginas/clinica/clinica-integracao-sistema.component').then(m => m.ClinicaIntegracaoSistemaComponent), data: { titulo: 'Integração de sistema', permission: 'organization.manage', urlVoltar: '/clinica/integracoes', labelVoltar: 'Voltar para integrações', voltarIntegrado: true } },
      { path: 'studio', canActivate: [permissionGuard], loadComponent: () => import('./paginas/studio/studio.component').then(m => m.StudioComponent), data: { titulo: 'Gestgo Studio', permission: 'organization.manage' } },
      { path: 'link-bio', canActivate: [permissionGuard], loadComponent: () => import('./paginas/link-bio/link-bio.component').then(m => m.LinkBioComponent), data: { titulo: 'Link na bio', permission: 'organization.manage' } },
      { path: 'usuarios', canActivate: [permissionGuard], loadComponent: () => import('./paginas/usuarios/usuarios-listagem.component').then(m => m.UsuariosListagemComponent), data: { titulo: 'Usuários', permission: 'users.manage', urlVoltar: '/configuracoes', labelVoltar: 'Voltar para Configurações', voltarIntegrado: true } },
      { path: 'usuarios/criar', canActivate: [permissionGuard], loadComponent: () => import('./paginas/usuarios/usuarios-formulario.component').then(m => m.UsuariosFormularioComponent), data: { titulo: 'Novo usuário', permission: 'users.manage', urlVoltar: '/usuarios', labelVoltar: 'Voltar para Usuários', voltarIntegrado: true } },
      { path: 'usuarios/:id/editar', canActivate: [permissionGuard], loadComponent: () => import('./paginas/usuarios/usuarios-formulario.component').then(m => m.UsuariosFormularioComponent), data: { titulo: 'Editar usuário', permission: 'users.manage', urlVoltar: '/usuarios', labelVoltar: 'Voltar para Usuários', voltarIntegrado: true } },
      { path: 'organizacao/permissoes', canActivate: [permissionGuard], loadComponent: () => import('./paginas/organizacao/organizacao-papeis-listagem.component').then(m => m.OrganizacaoPapeisListagemComponent), data: { titulo: 'Permissões', permission: 'users.manage', urlVoltar: '/configuracoes', labelVoltar: 'Voltar para Configurações', voltarIntegrado: true } },
      { path: 'organizacao/permissoes/:slug', canActivate: [permissionGuard], loadComponent: () => import('./paginas/organizacao/organizacao-papel-formulario.component').then(m => m.OrganizacaoPapelFormularioComponent), data: { titulo: 'Perfil de permissões', permission: 'users.manage', urlVoltar: '/organizacao/permissoes', labelVoltar: 'Voltar às permissões', voltarIntegrado: true } }],
  },
  {
    path: 'plataforma',
    loadComponent: () => import('./componentes/layout/layout-plataforma/layout-plataforma.component').then(m => m.LayoutPlataformaComponent),
    canActivate: [authGuard, platformGuard],
    children: [
      { path: '', loadComponent: () => import('./paginas/plataforma/plataforma-dashboard/plataforma-dashboard.component').then(m => m.PlataformaDashboardComponent), data: { titulo: 'Dashboard' } },
      {
        path: 'atencao',
        loadComponent: () =>
          import('./paginas/plataforma/plataforma-atencao/plataforma-atencao.component').then(
            (m) => m.PlataformaAtencaoComponent,
          ),
        data: {
          titulo: 'Central de atenção',
          subtitulo: 'Contas e leads que precisam de acompanhamento.',
        },
      },
      {
        path: 'clientes-atividade',
        loadComponent: () => import('./paginas/hubs/hub-page.component').then((m) => m.HubPageComponent),
        data: { titulo: 'Clientes e atividade', hubId: 'plataforma-clientes' },
      },
      {
        path: 'financeiro',
        loadComponent: () => import('./paginas/hubs/hub-page.component').then((m) => m.HubPageComponent),
        data: { titulo: 'Financeiro', hubId: 'plataforma-financeiro' },
      },
      {
        path: 'comunicacao',
        loadComponent: () => import('./paginas/hubs/hub-page.component').then((m) => m.HubPageComponent),
        data: { titulo: 'Comunicação', hubId: 'plataforma-comunicacao' },
      },
      {
        path: 'relacionamento',
        loadComponent: () => import('./paginas/hubs/hub-page.component').then((m) => m.HubPageComponent),
        data: { titulo: 'Central de Relacionamento', hubId: 'plataforma-relacionamento' },
      },
      {
        path: 'relacionamento/atendimento',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import('./paginas/plataforma/plataforma-atendimento/plataforma-atendimento.component').then(
            (m) => m.PlataformaAtendimentoComponent
          ),
        data: {
          titulo: 'Caixa de entrada',
          subtitulo: 'Helpdesk híbrido — atendimento das clínicas.',
          permission: 'support.tickets.view',
          urlVoltar: '/plataforma/relacionamento',
          labelVoltar: 'Central de Relacionamento',
          voltarIntegrado: true,
        },
      },
      {
        path: 'relacionamento/tarefas',
        loadComponent: () =>
          import('./paginas/plataforma/plataforma-relacionamento-tarefas/plataforma-relacionamento-tarefas.component').then(
            (m) => m.PlataformaRelacionamentoTarefasComponent
          ),
        data: {
          titulo: 'Tarefas operacionais',
          subtitulo: 'Fila humana da Central de Relacionamento.',
          urlVoltar: '/plataforma/relacionamento',
          labelVoltar: 'Central de Relacionamento',
          voltarIntegrado: true,
        },
      },
      {
        path: 'relacionamento/jornadas',
        loadComponent: () =>
          import('./paginas/plataforma/plataforma-relacionamento-jornadas/plataforma-relacionamento-jornadas.component').then(
            (m) => m.PlataformaRelacionamentoJornadasComponent
          ),
        data: {
          titulo: 'Jornadas',
          subtitulo: 'Sequências internas de onboarding e ativação.',
          urlVoltar: '/plataforma/relacionamento',
          labelVoltar: 'Central de Relacionamento',
          voltarIntegrado: true,
        },
      },
      {
        path: 'relacionamento/modelos',
        loadComponent: () =>
          import('./paginas/plataforma/plataforma-relacionamento-modelos/plataforma-relacionamento-modelos.component').then(
            (m) => m.PlataformaRelacionamentoModelosComponent
          ),
        data: {
          titulo: 'Modelos de mensagens',
          subtitulo: 'Biblioteca de comunicação da plataforma.',
          urlVoltar: '/plataforma/relacionamento',
          labelVoltar: 'Central de Relacionamento',
          voltarIntegrado: true,
        },
      },
      {
        path: 'relacionamento/automacoes',
        loadComponent: () =>
          import('./paginas/plataforma/plataforma-automacoes/plataforma-automacoes.component').then(
            (m) => m.PlataformaAutomacoesComponent
          ),
        data: {
          titulo: 'Automações',
          subtitulo: 'Regras PLATFORM do Automation Engine.',
          urlVoltar: '/plataforma/relacionamento',
          labelVoltar: 'Central de Relacionamento',
          voltarIntegrado: true,
        },
      },
      {
        path: 'relacionamento/execucoes',
        loadComponent: () =>
          import('./paginas/plataforma/plataforma-automacao-execucoes/plataforma-automacao-execucoes.component').then(
            (m) => m.PlataformaAutomacaoExecucoesComponent
          ),
        data: {
          titulo: 'Histórico de execuções',
          subtitulo: 'Resultados e falhas das automações da plataforma.',
          urlVoltar: '/plataforma/relacionamento',
          labelVoltar: 'Central de Relacionamento',
          voltarIntegrado: true,
        },
      },
      {
        path: 'relacionamento/conhecimento',
        loadComponent: () =>
          import('./paginas/plataforma/plataforma-conhecimento/plataforma-conhecimento.component').then(
            (m) => m.PlataformaConhecimentoComponent
          ),
        data: {
          titulo: 'Base de conhecimento',
          subtitulo: 'Artigos da central de ajuda e do Go Assistant.',
          urlVoltar: '/plataforma/relacionamento',
          labelVoltar: 'Central de Relacionamento',
          voltarIntegrado: true,
        },
      },
      {
        path: 'relacionamento/respostas-prontas',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import('./paginas/plataforma/plataforma-respostas-prontas/plataforma-respostas-prontas.component').then(
            (m) => m.PlataformaRespostasProntasComponent
          ),
        data: {
          titulo: 'Respostas prontas',
          subtitulo: 'Modelos rápidos para o inbox de atendimento.',
          permission: 'support.canned.manage',
          urlVoltar: '/plataforma/relacionamento',
          labelVoltar: 'Central de Relacionamento',
          voltarIntegrado: true,
        },
      },
      {
        path: 'sistema',
        loadComponent: () => import('./paginas/hubs/hub-page.component').then((m) => m.HubPageComponent),
        data: { titulo: 'Plataforma e auditoria', hubId: 'plataforma-sistema' },
      },
      { path: 'clientes', loadComponent: () => import('./paginas/plataforma/plataforma-clientes-visao/plataforma-clientes-visao.component').then(m => m.PlataformaClientesVisaoComponent), data: { titulo: 'Clientes', subtitulo: 'Indicadores e acompanhamento da base de clientes.', urlVoltar: '/plataforma/clientes-atividade', labelVoltar: 'Clientes e atividade', voltarIntegrado: true } },
      { path: 'clientes/listagem', loadComponent: () => import('./paginas/plataforma/plataforma-clientes/plataforma-clientes.component').then(m => m.PlataformaClientesComponent), data: { titulo: 'Listagem de clientes', subtitulo: 'Consulte, filtre e acesse os clientes cadastrados.', urlVoltar: '/plataforma/clientes', labelVoltar: 'Voltar para Clientes', voltarIntegrado: true } },
      { path: 'clientes/:id', loadComponent: () => import('./paginas/plataforma/plataforma-cliente-detalhe/plataforma-cliente-detalhe.component').then(m => m.PlataformaClienteDetalheComponent), data: { titulo: 'Cliente', urlVoltar: '/plataforma/clientes/listagem', labelVoltar: 'Voltar para a listagem', voltarIntegrado: true } },
      { path: 'leads', loadComponent: () => import('./paginas/plataforma/plataforma-leads/plataforma-leads.component').then(m => m.PlataformaLeadsComponent), data: { titulo: 'Leads', subtitulo: 'Solicitações de demonstração da landing.', urlVoltar: '/plataforma/clientes-atividade', labelVoltar: 'Clientes e atividade', voltarIntegrado: true } },
      {
        path: 'trafego-landing',
        loadComponent: () =>
          import('./paginas/plataforma/plataforma-trafico-landing/plataforma-trafico-landing.component').then(
            (m) => m.PlataformaTraficoLandingComponent
          ),
        data: { titulo: 'Tráfego da landing', subtitulo: 'Visitantes únicos e cliques no site de marketing.', urlVoltar: '/plataforma/clientes-atividade', labelVoltar: 'Clientes e atividade', voltarIntegrado: true },
      },
      { path: 'notificacoes', loadComponent: () => import('./paginas/notificacoes/notificacoes.component').then(m => m.NotificacoesComponent), data: { titulo: 'Notificações', subtitulo: 'Central de notificações.', urlVoltar: '/plataforma/comunicacao', labelVoltar: 'Comunicação', voltarIntegrado: true } },
      {
        path: 'novidades',
        loadComponent: () =>
          import('./paginas/plataforma/plataforma-novidades/plataforma-novidades.component').then(
            (m) => m.PlataformaNovidadesComponent
          ),
        data: { titulo: 'Novidades e versão', subtitulo: 'Gerencie o changelog exibido aos usuários.', urlVoltar: '/plataforma/comunicacao', labelVoltar: 'Comunicação', voltarIntegrado: true },
      },
      {
        path: 'emails',
        loadComponent: () =>
          import('./paginas/plataforma/plataforma-emails/plataforma-emails.component').then((m) => m.PlataformaEmailsComponent),
        data: { titulo: 'E-mails', subtitulo: 'Envio manual de contato, cobrança e avisos para clientes e leads.', urlVoltar: '/plataforma/comunicacao', labelVoltar: 'Comunicação', voltarIntegrado: true },
      },
      {
        path: 'feedback',
        loadComponent: () =>
          import('./paginas/plataforma/plataforma-feedback/plataforma-feedback.component').then(
            (m) => m.PlataformaFeedbackComponent,
          ),
        data: {
          titulo: 'Feedback',
          subtitulo: 'Sugestões e problemas enviados pelos usuários do app.',
          urlVoltar: '/plataforma/comunicacao',
          labelVoltar: 'Comunicação',
          voltarIntegrado: true,
        },
      },
      { path: 'assinaturas', loadComponent: () => import('./paginas/plataforma/plataforma-assinaturas/plataforma-assinaturas.component').then(m => m.PlataformaAssinaturasComponent), data: { titulo: 'Assinaturas', subtitulo: 'Visão geral das assinaturas por cliente e empresa.', urlVoltar: '/plataforma/financeiro', labelVoltar: 'Financeiro', voltarIntegrado: true } },
      { path: 'faturas', loadComponent: () => import('./paginas/plataforma/plataforma-faturas/plataforma-faturas.component').then(m => m.PlataformaFaturasComponent), data: { titulo: 'Faturas / cobranças', subtitulo: 'Visão geral das faturas e cobranças por cliente e empresa.', urlVoltar: '/plataforma/financeiro', labelVoltar: 'Financeiro', voltarIntegrado: true } },
      { path: 'planos', loadComponent: () => import('./paginas/plataforma/plataforma-planos/plataforma-planos.component').then(m => m.PlataformaPlanosComponent), data: { titulo: 'Planos', urlVoltar: '/plataforma/financeiro', labelVoltar: 'Financeiro', voltarIntegrado: true } },
      { path: 'planos/novo', loadComponent: () => import('./paginas/plataforma/plataforma-plano-form/plataforma-plano-form.component').then(m => m.PlataformaPlanoFormComponent), data: { titulo: 'Novo plano', urlVoltar: '/plataforma/planos', labelVoltar: 'Voltar para Planos', voltarIntegrado: true } },
      { path: 'planos/:id/editar', loadComponent: () => import('./paginas/plataforma/plataforma-plano-form/plataforma-plano-form.component').then(m => m.PlataformaPlanoFormComponent), data: { titulo: 'Editar plano', urlVoltar: '/plataforma/planos', labelVoltar: 'Voltar para Planos', voltarIntegrado: true } },
      { path: 'configuracoes', loadComponent: () => import('./paginas/plataforma/plataforma-configuracoes/plataforma-configuracoes.component').then(m => m.PlataformaConfiguracoesComponent), data: { titulo: 'Configurações da plataforma', subtitulo: 'Parâmetros, integrações e serviços de infraestrutura.', urlVoltar: '/plataforma/sistema', labelVoltar: 'Plataforma e auditoria', voltarIntegrado: true } },
      { path: 'logs', loadComponent: () => import('./paginas/plataforma/plataforma-logs/plataforma-logs.component').then(m => m.PlataformaLogsComponent), data: { titulo: 'Meus logs de auditoria', subtitulo: 'Ações realizadas por você na plataforma', urlVoltar: '/plataforma/sistema', labelVoltar: 'Plataforma e auditoria', voltarIntegrado: true } },
      {
        path: 'filas',
        loadComponent: () => import('./paginas/hubs/hub-page.component').then((m) => m.HubPageComponent),
        data: { titulo: 'Filas e jobs', hubId: 'plataforma-filas' },
      },
      {
        path: 'filas/jobs',
        loadComponent: () =>
          import('./paginas/plataforma/plataforma-filas/plataforma-filas.component').then(
            (m) => m.PlataformaFilasComponent
          ),
        data: {
          titulo: 'Jobs',
          subtitulo: 'Fila pendente, falhos e contenção de e-mails.',
          urlVoltar: '/plataforma/filas',
          labelVoltar: 'Filas e jobs',
          voltarIntegrado: true,
        },
      },
      {
        path: 'filas/schedules',
        loadComponent: () =>
          import('./paginas/plataforma/plataforma-filas-schedules/plataforma-filas-schedules.component').then(
            (m) => m.PlataformaFilasSchedulesComponent
          ),
        data: {
          titulo: 'Schedules',
          subtitulo: 'Tarefas agendadas da plataforma.',
          urlVoltar: '/plataforma/filas',
          labelVoltar: 'Filas e jobs',
          voltarIntegrado: true,
        },
      },
      {
        path: 'filas/schedules/:id',
        loadComponent: () =>
          import('./paginas/plataforma/plataforma-filas-schedule-detalhe/plataforma-filas-schedule-detalhe.component').then(
            (m) => m.PlataformaFilasScheduleDetalheComponent
          ),
        data: {
          titulo: 'Schedule',
          subtitulo: 'Detalhe da tarefa agendada e última execução.',
          urlVoltar: '/plataforma/filas/schedules',
          labelVoltar: 'Schedules',
          voltarIntegrado: true,
        },
      },
      {
        path: 'organizacoes-online',
        loadComponent: () =>
          import('./paginas/plataforma/plataforma-organizacoes-online/plataforma-organizacoes-online.component').then(
            (m) => m.PlataformaOrganizacoesOnlineComponent
          ),
        data: { titulo: 'Empresas online', subtitulo: 'Organizações com sessão ativa no app neste momento.', urlVoltar: '/plataforma/clientes-atividade', labelVoltar: 'Clientes e atividade', voltarIntegrado: true },
      }],
  },
  { path: '404', loadComponent: () => import('./paginas/erro/erro-404.component').then(m => m.Erro404Component) },
  { path: '**', redirectTo: '404' }];
