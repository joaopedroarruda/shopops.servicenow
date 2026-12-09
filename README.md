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
