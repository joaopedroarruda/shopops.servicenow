/*
 * ShopOps TI-1 - Carga inicial do CMDB
 * Executar em: Scripts - Background (escopo Global)
 *
 * ATENCAO: ensure() nao duplica CIs, mas depends() NAO verifica
 * duplicidade. Nao reexecutar sem remover as relacoes antes.
 *
 * Fora deste script (feito manualmente):
 * - Grupos e usuarios de teste
 * - Business criticality e Support group dos servicos
 * - ShopOps - Atendimento ao Cliente e sua relacao com o Painel do SAC
 */

function ensure(table, name) {
  var g = new GlideRecord(table);
  g.addQuery('name', name);
  g.query();
  if (g.next()) return g.getUniqueValue();
  g.initialize();
  g.setValue('name', name);
  return g.insert();
}

var relType = new GlideRecord('cmdb_rel_type');
relType.get('name', 'Depends on::Used by');

function depends(parentId, childId) {
  var r = new GlideRecord('cmdb_rel_ci');
  r.initialize();
  r.setValue('parent', parentId);
  r.setValue('child', childId);
  r.setValue('type', relType.getUniqueValue());
  r.insert();
}

var loja = ensure('cmdb_ci_service', 'ShopOps - Loja Virtual');
var pagto = ensure('cmdb_ci_service', 'ShopOps - Pagamentos');
var logi = ensure('cmdb_ci_service', 'ShopOps - Logística');
var gateway = ensure('cmdb_ci_appl', 'Gateway de Pagamento (mock)');
var erp = ensure('cmdb_ci_appl', 'Sistema de Estoque (ERP)');
var track = ensure('cmdb_ci_appl', 'API de Rastreio');
var painel = ensure('cmdb_ci_appl', 'Painel do SAC');
var email = ensure('cmdb_ci_appl', 'E-mail Transacional');

depends(loja, pagto); depends(loja, erp); depends(loja, email);
depends(pagto, gateway); depends(logi, track); depends(logi, erp);

gs.info('ShopOps TI: serviços e CIs criados.');
