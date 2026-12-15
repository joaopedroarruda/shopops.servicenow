/*
 * Business Rule: TI-2.1 Elevar Impact de CI critico
 * Tabela: incident | When: before | Insert + Update | Order: 100
 * Filtro: Configuration item is not empty
 *
 * Se o CI do incidente estiver na lista da System Property
 * shopops.critical_cis, eleva o Impact para 1 (High).
 * Nunca rebaixa o Impact.
 * O trim() tolera espacos depois da virgula na property.
 */
(function executeRule(current, previous) {

    if (current.cmdb_ci.nil()) {
        return;
    }

    var critical = gs.getProperty('shopops.critical_cis', '').split(',');
    var ciAtual = current.cmdb_ci.getDisplayValue().trim();

    for (var i = 0; i < critical.length; i++) {
        if (critical[i].trim() == ciAtual) {
            if (parseInt(current.getValue('impact'), 10) > 1) {
                current.setValue('impact', 1);
                gs.addInfoMessage('Impacto elevado: serviço crítico do e-commerce.');
            }
            break;
        }
    }

})(current, previous);
