const fs = require('fs');

let content = fs.readFileSync('src/utils/simulation.ts', 'utf8');

const promisesEvaluation = `
  // Check promises if end of game
  let promisesScore = 0;
  let fulfilledCount = 0;
  let promiseDestaques: string[] = [];

  if (next.mes >= 48 && next.promessas) {
    next.promessas.forEach(p => {
      let progress = 0;
      if (p.tipo === 'pib') progress = next.economia.pibGrowth / p.alvo;
      else if (p.tipo === 'desemprego') progress = (20 - next.economia.unemployment) / (20 - p.alvo);
      else if (p.tipo === 'inflacao') progress = (15 - next.economia.inflation) / (15 - p.alvo);
      else if (p.tipo === 'superavit') progress = next.economia.superavitDeficit / p.alvo;
      else if (p.tipo === 'popularidade') progress = next.popularidade.geral / p.alvo;
      else if (p.tipo === 'orcamento_livre') progress = next.economia.orcamentoLivre / p.alvo;
      else if (p.tipo === 'governabilidade') progress = next.congresso.governabilidade / p.alvo;

      if (progress >= 1) {
        fulfilledCount++;
        promisesScore += 300;
        p.cumprida = true;
        promiseDestaques.push(\`Cumpriu a promessa: \${p.titulo}\`);
      } else {
        p.cumprida = false;
        promiseDestaques.push(\`Falhou na promessa: \${p.titulo}\`);
      }
    });
  }
`;

content = content.replace(/  if \(next\.congresso\.riscoImpeachment >= 90 && next\.congresso\.deputadosBase < 160\) \{/, promisesEvaluation.trim() + '\n\n  if (next.congresso.riscoImpeachment >= 90 && next.congresso.deputadosBase < 160) {');

// For re-election
const replaceReelection = `    if (next.popularidade.geral >= 50 && next.economia.pibGrowth > 1.5) {
      next.statusJogo = 'reeleito';
      next.resultadoFinal = {
        pontuacao: Math.round(next.popularidade.geral * 10 + next.economia.pibGrowth * 50 + (100 - next.economia.inflation) * 2) + promisesScore,
        tituloConquistado: 'Estadista Consagrado nas Urnas',
        motivoFim: 'Você completou os 4 anos de mandato mantendo a estabilidade democrática, crescimento econômico e venceu a reeleição no 2º turno com ampla maioria!',
        destaques: [
          '48 meses de mandato concluídos com sucesso',
          \`PIB final: \${next.economia.pibGrowth}%\`,
          \`Aprovação popular expressiva: \${next.popularidade.geral}%\`,
          ...promiseDestaques
        ]
      };`;

content = content.replace(/    if \(next\.popularidade\.geral >= 50 && next\.economia\.pibGrowth > 1\.5\) \{[\s\S]*?\]\n      \};/, replaceReelection);

// For normal finish
const replaceNormal = `      next.statusJogo = 'mandato_cumprido';
      next.resultadoFinal = {
        pontuacao: Math.round(next.popularidade.geral * 8 + next.economia.pibGrowth * 30) + promisesScore,
        tituloConquistado: 'Sobrevivente do Presidencialismo de Coalizão',
        motivoFim: 'Você cumpriu integralmente os 4 anos no Palácio do Planalto. Enfrentou turbulências e entrega a faixa presidencial com o país em funcionamento.',
        destaques: [
          '4 anos de mandato cumpridos até o último dia',
          \`Economia entregue com \${next.economia.pibGrowth}% de crescimento\`,
          ...promiseDestaques
        ]
      };`;

content = content.replace(/      next\.statusJogo = 'mandato_cumprido';[\s\S]*?\]\n      \};/, replaceNormal);

fs.writeFileSync('src/utils/simulation.ts', content);
