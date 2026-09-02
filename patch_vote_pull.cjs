const fs = require('fs');
let content = fs.readFileSync('src/utils/legislative.ts', 'utf8');

// We want to give extra votes to popular/lider deputados, especially if they are from the base or centrao
// During totalSim/totalNao accumulation:
// if (vote === 'sim') {
//   totalSim += dep.cadeirasControle;
// ...

const replacement = `
    let votePower = dep.cadeirasControle;
    
    // Novas Traits Dinâmicas de Voto
    if (dep.traits.includes('lider')) {
      votePower += 8; // Líder puxa 8 votos adicionais
      if (party.posicaoAtual === 'centrao') votePower += 7; // Líder do centrão puxa ainda mais
    }
    if (dep.traits.includes('popular')) {
      votePower += 5; // Populares trazem votos da base
    }
    if (dep.traits.includes('impopular')) {
      votePower = Math.max(1, votePower - 3); // Impopulares perdem poder de puxar votos
    }

    if (vote === 'sim') {
      totalSim += votePower;
      partyVotes[party.id].sim += votePower;
    } else if (vote === 'nao') {
      totalNao += votePower;
      partyVotes[party.id].nao += votePower;
    } else {
      totalAbsten += votePower;
      partyVotes[party.id].absten += votePower;
    }
`;

content = content.replace(
  /if \(vote === 'sim'\) \{\s*totalSim \+= dep.cadeirasControle;\s*partyVotes\[party.id\]\.sim \+= dep.cadeirasControle;\s*\} else if \(vote === 'nao'\) \{\s*totalNao \+= dep.cadeirasControle;\s*partyVotes\[party.id\]\.nao \+= dep.cadeirasControle;\s*\} else \{\s*totalAbsten \+= dep.cadeirasControle;\s*partyVotes\[party.id\]\.absten \+= dep.cadeirasControle;\s*\}/,
  replacement.trim()
);

fs.writeFileSync('src/utils/legislative.ts', content);
