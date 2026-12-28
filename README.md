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

## Fase TI-2: Incident

Incidentes da loja passam a ser tratados automaticamente: serviço crítico sobe
o Impact para High, o chamado vai para o grupo certo e um P1 avisa o time.

### Ambiente

- Update set: `TI-2.1 - Incident config` (escopo Global). XML em
  [`docs/update-sets`](docs/update-sets/).
- O app ShopOps precisa existir antes da importação.

### O que foi feito

- Categorias e subcategorias personalizadas no Incident.
- Business Rule `TI-2.1 Elevar Impact de CI crítico`: se o CI estiver na
  property `shopops.critical_cis`, o Impact vai para 1 - High. Script em
  [`scripts/ti/br_elevar_impact_ci_critico.js`](scripts/ti/br_elevar_impact_ci_critico.js).
- Client Script `ShopOps - Verificar CI crítico` e Script Include
  `ShopOpsCriticalCI`.
- Assignment Rules por categoria (só atuam com o Assignment group vazio):

| Grupo | Categorias |
|---|---|
| TI - Aplicações | Loja Virtual, Pagamentos, Logística, Atendimento ao Cliente |
| TI - Infraestrutura | Comunicação |
| (sem regra) | Outros: triagem manual |

- SLAs: P1 - Resposta, P1 - Resolução e P2 - Resolução.
- Campo `u_affected_order` (Pedido afetado), obrigatório em Pagamentos por UI
  Policy.
- Campos Serviço crítico e Justificativa de criticidade, com UI Policy.
- Client Script que mostra um aviso quando o Impact muda para 1.
- UI Action "Escalar como crítico", que exige justificativa.
- Business Rule `ShopOps - Evento de P1`: quando um incidente vira P1, dispara
  o evento `shopops.incident.escalated`, e a notificação avisa o grupo
  TI - Aplicações.

### Decisões técnicas

- A lista de CIs críticos fica numa System Property, para o gestor alterar sem
  mexer em script.
- O script usa `trim()` em cada nome, para tolerar espaços depois da vírgula.
- A regra só eleva o Impact, nunca rebaixa.
- Assignment Rule em vez de Flow Designer: é uma atribuição direta por
  categoria.
- O evento de P1 é disparado por Business Rule, e não pelo botão, para valer
  em qualquer caminho e não avisar em dobro.
- Desativar em vez de apagar, para preservar o histórico.

### Evidências

**Gateway com Impact elevado para High**

![Gateway com Impact 1](docs/ti/ti2_01_gateway_impact_high.png)

**Atribuição por categoria**

![Pagamentos](docs/ti/ti2_02_pagamentos_ti_aplicacoes.png)

![Comunicação](docs/ti/ti2_03_comunicacao_ti_infraestrutura.png)

**System Property e Business Rule**

![Property](docs/ti/ti2_04_property_critical_cis.png)

![Business Rule](docs/ti/ti2_05_business_rule_script.png)

**UI Action, evento e e-mail de P1**

![UI Action](docs/ti/TI-2_01_ui_action.png)

![Evento de P1](docs/ti/TI-2_03_evento_p1_processado.png)

![E-mail de P1](docs/ti/TI-2_04_email_p1.png)

**Teste com Impersonate**

![Teste com Impersonate](docs/ti/TI-2_06_teste_impersonate.png)

### Lições aprendidas

- O PDI caiu uma vez e a Business Rule foi perdida. Agora confirmo o update
  set atual e exporto o XML.
- Um espaço depois da vírgula na property pode quebrar a comparação do CI.
- Testando com Impersonate, o analista não via o Pedido afetado. Faltava o
  papel `x_2073319_shopops.user`, agora dado ao grupo TI - Aplicações. Papéis
  de grupo não vão no update set.

### Pendências

- Renomear a property para `x_2073319_shopops.critical_cis` (e no script).
- Campo `related_case`, quando o SAC (v0.2) estiver pronto.
