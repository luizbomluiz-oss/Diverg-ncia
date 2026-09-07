const fs = require('fs');

const missingStates = {
  SC: [
    { nome: 'Grande Florianópolis', municipios: ['Florianópolis', 'São José', 'Palhoça'] },
    { nome: 'Vale do Itajaí', municipios: ['Itajaí', 'Blumenau', 'Navegantes'] },
    { nome: 'Norte Catarinense', municipios: ['Joinville', 'Jaraguá do Sul'] },
    { nome: 'Oeste Catarinense', municipios: ['Chapecó'] },
    { nome: 'Sul Catarinense', municipios: ['Criciúma'] },
    { nome: 'Serrana', municipios: ['Lages'] }
  ],
  ES: [
    { nome: 'Metropolitana de Vitória', municipios: ['Vitória', 'Vila Velha', 'Serra', 'Cariacica'] },
    { nome: 'Litoral Sul', municipios: ['Cachoeiro de Itapemirim', 'Marataízes'] },
    { nome: 'Central Espírito-Santense', municipios: ['Linhares', 'Colatina'] },
    { nome: 'Noroeste Espírito-Santense', municipios: ['Barra de São Francisco', 'Nova Venécia'] }
  ],
  MA: [
    { nome: 'Norte Maranhense', municipios: ['São Luís', 'São José de Ribamar', 'Paço do Lumiar'] },
    { nome: 'Oeste Maranhense', municipios: ['Imperatriz', 'Açailândia'] },
    { nome: 'Centro Maranhense', municipios: ['Santa Inês', 'Bacabal'] },
    { nome: 'Leste Maranhense', municipios: ['Caxias', 'Timon'] },
    { nome: 'Sul Maranhense', municipios: ['Balsas'] }
  ],
  PB: [
    { nome: 'Mata Paraibana', municipios: ['João Pessoa', 'Santa Rita', 'Cabedelo'] },
    { nome: 'Agreste Paraibano', municipios: ['Campina Grande', 'Guarabira'] },
    { nome: 'Borborema', municipios: ['Monteiro'] },
    { nome: 'Sertão Paraibano', municipios: ['Patos', 'Sousa', 'Cajazeiras'] }
  ],
  RN: [
    { nome: 'Leste Potiguar', municipios: ['Natal', 'Parnamirim', 'São Gonçalo do Amarante'] },
    { nome: 'Oeste Potiguar', municipios: ['Mossoró', 'Assu'] },
    { nome: 'Central Potiguar', municipios: ['Caicó', 'Currais Novos'] },
    { nome: 'Agreste Potiguar', municipios: ['Macaíba', 'Ceará-Mirim'] }
  ],
  AL: [
    { nome: 'Leste Alagoano', municipios: ['Maceió', 'Rio Largo', 'Marechal Deodoro'] },
    { nome: 'Agreste Alagoano', municipios: ['Arapiraca', 'Palmeira dos Índios'] },
    { nome: 'Sertão Alagoano', municipios: ['Delmiro Gouveia', 'Santana do Ipanema'] }
  ],
  SE: [
    { nome: 'Leste Sergipano', municipios: ['Aracaju', 'Nossa Senhora do Socorro', 'São Cristóvão'] },
    { nome: 'Agreste Sergipano', municipios: ['Itabaiana', 'Lagarto'] },
    { nome: 'Sertão Sergipano', municipios: ['Nossa Senhora da Glória'] }
  ],
  PI: [
    { nome: 'Centro-Norte Piauiense', municipios: ['Teresina', 'Campo Maior'] },
    { nome: 'Sudoeste Piauiense', municipios: ['Floriano', 'São Raimundo Nonato'] },
    { nome: 'Sudeste Piauiense', municipios: ['Picos'] },
    { nome: 'Norte Piauiense', municipios: ['Parnaíba', 'Piripiri'] }
  ],
  TO: [
    { nome: 'Oriental do Tocantins', municipios: ['Palmas', 'Porto Nacional'] },
    { nome: 'Ocidental do Tocantins', municipios: ['Araguaína', 'Gurupi', 'Paraíso do Tocantins'] }
  ],
  RO: [
    { nome: 'Leste Rondoniense', municipios: ['Ji-Paraná', 'Vilhena', 'Ariquemes', 'Cacoal'] },
    { nome: 'Madeira-Guaporé', municipios: ['Porto Velho', 'Guajará-Mirim'] }
  ],
  AC: [
    { nome: 'Vale do Acre', municipios: ['Rio Branco', 'Sena Madureira'] },
    { nome: 'Vale do Juruá', municipios: ['Cruzeiro do Sul', 'Tarauacá'] }
  ],
  AP: [
    { nome: 'Sul do Amapá', municipios: ['Macapá', 'Santana'] },
    { nome: 'Norte do Amapá', municipios: ['Oiapoque', 'Laranjal do Jari'] }
  ],
  RR: [
    { nome: 'Norte de Roraima', municipios: ['Boa Vista', 'Pacaraima'] },
    { nome: 'Sul de Roraima', municipios: ['Rorainópolis', 'Caracaraí'] }
  ]
};

let output = '';

for (const [uf, regions] of Object.entries(missingStates)) {
  output += `  ${uf}: [\n`;
  regions.forEach((region, index) => {
    const id = `${uf.toLowerCase()}_${region.nome.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
    output += `    {\n`;
    output += `      id: '${id}',\n`;
    output += `      nome: '${region.nome}',\n`;
    output += `      uf: '${uf}',\n`;
    output += `      perfilEconomico: 'Polo diversificado.',\n`;
    output += `      recursosLocais: ['Comércio', 'Serviços', 'Agropecuária'],\n`;
    output += `      qualidadeLogistica: 'Média',\n`;
    output += `      municipios: [\n`;
    region.municipios.forEach((muni, mIndex) => {
      const muniId = `${uf}-${index}-${mIndex}`;
      output += `        { id: '${muniId}', nome: '${muni}', uf: '${uf}', microrregiaoId: '${id}', populacao: '100 mil', pibBi: 1.0, prefeitoNome: 'Prefeito(a)', prefeitoPartido: 'MDB' }${mIndex === region.municipios.length - 1 ? '' : ','}\n`;
    });
    output += `      ]\n`;
    output += `    }${index === regions.length - 1 ? '' : ','}\n`;
  });
  output += `  ],\n`;
}

fs.writeFileSync('missing_states.txt', output);
