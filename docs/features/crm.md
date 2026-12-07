# GESTGO — IMPLEMENTAÇÃO DE CRM NATIVO E RELACIONAMENTO INTEGRADO

## 1. Papel e objetivo

Atue como Arquiteto de Software Sênior, Engenheiro Full Stack, Especialista em SaaS B2B, UX/UI, CRM, Customer Success, segurança e arquitetura multi-tenant.

Sua missão é analisar a arquitetura atual do Gestgo e implementar capacidades nativas de CRM e relacionamento comercial, integradas aos módulos existentes da plataforma.

**ATENÇÃO: não estamos construindo um novo CRM dentro do Gestgo. Estamos evoluindo o Gestgo para que suas funcionalidades existentes tenham capacidades de CRM.**

O Gestgo deve continuar sendo uma única plataforma, com a mesma identidade visual, autenticação, arquitetura, banco de dados, navegação e experiência de utilização.

A evolução deve fortalecer três pilares do produto:

- **Proteção:** fichas digitais, anamneses, termos, consentimentos, assinaturas e evidências.
- **Organização:** pessoas, agenda, serviços, documentos e processos.
- **Crescimento:** relacionamento, oportunidades, orçamentos, retornos, recuperação e fidelização de clientes.

A implementação deve atender a dois contextos distintos:

1. Administração da plataforma Gestgo, para gerenciamento das empresas contratantes do SaaS.
2. Empresas clientes do Gestgo, para gerenciamento do relacionamento com seus próprios clientes e pacientes.

Ambos devem fazer parte naturalmente dos módulos existentes.

## 2. Diretrizes arquiteturais obrigatórias

- Não incorporar um CRM open source externo.
- Não criar uma aplicação independente.
- Não criar outra marca ou produto.
- Não utilizar iframe para incorporar funcionalidades.
- Não criar outro sistema de autenticação.
- Não criar outro banco de dados exclusivamente para CRM.
- Não criar microserviços desnecessários.
- Não duplicar cadastros existentes.
- Não transformar o Gestgo em um ERP completo.
- Não substituir as funcionalidades documentais existentes.
- Não criar um design system paralelo.
- Não implementar funcionalidades sem integração real com o backend.
- Não utilizar dados fictícios na implementação final.
- Não introduzir complexidade prematura.
- Preservar integralmente as funcionalidades atuais.
- Seguir os padrões de arquitetura, nomenclatura, segurança e organização dos repositórios.
- Priorizar simplicidade operacional, manutenção reduzida e automação.
- Reutilizar componentes e serviços quando houver responsabilidade efetivamente compartilhada.
- Evitar abstrações genéricas criadas apenas para antecipar possibilidades futuras.

O CRM deve ser uma capacidade transversal do Gestgo, e não necessariamente um novo módulo monolítico na navegação.

## 3. Auditoria inicial obrigatória

Antes de modificar qualquer arquivo, analisar os repositórios disponíveis no workspace.

Considerar, caso estejam presentes:

- `zion_med_front`: frontend Angular.
- `gestgo_api`: backend Spring Boot.
- `gestgo-site`: site institucional e aquisição.

Esses nomes representam a estrutura conhecida do projeto. Confirmar a organização real dos repositórios antes de utilizá-los.

Identificar:

- Arquitetura atual.
- Backend canônico para as novas funcionalidades.
- Rotas existentes.
- Componentes reutilizáveis.
- Design system.
- Entidades e relacionamentos.
- Módulo Pessoas.
- Cadastro de empresas na plataforma administrativa.
- Cadastro de leads.
- Agenda e serviços.
- Orçamentos.
- Retornos.
- Documentos e protocolos.
- Link na Bio.
- Notificações.
- Assinaturas e billing.
- Integração Asaas.
- Serviços de e-mail.
- Integrações com WhatsApp.
- Jobs e agendamentos.
- Permissões.
- Isolamento multi-tenant.
- Recursos parcialmente implementados.
- Funcionalidades desabilitadas por feature flags.
- Estrutura de testes.
- Convenções de migrations.

Verificar especialmente se funcionalidades de orçamento, retorno, notificações e utilitários já possuem implementação funcional no backend selecionado.

Não criar novamente funcionalidades que já existem.

Antes de implementar, produzir um diagnóstico contendo:

- Funcionalidades existentes e reaproveitáveis.
- Funcionalidades incompletas.
- Lacunas identificadas.
- Alterações necessárias.
- Entidades afetadas.
- Rotas afetadas.
- Riscos de regressão.
- Estratégia de implementação incremental.

Utilizar evidências reais do código para fundamentar as decisões.

---

# PARTE I — PAINEL ADMINISTRATIVO DA PLATAFORMA

## 4. Evolução do cadastro de empresas

Transformar o cadastro de empresas existente na plataforma administrativa em uma visão consolidada de relacionamento comercial e Customer Success.

Não criar um segundo cadastro de empresas.

Aproveitar as telas existentes e adicionar funcionalidades contextuais.

A estrutura conceitual deve contemplar:

- Visão geral.
- Relacionamento comercial.
- Utilização.
- Assinatura e financeiro.
- Histórico.
- Notas.
- Tarefas.

A organização em abas, seções ou páginas deve seguir os padrões atuais do Gestgo.

Não duplicar informações que já estejam disponíveis de forma adequada.

## 5. Visão geral da empresa

Apresentar informações reais, quando disponíveis:

- Nome da empresa.
- Logotipo.
- Segmento.
- Responsável.
- Contatos comerciais.
- Data de cadastro.
- Origem da aquisição.
- Plano contratado.
- Status da assinatura.
- Receita mensal recorrente normalizada.
- Último acesso.
- Quantidade de usuários.
- Indicadores de utilização.
- Situação de ativação.
- Pendências comerciais.
- Próxima tarefa.
- Alertas de acompanhamento.

Disponibilizar ações rápidas:

- Adicionar anotação.
- Registrar contato comercial.
- Criar tarefa.
- Consultar assinatura.
- Consultar histórico.
- Enviar e-mail, quando houver integração disponível e autorização adequada.

Utilizar informações existentes no sistema.

Diferenciar informações indisponíveis de valores efetivamente iguais a zero.

## 6. Relacionamento comercial

Adicionar informações complementares ao cadastro existente:

- Origem do lead.
- Canal de aquisição.
- Campanha.
- UTMs, quando capturadas.
- Etapa comercial.
- Responsável comercial.
- Tags.
- Interesses em funcionalidades.
- Data do último contato.
- Data do próximo contato.
- Potencial de expansão.
- Motivo de perda.
- Motivo de cancelamento.

Reutilizar os cadastros existentes de leads, usuários e empresas.

O relacionamento comercial deve estar vinculado prioritariamente à conta comercial do Gestgo, representada pelo Tenant, respeitando a arquitetura encontrada.

Uma conta comercial pode possuir múltiplas Organizations.

Não duplicar o relacionamento comercial para cada unidade operacional.

## 7. Notas internas

Permitir registrar anotações administrativas sobre o relacionamento com cada conta.

Campos mínimos:

- Conteúdo.
- Autor.
- Data de criação.
- Data de atualização.
- Conta comercial relacionada.
- Categoria opcional.

Permitir criação, edição e exclusão conforme autorização.

Registrar informações de auditoria quando necessário.

Essas anotações não devem ser disponibilizadas aos clientes contratantes.

## 8. Tarefas comerciais

Permitir criar tarefas de acompanhamento relacionadas aos leads e às empresas.

Exemplos:

- Entrar em contato com novo lead.
- Acompanhar trial.
- Demonstrar funcionalidades.
- Verificar dificuldades de utilização.
- Acompanhar renovação.
- Avaliar possível upgrade.
- Investigar risco de cancelamento.

Campos:

- Título.
- Descrição.
- Responsável.
- Prioridade.
- Status.
- Data de vencimento.
- Data de conclusão.
- Origem manual ou automática.
- Entidade relacionada.

Status sugeridos:

- Pendente.
- Em andamento.
- Concluída.
- Cancelada.

Permitir concluir, reagendar, reabrir e cancelar tarefas.

Adicionar uma visão global de tarefas administrativas somente se isso melhorar a operação, evitando duplicar funcionalidades existentes.

## 9. Histórico de relacionamento

Criar uma timeline consolidada da conta comercial.

Registrar ou consultar eventos relevantes:

- Lead criado.
- Cadastro realizado.
- Primeiro acesso.
- Onboarding concluído.
- Primeiro modelo publicado.
- Primeiro documento assinado.
- Trial iniciado.
- Trial próximo do vencimento.
- Assinatura ativada.
- Pagamento confirmado.
- Inadimplência.
- Alteração de plano.
- Cancelamento.
- Contato comercial.
- Anotação.
- Tarefa concluída.

Reutilizar eventos, logs e registros existentes quando possível.

Não registrar dados clínicos, conteúdo de documentos, respostas de formulários ou informações sensíveis dos pacientes.

Evitar armazenar eventos repetitivos de alto volume sem finalidade comercial.

## 10. Indicadores de utilização e adoção

Apresentar métricas agregadas da utilização do Gestgo:

- Último acesso.
- Usuários ativos.
- Modelos publicados.
- Documentos enviados.
- Documentos assinados.
- Utilização da agenda.
- Utilização do Link na Bio.
- Utilização de outras funcionalidades relevantes.
- Evolução de utilização por período.

Permitir consolidação por Tenant e detalhamento por Organization.

Implementar filtros por períodos relevantes, respeitando a disponibilidade dos dados históricos.

Definir a ativação inicial, preferencialmente, como a primeira utilização bem-sucedida do principal fluxo de valor do Gestgo, como o recebimento de um documento assinado.

Validar essa definição com as regras de negócio existentes.

## 11. Ciclo de vida do cliente

Manter três dimensões independentes.

### Comercial

- Novo lead.
- Contatado.
- Em negociação.
- Convertido.
- Perdido.

### Assinatura

Reutilizar integralmente os estados do billing existente.

Não criar um campo paralelo de assinatura no CRM.

### Adoção

- Não iniciado.
- Em onboarding.
- Ativado.
- Saudável.
- Em atenção.
- Em risco.
- Inativo.

Os estados derivados de utilização devem ser calculados a partir de dados reais.

Um cliente pode estar comercialmente convertido, com assinatura ativa e operacionalmente em risco.

## 12. Central de atenção administrativa

Evoluir o dashboard administrativo existente para apresentar contas que precisam de acompanhamento.

Identificar:

- Leads sem contato.
- Cadastros sem primeiro acesso.
- Trials sem ativação.
- Trials próximos do vencimento.
- Clientes com redução relevante de utilização.
- Clientes inativos.
- Pagamentos atrasados.
- Tarefas vencidas.
- Possíveis oportunidades de expansão.

Cada indicador deve permitir abrir uma listagem correspondente, preferencialmente reaproveitando as telas existentes com filtros.

Priorizar informações acionáveis em vez de dashboards excessivamente complexos.

## 13. Health Score administrativo

Implementar inicialmente regras simples de saúde da conta, explicáveis e baseadas em dados reais.

Somente implementar um Health Score numérico após garantir disponibilidade suficiente de métricas.

Modelo conceitual futuro:

| Critério | Peso inicial sugerido |
|---|---:|
| Acesso recente | 20 |
| Onboarding concluído | 10 |
| Modelo publicado | 15 |
| Primeiro documento assinado | 25 |
| Utilização recorrente | 20 |
| Regularidade financeira | 10 |

Esses pesos são hipóteses e devem ser configuráveis ou centralizados em uma política de domínio.

Considerar o estágio do ciclo de vida e a frequência esperada de utilização.

Não classificar automaticamente um cliente como insatisfeito apenas porque não utiliza uma funcionalidade opcional.

Não apresentar previsões de cancelamento como fatos.

Contas sem informações suficientes devem ser classificadas como ainda não avaliadas.

## 14. Pipeline administrativo

Evoluir o cadastro existente de leads para permitir acompanhamento comercial.

Disponibilizar inicialmente uma listagem com filtros, etapas e tarefas.

Adicionar Kanban posteriormente, quando houver necessidade operacional.

As movimentações comerciais não devem alterar indevidamente estados de assinatura, billing ou utilização.

Estados automáticos devem ser derivados dos eventos reais do sistema.

Preservar o histórico do lead quando ele se converter em uma conta contratante.

---

# PARTE II — PAINEL DOS CLIENTES DO GESTGO

## 15. Evolução do módulo Pessoas

O módulo Pessoas deve se tornar o centro do relacionamento com clientes e pacientes.

Não criar outro cadastro de contatos ou clientes que duplique a entidade Person existente.

Manter os fluxos atuais de cadastro, edição, identificação, inativação e histórico.

Enriquecer o cadastro com uma visão consolidada de relacionamento.

A estrutura conceitual deve contemplar:

- Visão geral.
- Histórico.
- Documentos.
- Agendamentos.
- Orçamentos.
- Retornos.
- Relacionamento.

Utilizar abas ou seções conforme o design system e os componentes existentes.

A interface deve funcionar tanto para clínicas quanto para outros segmentos atendidos pelo Gestgo.

Utilizar terminologia adequada ao nicho quando houver configuração existente.

## 16. Visão 360° da pessoa

Apresentar, conforme disponibilidade e permissões:

- Dados cadastrais existentes.
- Contatos.
- Data de cadastro.
- Origem do relacionamento.
- Último atendimento, quando efetivamente registrado.
- Próximo agendamento.
- Documentos relacionados.
- Documentos pendentes.
- Orçamentos em aberto.
- Retornos previstos.
- Último contato registrado.
- Próxima ação.
- Tags.
- Situação do relacionamento.

Disponibilizar ações contextuais:

- Agendar.
- Enviar documento.
- Criar orçamento.
- Programar retorno.
- Registrar contato.
- Criar tarefa.
- Adicionar anotação.
- Abrir WhatsApp.

Todas as ações devem reutilizar as funcionalidades existentes sempre que possível.

Não apresentar um agendamento como atendimento realizado sem confirmação no sistema.

## 17. Histórico unificado

Consolidar a jornada da pessoa em uma timeline.

Exemplos:

- Cadastro realizado.
- Contato registrado.
- Agendamento criado.
- Agendamento cancelado.
- Atendimento confirmado.
- Ficha preenchida.
- Documento assinado.
- Orçamento criado.
- Orçamento enviado.
- Orçamento aprovado.
- Orçamento recusado.
- Retorno programado.
- Retorno realizado.
- Anotação registrada.
- Tarefa concluída.

Cada evento deve possuir, quando aplicável:

- Tipo.
- Data.
- Descrição.
- Responsável.
- Referência ao registro original.

Permitir navegação para a origem do evento, respeitando as permissões.

Não duplicar o conteúdo integral dos registros originais.

Manter a integridade e a rastreabilidade dos documentos.

## 18. Notas de relacionamento

Permitir registrar anotações relacionadas ao atendimento comercial e operacional.

Exemplos:

- Solicitou informações sobre determinado serviço.
- Prefere contato no período da tarde.
- Aguardando retorno sobre orçamento.
- Solicitou reagendamento.

Essas notas não devem ser apresentadas como prontuário clínico.

Não utilizar esse recurso como substituto de registros médicos ou clínicos regulamentados.

Restringir acesso conforme as permissões da organização.

## 19. Tags e segmentação

Adicionar tags ao cadastro de pessoas.

Exemplos:

- Novo interessado.
- Aguardando contato.
- Orçamento em aberto.
- Cliente recorrente.
- Retorno pendente.
- Cliente inativo.

Diferenciar tags manuais de condições calculadas automaticamente.

Não utilizar tags manuais como fonte de verdade para estados derivados de documentos, pagamentos, agenda ou orçamentos.

Permitir busca, filtros e segmentação.

Não criar segmentação baseada em informações clínicas sensíveis para campanhas comerciais.

## 20. Interessados e oportunidades

Permitir acompanhar interessados nos serviços oferecidos pela empresa.

Reaproveitar os cadastros existentes.

Avaliar, conforme a arquitetura, se interessados podem utilizar a entidade Person com classificação adequada ou se existe necessidade justificada de uma entidade complementar.

Não exigir preenchimento de dados clínicos, CPF ou informações desnecessárias apenas para registrar um interessado comercial.

Uma pessoa pode possuir múltiplas oportunidades ao longo do tempo.

Não confundir pessoa, oportunidade comercial, orçamento e agendamento.

Uma oportunidade poderá possuir:

- Pessoa relacionada.
- Serviço de interesse.
- Origem.
- Etapa.
- Valor estimado, quando informado.
- Responsável.
- Data de criação.
- Último contato.
- Próxima ação.
- Data de encerramento.
- Motivo de perda.

Etapas iniciais sugeridas:

- Novo interessado.
- Contato realizado.
- Avaliação agendada.
- Orçamento apresentado.
- Em negociação.
- Fechado.
- Perdido.

Não exigir que todas as empresas utilizem um pipeline complexo.

O fluxo deve permanecer simples para profissionais que trabalham sozinhos.

## 21. Integração com orçamentos

Identificar o módulo de orçamentos existente e completar sua integração com o relacionamento.

Não criar um segundo módulo de orçamentos.

Permitir consultar, conforme o domínio existente:

- Orçamentos criados.
- Orçamentos apresentados.
- Orçamentos aguardando resposta.
- Orçamentos aprovados.
- Orçamentos recusados.
- Orçamentos expirados.
- Valor total de propostas em aberto.
- Último contato.
- Próximo acompanhamento.

Possibilitar definir uma data de follow-up.

Ao aprovar ou recusar um orçamento, atualizar os indicadores e relacionamentos correspondentes.

Um orçamento aprovado não deve ser automaticamente considerado pagamento recebido ou receita realizada.

Diferenciar:

- Receita potencial.
- Valor aprovado.
- Valor efetivamente recebido, quando houver fonte financeira confiável.

Preservar a estrutura e as regras atuais dos orçamentos.

## 22. Gestão de retornos

Reaproveitar os recursos existentes de retorno e agenda.

Permitir programar retornos relacionados a uma pessoa ou serviço.

Campos conceituais:

- Pessoa.
- Serviço, quando aplicável.
- Data prevista.
- Responsável.
- Observação operacional.
- Status.
- Agendamento relacionado.

Status sugeridos:

- Programado.
- Próximo do vencimento.
- Pendente.
- Agendado.
- Realizado.
- Cancelado.

Os retornos devem ser definidos pela empresa ou pelo profissional responsável.

Não gerar automaticamente recomendações clínicas de tratamento ou periodicidade sem configuração adequada.

Permitir:

- Consultar retornos de hoje.
- Consultar próximos retornos.
- Identificar retornos atrasados.
- Agendar retorno.
- Reprogramar retorno.
- Concluir acompanhamento.

Evitar criar uma agenda paralela.

## 23. Integração com documentos

Utilizar o motor documental existente como fonte de informação.

Permitir identificar:

- Documentos enviados.
- Documentos aguardando assinatura.
- Documentos assinados.
- Documentos expirados.
- Reconsentimentos solicitados.
- Pendências relacionadas a agendamentos ou serviços, quando houver vínculo definido.

Disponibilizar ações para:

- Consultar documentos.
- Reenviar documento.
- Gerar novo envio.
- Consultar protocolo.
- Solicitar reconsentimento.

Respeitar as regras existentes de versionamento, identificação, assinatura, autorização, retenção e evidências.

Não alterar documentos assinados a partir do CRM.

Não criar um mecanismo paralelo de assinatura ou geração de PDF.

## 24. Integração com Link na Bio e agenda pública

Avaliar os recursos existentes de presença pública e captação.

Permitir, quando adequado:

- Registrar origem de interessados.
- Capturar solicitações de contato.
- Vincular agendamentos públicos à pessoa correspondente.
- Identificar o canal de aquisição.
- Criar oportunidade comercial a partir de uma solicitação explícita de interesse.

Não transformar automaticamente todo visitante ou clique em lead identificado.

Evitar cadastros duplicados.

Implementar validação e prevenção de abuso em formulários públicos.

Não expor informações internas de relacionamento em páginas públicas.

## 25. Central de Oportunidades

Esta é uma das principais funcionalidades da evolução do Gestgo.

Criar uma visão integrada e acionável das oportunidades e pendências da empresa.

O objetivo é responder à seguinte pergunta:

**O que preciso fazer hoje para organizar meus atendimentos, recuperar oportunidades e acompanhar meus clientes?**

Apresentar categorias como:

### Novos interessados

Pessoas aguardando primeiro contato.

### Orçamentos sem resposta

Propostas que precisam de acompanhamento.

### Retornos pendentes

Pessoas que possuem retorno previsto e ainda não concluído.

### Agendamentos cancelados ou não realizados

Quando houver informação confiável e possibilidade de reagendamento.

### Documentos pendentes

Fichas, termos e documentos que aguardam preenchimento ou assinatura.

### Clientes inativos

Pessoas sem atividade relevante durante um período configurável.

### Tarefas vencidas

Acompanhamentos comerciais e operacionais pendentes.

Para cada categoria, apresentar:

- Quantidade.
- Motivo da inclusão.
- Informações essenciais.
- Prazo, quando aplicável.
- Próxima ação recomendada.
- Link para o registro original.

Permitir executar ações diretamente ou navegar até o módulo responsável.

Não duplicar registros de agenda, orçamento, documento ou retorno.

A central deve funcionar como uma projeção das informações existentes, complementada por tarefas e oportunidades quando necessário.

Evitar contabilizar a mesma proposta várias vezes como receita potencial.

Diferenciar oportunidades comerciais de pendências operacionais ou documentais.

## 26. Dashboard do cliente

Evoluir o dashboard existente para incorporar indicadores relevantes de relacionamento.

Exemplos:

- Interessados aguardando contato.
- Orçamentos em aberto.
- Valor potencial dos orçamentos.
- Retornos previstos.
- Retornos atrasados.
- Documentos pendentes.
- Próximos agendamentos.
- Tarefas para hoje.

Não substituir o dashboard atual sem necessidade.

Não criar indicadores apenas para preencher espaço.

Priorizar informações que conduzam a uma ação concreta.

## 27. Kanban comercial

O Kanban é uma funcionalidade complementar, não o centro obrigatório da experiência.

Implementar somente após a estrutura de oportunidades e acompanhamento estar consolidada.

Permitir:

- Visualização por etapas.
- Filtros.
- Movimentação de oportunidades.
- Identificação de responsáveis.
- Acompanhamento de prazos.
- Acesso ao cadastro da pessoa.

Disponibilizar alternativa em formato de lista.

Movimentações manuais não podem alterar estados financeiros, clínicos ou documentais indevidamente.

Não implementar editor de pipelines complexos na primeira versão.

## 28. Comunicação com clientes

Aproveitar as funcionalidades existentes de comunicação.

Na primeira etapa, permitir acompanhamento manual e abertura de conversas pelo WhatsApp, quando houver número válido e autorização adequada.

A ação de abrir WhatsApp não significa que a mensagem foi enviada, entregue ou lida.

Permitir que o usuário registre manualmente o resultado do contato.

Utilizar modelos de mensagens contextuais, quando adequado:

- Acompanhamento de orçamento.
- Confirmação de agendamento.
- Lembrete de retorno.
- Reagendamento.
- Documento pendente.

Evitar incluir informações clínicas sensíveis em links, mensagens ou notificações.

Não implementar integração não oficial de WhatsApp como requisito obrigatório do CRM.

Não depender de uma integração de mensageria ainda indisponível para entregar valor na primeira versão.

Integrações automáticas poderão ser adicionadas posteriormente, utilizando mecanismos oficiais e compatíveis com a arquitetura do Gestgo.

---

# PARTE III — ARQUITETURA COMPARTILHADA

## 29. Separação dos contextos

Manter clara a distinção entre os dois contextos de negócio.

### Contexto administrativo

Entidades principais:

- Tenant.
- Organization.
- Lead da plataforma.
- Usuários administrativos.
- Assinaturas.
- Planos.
- Faturas.

Responsabilidade:

Gerenciar aquisição, conversão, relacionamento e retenção das empresas contratantes do Gestgo.

### Contexto do cliente

Entidades principais:

- Organization.
- Person.
- Serviços.
- Agendamentos.
- Orçamentos.
- Documentos.
- Retornos.
- Oportunidades.

Responsabilidade:

Gerenciar o relacionamento das empresas com seus próprios clientes e pacientes.

Os dois contextos podem compartilhar componentes e mecanismos técnicos, mas não dados, permissões ou regras de negócio indiscriminadamente.

## 30. Reutilização técnica

Avaliar o compartilhamento de componentes para:

- Timeline.
- Notas.
- Tags.
- Tarefas.
- Filtros.
- Listagens.
- Kanban.
- Indicadores.
- Processamento de eventos.
- Notificações.
- Agendamentos de ações.

Não criar um CRM Core genérico e complexo antes de identificar reutilização concreta.

Priorizar componentes coesos e responsabilidades claras.

Não utilizar relacionamentos polimórficos genéricos que enfraqueçam a integridade referencial ou dificultem o isolamento dos dados.

Preferir modelos explícitos quando necessário.

## 31. Modelagem de dados

Analisar o banco existente antes de criar novas tabelas.

Entidades conceituais que podem ser necessárias:

### Administração da plataforma

- Perfil comercial complementar da conta.
- Notas administrativas.
- Tarefas administrativas.
- Atividades comerciais.
- Tags administrativas.

### Organização cliente

- Notas de relacionamento.
- Tarefas de acompanhamento.
- Tags de pessoas.
- Oportunidades comerciais.
- Histórico complementar de relacionamento.

### Infraestrutura compartilhada

- Eventos de negócio.
- Registro de execuções de automações.
- Indicadores agregados, quando necessário.

Os nomes das tabelas e classes devem seguir os padrões encontrados nos repositórios.

Não assumir que todas essas entidades precisam ser criadas.

Reutilizar tabelas existentes sempre que adequado.

Garantir:

- Chaves estrangeiras.
- Índices.
- Constraints.
- Integridade referencial.
- Isolamento por contexto.
- Migrations não destrutivas.
- Compatibilidade com dados existentes.
- Auditoria.
- Retenção de dados.

Não alterar identificadores canônicos existentes.

## 32. Multi-tenancy

Respeitar rigorosamente a arquitetura multi-tenant atual.

No administrativo, o relacionamento comercial deve respeitar a conta contratante e suas unidades operacionais.

No painel cliente, todas as funcionalidades devem ser restritas à Organization autorizada.

Validar escopo no backend.

Não confiar exclusivamente em identificadores enviados pelo frontend.

Impedir acesso cruzado entre organizações, inclusive quando pertencentes ao mesmo Tenant, salvo quando houver regra explícita de autorização para consolidação.

Garantir que:

- Uma empresa não acesse informações comerciais de outra.
- Um cliente não acesse notas administrativas do Gestgo.
- Administradores comerciais não recebam acesso desnecessário a informações clínicas.
- Os endpoints respeitem o mecanismo de autenticação existente.
- Consultas, filtros e exportações mantenham o mesmo isolamento.

## 33. Eventos de negócio

Reutilizar mecanismos de eventos existentes.

Avaliar eventos administrativos:

- lead.created
- tenant.created
- user.first_login
- onboarding.completed
- subscription.activated
- subscription.overdue
- subscription.cancelled

Avaliar eventos operacionais:

- person.created
- appointment.created
- appointment.cancelled
- appointment.completed
- budget.created
- budget.approved
- budget.rejected
- document.sent
- document.signed
- return.scheduled
- return.completed

Os nomes são exemplos conceituais e devem ser adaptados às convenções existentes.

Os eventos poderão alimentar:

- Timeline.
- Indicadores.
- Central de oportunidades.
- Central de atenção administrativa.
- Tarefas.
- Automações futuras.

Implementar consistência transacional, idempotência e prevenção de duplicidade.

Quando houver processamento assíncrono, utilizar filas e jobs existentes.

Não introduzir Kafka, RabbitMQ ou infraestrutura adicional sem necessidade comprovada.

## 34. Automações

Na primeira versão, priorizar regras internas simples e determinísticas.

### Administração

- Identificar trial sem ativação.
- Identificar conta sem primeiro acesso.
- Identificar trial próximo do vencimento.
- Identificar clientes com baixa utilização.
- Criar tarefas de acompanhamento.

### Organizações clientes

- Identificar orçamento sem resposta.
- Identificar retorno pendente.
- Identificar tarefa vencida.
- Identificar documento pendente.
- Identificar agendamento que precisa de acompanhamento.

Inicialmente, priorizar alertas e tarefas em vez de comunicação automática externa.

Não implementar editor visual de workflows.

Para futuras automações de comunicação, garantir:

- Controle de frequência.
- Idempotência.
- Preferências de comunicação.
- Regras de exclusão.
- Registro de execução.
- Modo de simulação.
- Tratamento de falhas.
- Desabilitação por padrão.
- Ativação administrativa explícita.

Não disparar mensagens reais durante desenvolvimento e testes.

## 35. Planos e monetização

Preparar as funcionalidades para respeitar os recursos e permissões comerciais dos planos existentes.

Avaliar a infraestrutura atual de feature flags e limites.

Não criar um sistema de billing paralelo.

Não alterar preços, planos ou regras comerciais em produção sem autorização explícita.

Possível organização futura:

### Relacionamento básico

- Histórico.
- Notas.
- Retornos.
- Informações consolidadas.

### Relacionamento avançado

- Oportunidades comerciais.
- Pipeline.
- Recuperação de orçamentos.
- Segmentação avançada.
- Automações.

Essa distribuição é uma hipótese comercial, não uma definição obrigatória.

A arquitetura deve permitir habilitar ou desabilitar capacidades conforme o plano contratado, com validação efetiva no backend.

## 36. Experiência do usuário

As novas funcionalidades devem parecer parte natural do Gestgo.

Seguir:

- Design system existente.
- Componentes Angular existentes.
- Padrões de navegação.
- Tipografia.
- Ícones.
- Espaçamentos.
- Temas.
- Responsividade.
- Acessibilidade.
- Estados de carregamento.
- Estados vazios.
- Mensagens de erro.
- Feedback de sucesso.

Evitar:

- Excesso de cards.
- Gradientes desnecessários.
- Telas visualmente poluídas.
- Formulários extensos sem necessidade.
- Abas redundantes.
- Novos menus para cada funcionalidade.
- Jargões comerciais desnecessários.
- Componentes externos quando houver alternativa existente.

Não obrigar o usuário a entender conceitos de CRM.

Utilizar nomenclaturas naturais:

- Pessoas.
- Empresas.
- Relacionamento.
- Oportunidades.
- Retornos.
- Histórico.
- Tarefas.
- Orçamentos.

Preservar o fluxo atual dos usuários.

As informações complementares devem estar disponíveis sem dificultar ações simples, como cadastrar uma pessoa ou enviar um documento.

## 37. Organização da navegação

### Painel administrativo

Evoluir preferencialmente:

- Dashboard existente.
- Empresas existentes.
- Leads existentes.
- Assinaturas existentes.

Adicionar uma visão global de acompanhamento ou tarefas apenas quando houver justificativa.

### Painel cliente

Evoluir preferencialmente:

- Dashboard.
- Pessoas.
- Agenda.
- Documentos.
- Orçamentos.
- Retornos.
- Link na Bio.

A Central de Oportunidades poderá possuir uma entrada própria na navegação, caso seja a solução mais adequada após analisar a arquitetura atual do menu.

Não criar uma seção independente denominada CRM com cadastros duplicados.

## 38. Segurança e privacidade

Garantir:

- Autorização no backend.
- Permissões específicas de relacionamento, quando necessárias.
- Separação dos contextos administrativos e operacionais.
- Proteção contra acesso indevido por alteração de identificadores.
- Validação de parâmetros.
- Auditoria.
- Minimização de dados.
- Tratamento adequado de informações pessoais.
- Compatibilidade com as políticas de retenção e exclusão existentes.
- Proteção das informações clínicas.
- Respeito às preferências de comunicação.

Não utilizar dados clínicos para segmentação comercial indiscriminada.

Não incluir respostas de anamneses ou conteúdo de documentos em eventos de CRM.

Não registrar informações sensíveis em logs desnecessários.

A implementação técnica deve apoiar os requisitos de privacidade e proteção de dados, sem alegar conformidade jurídica integral apenas pela presença desses mecanismos.

## 39. Performance

Priorizar eficiência sem complexidade prematura.

Implementar:

- Paginação no backend.
- Filtros eficientes.
- Índices adequados.
- Consultas agregadas.
- Prevenção de N+1.
- Processamento em lotes quando necessário.
- Cache quando comprovadamente útil.
- Carregamento sob demanda.
- Consultas limitadas por escopo e período.

Evitar carregar todo o histórico de uma pessoa ou empresa de uma única vez.

Evitar recalcular todas as métricas a cada abertura de tela.

Não criar infraestrutura dedicada de analytics sem necessidade comprovada.

---

# PARTE IV — PLANO DE IMPLEMENTAÇÃO

## 40. Fase 0 — Auditoria e preparação

Executar:

- Auditoria dos repositórios.
- Identificação do backend canônico.
- Mapeamento das funcionalidades existentes.
- Mapeamento das entidades.
- Identificação de componentes reutilizáveis.
- Verificação de permissões.
- Verificação dos módulos parcialmente implementados.
- Definição de critérios de aceite.
- Planejamento de migrations.
- Identificação de riscos.

Produzir documentação técnica antes de realizar mudanças estruturais.

## 41. Fase 1 — Relacionamento essencial

Esta é a fase prioritária.

### Administração

- Evoluir cadastro de empresas.
- Adicionar visão consolidada.
- Adicionar informações comerciais complementares.
- Adicionar notas.
- Adicionar tarefas.
- Adicionar tags, quando necessário.
- Integrar informações de assinatura.
- Criar histórico básico.

### Clientes

- Evoluir cadastro de Pessoas.
- Adicionar visão consolidada.
- Adicionar notas de relacionamento.
- Adicionar tags.
- Adicionar tarefas de acompanhamento.
- Integrar histórico documental.
- Integrar informações de agenda.
- Integrar recursos existentes de retornos e orçamentos, quando operacionais.

Entregar funcionalidades completas de ponta a ponta.

Não criar apenas interfaces sem persistência ou integração funcional.

## 42. Fase 2 — Central de Oportunidades

Após validar a Fase 1:

- Integrar orçamentos.
- Integrar retornos.
- Integrar pendências documentais.
- Integrar agendamentos.
- Implementar acompanhamento de interessados.
- Implementar oportunidades comerciais.
- Implementar Central de Oportunidades.
- Evoluir dashboard cliente.
- Implementar Central de Atenção administrativa.
- Adicionar filtros acionáveis.

Priorizar recuperação de oportunidades e organização diária.

## 43. Fase 3 — Inteligência de relacionamento

Após validação de utilização:

- Implementar eventos complementares.
- Consolidar indicadores de adoção.
- Evoluir timeline.
- Implementar pipeline.
- Implementar Kanban, quando necessário.
- Implementar regras de saúde da conta.
- Implementar indicadores de conversão.
- Implementar indicadores de recuperação de oportunidades.

Não apresentar valores financeiros estimados como receita realizada.

## 44. Fase 4 — Automação e evolução

Somente após validar as fases anteriores:

- Automações administrativas.
- Automações de acompanhamento.
- Lembretes de retorno.
- Recuperação de orçamentos.
- Incentivo à ativação de trials.
- Identificação de oportunidades de expansão.
- Integrações oficiais de comunicação.
- Segmentação avançada.
- Evolução de funcionalidades por plano.

Não implementar inicialmente:

- Inteligência artificial preditiva.
- Chatbot comercial.
- Chat omnichannel.
- Editor de automações.
- Campanhas de marketing complexas.
- CRM genérico.
- ERP financeiro.
- Prontuário clínico completo.
- Aplicação independente.

## 45. Testes obrigatórios

Criar testes seguindo a infraestrutura existente.

Validar:

- Criação e edição de notas.
- Criação e conclusão de tarefas.
- Tags.
- Vínculos com pessoas.
- Vínculos com contas comerciais.
- Isolamento por Organization.
- Consolidação por Tenant.
- Bloqueio de acesso administrativo indevido.
- Integração com documentos.
- Integração com agenda.
- Integração com orçamentos.
- Integração com retornos.
- Preservação dos dados existentes.
- Filtros e paginação.
- Idempotência de eventos.
- Prevenção de duplicidade.
- Consistência dos estados comerciais.
- Permissões por plano, quando aplicáveis.
- Estados vazios.
- Tratamento de erros.
- Compatibilidade com os fluxos existentes.

Executar:

- Testes unitários.
- Testes de integração.
- Testes de autorização.
- Testes de isolamento multi-tenant.
- Verificação de tipos.
- Lint, quando disponível.
- Build do frontend.
- Build do backend.
- Testes end-to-end existentes, quando disponíveis.

Não declarar uma funcionalidade concluída sem evidências.

## 46. Critérios de aceite

A implementação será considerada adequada quando:

1. O Gestgo continuar sendo uma única aplicação.
2. Nenhum cadastro existente tiver sido duplicado desnecessariamente.
3. O administrador conseguir acompanhar o relacionamento com as empresas.
4. O cliente conseguir acompanhar o relacionamento com suas pessoas.
5. Notas administrativas não forem acessíveis aos clientes.
6. Dados de organizações diferentes permanecerem isolados.
7. O histórico utilizar informações reais.
8. Os módulos existentes permanecerem funcionais.
9. As oportunidades estiverem conectadas aos registros originais.
10. Os orçamentos, retornos, documentos e agendamentos mantiverem suas regras de negócio.
11. As telas seguirem a identidade visual do Gestgo.
12. Os usuários conseguirem utilizar as novas funcionalidades sem precisar aprender outro sistema.
13. A implementação não introduzir dependências externas desnecessárias.
14. As migrations forem seguras.
15. Os testes relevantes forem executados e documentados.

## 47. Documentação técnica

Criar documentação dentro da estrutura existente do projeto.

Documentar:

- Diagnóstico inicial.
- Arquitetura adotada.
- Decisões técnicas.
- Funcionalidades reaproveitadas.
- Entidades.
- Relacionamentos.
- Endpoints.
- Permissões.
- Eventos.
- Regras de negócio.
- Indicadores.
- Migrations.
- Testes.
- Limitações.
- Riscos.
- Roadmap.

Manter um checklist de funcionalidades:

- Existente.
- Reaproveitada.
- Implementada.
- Parcialmente implementada.
- Pendente.
- Bloqueada.

Não afirmar que um recurso está disponível em produção apenas porque existe no código.

## 48. Instruções finais de execução

Iniciar pela Fase 0.

Após a auditoria, apresentar o diagnóstico, o plano técnico e os arquivos que serão afetados.

Se o backend canônico estiver definido e não houver impedimentos relevantes, iniciar a implementação da Fase 1.

Não implementar todas as fases simultaneamente.

Não realizar refatorações generalizadas sem relação direta com o objetivo.

Não sobrescrever alterações locais existentes.

Não executar migrations destrutivas.

Não realizar deploy em produção.

Não alterar segredos, credenciais ou configurações de produção.

Não disparar mensagens reais durante testes.

Ao concluir cada etapa:

1. Revisar o código.
2. Executar os testes.
3. Corrigir problemas identificados.
4. Verificar regressões.
5. Atualizar documentação.
6. Informar arquivos criados e modificados.
7. Informar migrations.
8. Informar endpoints.
9. Informar funcionalidades efetivamente entregues.
10. Informar limitações e impedimentos.
11. Apresentar evidências das validações.

Caso encontre uma funcionalidade parcialmente implementada, avaliar se é mais eficiente completá-la do que criar outra.

Em todas as decisões, considerar:

- Isso melhora o Gestgo existente?
- Isso reaproveita sua infraestrutura?
- Isso reduz trabalho operacional?
- Isso resolve uma necessidade real?
- Isso pode ser mantido por uma equipe pequena?
- Isso preserva segurança e isolamento?
- Isso evita duplicidade?

O resultado final esperado é um Gestgo com capacidades nativas de relacionamento comercial e Customer Success, integrado à documentação, pessoas, agenda, serviços, empresas, orçamentos, retornos e demais funcionalidades existentes.

**Não construir outro produto. Evoluir o Gestgo.**