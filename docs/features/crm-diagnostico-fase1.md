# CRM nativo — Diagnóstico e entrega Fase 1

Data: 2026-12-06  
Backend canônico: `C:\Projetos\Java\gestgo_api` (Spring Boot)  
Frontend: `zion_med_front` (Angular)

## Diagnóstico

### Reaproveitável
- Tenant + Organization + billing/Asaas (`PlatformTenantService`)
- Leads de demonstração (`demonstration_requests`)
- Tarefas operacionais PLATFORM/ORGANIZATION (`operational_tasks`)
- Central de relacionamento admin (jornadas, templates, tasks)
- Pessoas, agenda, orçamentos/retornos (mobile tools), documentos
- Autenticação, multi-tenant (`X-Organization-Id`), permissões existentes

### Lacunas cobertas na Fase 1
- Perfil comercial da conta (Tenant)
- Notas administrativas por Tenant (não expostas ao cliente)
- Notas/tags/tarefas de relacionamento na Pessoa
- Timeline básica consolidada da conta
- Etapas comerciais nos leads

### Lacunas adiadas (Fases 2+)
- Central de Oportunidades / pipeline de paciente
- Kanban
- Health score numérico
- Automações avançadas de recuperação
- Integração profunda orçamento↔oportunidade

## Arquitetura adotada

Não há módulo/app “CRM” isolado. Capacidades transversais:

| Contexto | Persistência | API |
|---|---|---|
| Admin SaaS | `tenant_commercial_profiles`, `relationship_notes` (PLATFORM), `operational_tasks` related `tenant` | `/api/v1/platform/tenants/{id}/…` |
| Clínica | `relationship_notes` (ORGANIZATION), `relationship_tags`, `person_relationship_tags`, tasks related `person` | `/api/v1/pessoas/{id}/relationship/…` |
| Leads | colunas em `demonstration_requests` | `PUT /api/v1/platform/leads/{id}` |

## Migration
- `gestgo-app/.../db/migration/V50__crm_relationship.sql`

## Endpoints novos

### Plataforma
- `GET/PUT /api/v1/platform/tenants/{id}/commercial`
- `GET/POST /api/v1/platform/tenants/{id}/notes`
- `PUT/DELETE /api/v1/platform/tenants/{id}/notes/{noteId}`
- `GET/POST /api/v1/platform/tenants/{id}/tasks`
- `GET /api/v1/platform/tenants/{id}/timeline`
- `PUT /api/v1/platform/leads/{id}`

### Organização
- `GET /api/v1/pessoas/relationship-tags`
- `GET /api/v1/pessoas/{id}/relationship`
- `CRUD notas/tags/tasks` sob `/api/v1/pessoas/{id}/relationship/...`

## Frontend
- Detalhe cliente admin: abas Relacionamento, Notas, Tarefas + timeline
- Ficha pessoa: aba Relacionamento (tags, notas, tarefas)
- Leads: seletor de etapa comercial

## Limitações atuais
- Timeline admin agrega eventos existentes (cadastro, empresas, notas, tarefas); ainda não há barramento completo de eventos de billing/onboarding
- Conclusão de tarefas na ficha da pessoa ainda não expõe botão “concluir” dedicado (usa criação/listagem; complete global via `/automations/tasks`)
- Sem permissões CRM granulares novas — reutiliza `platform.admin` e `submissions.view`

---

## Fase 4 — entregue

Escopo: automações de acompanhamento que criam **apenas tarefas internas** (sem e-mail/WhatsApp/campanhas).

### Backend
- `CrmAutomationSweepService` (ORG): retornos atrasados, orçamentos sem resposta, oportunidades estagnadas
- `PlatformCrmAutomationSweepService` (PLATFORM): leads sem contato, próximo contato vencido, trials sem ativação, tarefas vencidas, expansão
- Idempotência via `correlation_id` em `operational_tasks`
- Agenda: ORG 09:20 / PLATFORM 09:40 (`America/Sao_Paulo`) em `GestgoScheduledTasks`
- Flag `gestgo.crm-automation.enabled` (+ `quote-stale-days`, `opportunity-stale-days`)
- `GET/POST /api/v1/oportunidades/automations/{status,run}` (`organization.manage` para run)
- `GET/POST /api/v1/platform/crm-automations/{status,run}` (`platform.admin`)

### Frontend
- Painel “Acompanhamento automático” em `/oportunidades` (aba Indicadores) com simular/executar
- Painel equivalente em `/plataforma/atencao`

### Fora do escopo desta fase (conforme doc)
- Integrações oficiais de comunicação, editor de automações, IA preditiva, chatbot, campanhas

## Fase 3 — entregue

### Backend
- Migration `V52__crm_intelligence.sql` (`relationship_events` + health fields)
- Health score explicável: `GET/POST /api/v1/platform/tenants/{id}/health[/evaluate]`
- Insights de conversão/recuperação: `GET /api/v1/oportunidades/insights`
- Eventos em notas/oportunidades; timeline enriquecida (admin + pessoa)

### Frontend
- Kanban com drag-and-drop em `/oportunidades`
- Aba Indicadores (conversão 30d, recuperação, retornos atrasados)
- Saúde da conta no detalhe do cliente admin
- Timeline de relacionamento na ficha da pessoa

## Fase 2 — entregue

### Backend
- Migration `V51__commercial_opportunities.sql`
- Entidade `CommercialOpportunity`
- `GET/POST/PUT/DELETE /api/v1/oportunidades`
- `GET /api/v1/oportunidades/central` (agrega oportunidades, quotes, followups, docs, agenda cancelada, tarefas)
- `GET /api/v1/platform/attention` (central de atenção admin)

### Frontend
- Página `/oportunidades` (Central + Pipeline)
- Item de menu Oportunidades
- Atalho no dashboard tenant
- Oportunidades na aba Relacionamento da pessoa
- Página `/plataforma/atencao` + menu admin
