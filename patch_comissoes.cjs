const fs = require('fs');
const content = fs.readFileSync('src/utils/legislative.ts', 'utf-8');

const target = `  // Process queue for each commission
  Object.keys(lawsByComissao).forEach(sigla => {
    const queue = lawsByComissao[sigla];
    
    // Find if there's already an active law in this commission
    let activeLaw = queue.find(l => l.comissaoAtualAnaliseAtiva);

    // If no active law, pick one randomly
    if (!activeLaw && queue.length > 0) {
      activeLaw = queue[Math.floor(Math.random() * queue.length)];
      activeLaw.comissaoAtualAnaliseAtiva = true;
      activeLaw.mesesEmDiscussao = 0;
      // Lança 1d6 para o tempo de análise da comissão
      activeLaw.mesesNecessariosComissao = Math.floor(Math.random() * 6) + 1;
    }

    if (activeLaw) {
      activeLaw.mesesEmDiscussao = (activeLaw.mesesEmDiscussao || 0) + 1;
      const neededPerCommission = activeLaw.mesesNecessariosComissao || 1;

      // When committee debates finish
      if (activeLaw.mesesEmDiscussao >= neededPerCommission) {`;

const replacement = `  // Process queue for each commission
  Object.keys(lawsByComissao).forEach(sigla => {
    const queue = lawsByComissao[sigla];
    
    // VERIFICAR OBSTRUÇÃO DA OPOSIÇÃO / CENTRÃO DESCONTENTE
    const comissao = getComissaoBySigla(sigla);
    let isObstructed = false;
    let blockingParty = undefined;
    
    if (comissao && comissao.partidoPresidente) {
      const party = state.partidos.find(p => p.sigla === comissao.partidoPresidente);
      if (party) {
        // Bloqueio ocorre se a lealdade for muito baixa ou (popularidade baixa E não é base fiel)
        if (party.lealdade < 25 || (state.popularidade.geral < 35 && party.posicaoAtual !== 'base')) {
          isObstructed = true;
          blockingParty = party;
        }
      }
    }

    // Find if there's already an active law in this commission
    let activeLaw = queue.find(l => l.comissaoAtualAnaliseAtiva);

    // If no active law, pick one randomly
    if (!activeLaw && queue.length > 0) {
      activeLaw = queue[Math.floor(Math.random() * queue.length)];
      activeLaw.comissaoAtualAnaliseAtiva = true;
      activeLaw.mesesEmDiscussao = 0;
      // Lança 1d6 para o tempo de análise da comissão
      activeLaw.mesesNecessariosComissao = Math.floor(Math.random() * 6) + 1;
    }

    if (activeLaw) {
      if (isObstructed && blockingParty && activeLaw.origem !== 'oposicao') {
        // Lei não avança neste mês devido a obstrução na comissão
        const existingNews = newsItems.find(n => n.manchete.includes(\`OBSTRUÇÃO na \${sigla}\`));
        if (!existingNews) {
           newsItems.push({
             manchete: \`🛑 OBSTRUÇÃO na \${sigla}: Sob o comando do \${blockingParty.sigla}, a comissão travou o andamento do projeto "\${activeLaw.titulo}" devido à crise política. Negocie cargos e emendas para destravar.\`,
             jornal: 'Congresso em Foco',
             tipo: 'ruim'
           });
        }
        
        if (!activeLaw.historicoTramitacao) activeLaw.historicoTramitacao = [];
        const existingEtapa = activeLaw.historicoTramitacao.find(h => h.comissaoSigla === sigla);
        if (existingEtapa) {
           existingEtapa.status = 'pendente';
           existingEtapa.relator = \`Relator (\${blockingParty.sigla}) - OBSTRUÍDO\`;
        }
      } else {
        activeLaw.mesesEmDiscussao = (activeLaw.mesesEmDiscussao || 0) + 1;
        const neededPerCommission = activeLaw.mesesNecessariosComissao || 1;

        // When committee debates finish
        if (activeLaw.mesesEmDiscussao >= neededPerCommission) {`;

if (content.includes(target)) {
  fs.writeFileSync('src/utils/legislative.ts', content.replace(target, replacement));
  console.log("Success");
} else {
  console.log("Target not found");
}
