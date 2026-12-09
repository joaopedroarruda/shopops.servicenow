# ShopOps — Projeto Prático de ITSM & CMDB no ServiceNow

Implementação prática de uma operação fictícia de e-commerce (**ShopOps**) no ServiceNow, estruturada seguindo boas práticas de **ITSM**, **CSDM** e governança de ambiente antes da construção de automações operacionais.

## Ambiente e Governança
* **Versão da Instância:** ServiceNow Australia (Patch 7) — Personal Developer Instance (PDI)
* **Escopo:** Global
* **Update Set (Fase TI-1):** `ShopOps - TI - 1 - Base` (*Complete*)
* **Plugins Base Ativos:** Incident Management, Problem Management, Change Management, Knowledge Management e CMDB (ativos nativamente na instância).

---

## Fase TI-1: Fundação, Acessos e Modelagem CMDB

### 1. Estrutura Organizacional e RBAC (`sys_user_group` / `sys_user`)
Configuração de 4 grupos funcionais e 4 personas para validação de filas, visibilidade e aprovações:

| Grupo | Persona de Teste | Papéis (`sys_user_has_role`) | Responsabilidade |
| :--- | :--- | :--- | :--- |
| `Central de Serviços TI` | `ana.central` | `itil` | Triagem inicial e atendimento N1 |
| `TI - Aplicações` | `bruno.apps` | `itil` | Sustentação de sistemas e serviços de negócio |
| `TI - Infraestrutura` | `carla.infra` | `itil` | Infraestrutura e serviços de mensageria/rede |
| `CAB` | `diego.cab` | `change_manager`, `itil` | Avaliação e aprovação de mudanças |

* **Decisão Técnica (RBAC):** Durante os testes com *Impersonate*, validou-se a necessidade de atribuir o papel `itil` em conjunto com `change_manager` ao perfil `diego.cab` para garantir visibilidade completa sobre incidentes vinculados a requisições de mudança.
* **Nota de Governança (Dados vs. Metadados):** Como a Fase TI-1 envolveu exclusivamente a criação de registos operacionais (utilizadores, grupos, CIs e relacionamentos), o Update Set `ShopOps - TI - 1 - Base` foi encerrado sem *Customer Updates*. A reprodutibilidade do ambiente é garantida pelo script idempotente em `scripts/ti/` e pela documentação externa de acessos.

### 2. Modelagem de Serviços e CIs (CMDB / CSDM)
Separação entre a camada de negócio e os componentes técnicos que a sustentam:

* **Camada de Serviços (`cmdb_ci_service` / `cmdb_ci_service_business`):**
  * `ShopOps - Loja Virtual` (*Service* | Criticidade: `1 - most critical` | Suporte: `TI - Aplicações`)
  * `ShopOps - Pagamentos` (*Business Service* | Criticidade: `1 - most critical` | Suporte: `TI - Aplicações`)
  * `ShopOps - Logística` (*Service* | Criticidade: `2 - somewhat critical` | Suporte: `TI - Aplicações`)
  * `ShopOps - Atendimento` (*Business Service* | Criticidade: `2 - somewhat critical` | Suporte: `TI - Aplicações`) — criado manualmente após a carga inicial para eliminar CIs órfãos.
* **Camada de Aplicações (`cmdb_ci_appl`):**
  * `Gateway de Pagamento (mock)`, `Sistema de Estoque (ERP)`, `API de Rastreio`, `E-mail Transacional` e `Painel do SAC`.

### 3. Automação de Carga e Relacionamentos (`cmdb_rel_ci`)
* Carga automatizada via **Scripts - Background** (`scripts/ti/script-11-1-cmdb-seed.js`) utilizando `GlideRecord` com função idempotente (`ensure`) para evitar duplicidade de CIs.
* Mapeamento de **7 relacionamentos** do tipo `Depends on::Used by` refletindo a análise de impacto em múltiplos níveis (evidências da *Dependency View* disponíveis em `docs/ti/`).
* **Melhoria Planejada (TI-2):** Padronizar as classes de `ShopOps - Loja Virtual` e `ShopOps - Logística` para `Business Service` (`cmdb_ci_service_business`), alinhando toda a camada de negócio criada via script aos registos criados manualmente.
