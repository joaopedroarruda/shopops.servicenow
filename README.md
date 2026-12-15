# ShopOps - ServiceNow

Projeto de estudo em ServiceNow: um cenário fictício de e-commerce (ShopOps)
modelado do zero, começando por serviços e dependências no CMDB antes de
tratar incidentes.

Este é um ambiente de laboratório (PDI), não de produção.

## Fase TI-1: base

### Ambiente

- ServiceNow PDI, versão Australia, patch 7
- Update set: `ShopOps - TI - 1 - Base` (escopo Global)
- Plugins ativos: Incident, Problem, Change, Knowledge e CMDB

### Grupos

- Central de Serviços TI
- TI - Aplicações
- TI - Infraestrutura
- CAB (Change Advisory Board)

### Usuários de teste

| Usuário | Grupo | Papéis |
|---|---|---|
| ana.central | Central de Serviços TI | itil |
| bruno.apps | TI - Aplicações | itil |
| carla.infra | TI - Infraestrutura | itil |
| diego.cab | CAB | change_manager + itil |

As senhas não são versionadas neste repositório.

**Decisão sobre o diego.cab:** com apenas `change_manager`, ele via mudanças
mas não incidentes. Por isso recebeu também o papel `itil`. Validado com
Impersonate.

### CMDB

**Serviços (4)**, todos com Service classification = Business Service e
Support group = TI - Aplicações:

| Serviço | Business criticality |
|---|---|
| ShopOps - Loja Virtual | 1 - most critical |
| ShopOps - Pagamentos | 1 - most critical |
| ShopOps - Logística | 2 - somewhat critical |
| ShopOps - Atendimento ao Cliente | 2 - somewhat critical |

**Aplicações (5):** Gateway de Pagamento (mock), Sistema de Estoque (ERP),
API de Rastreio, E-mail Transacional e Painel do SAC.

**Relações (7)**, todas do tipo `Depends on::Used by`:

| Parent (serviço) | Child |
|---|---|
| Loja Virtual | Pagamentos |
| Loja Virtual | Sistema de Estoque (ERP) |
| Loja Virtual | E-mail Transacional |
| Pagamentos | Gateway de Pagamento (mock) |
| Logística | Sistema de Estoque (ERP) |
| Logística | API de Rastreio |
| Atendimento ao Cliente | Painel do SAC |

O Sistema de Estoque (ERP) sustenta dois serviços (Loja Virtual e Logística).

### Como foi criado

- Grupos e usuários: criados manualmente.
- `ShopOps - Pagamentos` e `Gateway de Pagamento (mock)`: criados
  manualmente, antes do script.
- Script [`scripts/ti/11-1-shopops-cmdb-seed.js`](scripts/ti/11-1-shopops-cmdb-seed.js):
  cria os demais serviços e aplicações (`ensure()` não duplica CIs) e 6 relações.
- `ShopOps - Atendimento ao Cliente` e sua relação com o Painel do SAC:
  criados manualmente, depois do script.
- Business criticality e Support group dos serviços: preenchidos manualmente.

**Atenção:** o script não verifica duplicidade de relações (`depends()`).
Não deve ser reexecutado sem remover antes as relações existentes.

### Governança

O update set `ShopOps - TI - 1 - Base` não registrou Customer Updates, pois a
fase envolveu apenas carga de dados, que update sets não capturam. Por isso a
reprodução depende do script e desta documentação. Veja
[`docs/update-sets`](docs/update-sets/README.md).

### Evidências

**Dependency View: Loja Virtual**

![Dependency View da Loja Virtual](docs/ti/01-dependency-view-loja-virtual.png)

**Dependency View: Sistema de Estoque (ERP)**

![Dependency View do ERP](docs/ti/02-dependency-view-erp.png)

**Relações no CMDB (7)**

![Relações em cmdb_rel_ci](docs/ti/03-relacoes-cmdb-rel-ci.png)

**Serviços com criticidade e grupo de suporte**

![Serviços](docs/ti/04-servicos-criticidade-grupo.png)

### Melhorias para a TI-2

- Preencher Support group nas aplicações.
- Conferir a coluna Class (`sys_class_name`) dos serviços e uniformizar, se necessário.

## Fase TI-2: Incident (parte 1, em andamento)

Incidentes da loja virtual passam a ser tratados automaticamente: serviço
crítico sobe o Impact para High, e o chamado cai no grupo de TI certo.

### Ambiente

- Update set: `TI-2.1 - Incident config` (escopo Global), com 9 Customer
  Updates. XML em [`docs/update-sets`](docs/update-sets/).

### O que já funciona

- Categorias e subcategorias personalizadas no Incident.
- Business Rule `TI-2.1 Elevar Impact de CI crítico` (before, Insert e Update,
  filtro "Configuration item is not empty"): se o CI estiver na lista de CIs
  críticos, o Impact vai para 1 - High e o usuário vê uma mensagem. Script em
  [`scripts/ti/br_elevar_impact_ci_critico.js`](scripts/ti/br_elevar_impact_ci_critico.js).
- System Property `shopops.critical_cis` com a lista de CIs críticos
  (Gateway de Pagamento (mock) e ShopOps - Loja Virtual).
- Assignment Rules por categoria (só atuam com o Assignment group vazio):

| Grupo | Categorias |
|---|---|
| TI - Aplicações | Loja Virtual, Pagamentos, Logística, Atendimento ao Cliente |
| TI - Infraestrutura | Comunicação |
| (sem regra) | Outros: triagem manual |

### Decisões técnicas

- A lista de CIs críticos fica numa System Property, e não no código, para o
  gestor alterar sem mexer em script.
- O script usa `trim()` em cada nome, para tolerar espaços depois da vírgula
  na property.
- A regra só eleva o Impact, nunca rebaixa. Assim não desfaz um ajuste manual
  para pior.
- Assignment Rule em vez de Flow Designer: é uma atribuição direta por
  categoria. Flow fica para processos com várias etapas.
- Logística agrupa Estoque e Rastreio. Foi para TI - Aplicações porque a
  maioria das subcategorias é de Estoque. Revisar na v0.1.
- Incidente sem categoria vai para o Service Desk, por uma regra padrão do
  ServiceNow.
- Apagar versus desativar: a preferência é desativar (`active = false`), que
  preserva o histórico e permite voltar atrás.

### Evidências

**Gateway com Impact elevado para High**

![Gateway com Impact 1](docs/ti/ti2_01_gateway_impact_high.png)

**Pagamentos atribuído a TI - Aplicações**

![Pagamentos](docs/ti/ti2_02_pagamentos_ti_aplicacoes.png)

**Comunicação atribuído a TI - Infraestrutura**

![Comunicação](docs/ti/ti2_03_comunicacao_ti_infraestrutura.png)

**System Property**

![Property](docs/ti/ti2_04_property_critical_cis.png)

**Business Rule**

![Business Rule](docs/ti/ti2_05_business_rule_script.png)

### Lições aprendidas

- O PDI caiu uma vez e a Business Rule foi perdida. Agora confirmo o update
  set Current e exporto o XML a cada passo.
- Um espaço depois da vírgula na property pode quebrar a comparação do nome
  do CI.

### Pendências

- Na v0.1, renomear a property para `x_seunome_shopops.critical_cis` (e trocar
  o nome no script) quando o scoped app existir.
- Os campos `affected_order` e `related_case` ficaram adiados até as tabelas
  da v0.1 existirem.
- Falta nesta release: SLA, UI Policy, Client Script, UI Action (Escalar como
  crítico), notificação, teste com Impersonate e tag.
