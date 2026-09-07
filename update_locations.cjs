const fs = require('fs');

const scEnriched = `  SC: [
    {
      id: 'sc_florianopolis',
      nome: 'Grande Florianópolis',
      uf: 'SC',
      perfilEconomico: 'Tecnologia, Turismo, Administração Pública e Serviços.',
      recursosLocais: ['Mercado Consumidor', 'Educação & TI', 'Turismo', 'Serviços Públicos'],
      qualidadeLogistica: 'Alta',
      municipios: [
        { id: 'SC-FLN', nome: 'Florianópolis', uf: 'SC', microrregiaoId: 'sc_florianopolis', populacao: '537 mil', pibBi: 21.0, prefeitoNome: 'Topázio Neto', prefeitoPartido: 'PSD' },
        { id: 'SC-SJE', nome: 'São José', uf: 'SC', microrregiaoId: 'sc_florianopolis', populacao: '270 mil', pibBi: 11.0, prefeitoNome: 'Orvino Coelho', prefeitoPartido: 'PSD' },
        { id: 'SC-PAL', nome: 'Palhoça', uf: 'SC', microrregiaoId: 'sc_florianopolis', populacao: '222 mil', pibBi: 7.0, prefeitoNome: 'Eduardo Freccia', prefeitoPartido: 'PL' },
        { id: 'SC-BIG', nome: 'Biguaçu', uf: 'SC', microrregiaoId: 'sc_florianopolis', populacao: '76 mil', pibBi: 2.5, prefeitoNome: 'Salmir da Silva', prefeitoPartido: 'MDB' },
        { id: 'SC-SAI', nome: 'Santo Amaro da Imperatriz', uf: 'SC', microrregiaoId: 'sc_florianopolis', populacao: '23 mil', pibBi: 0.8, prefeitoNome: 'Ricardo Lauro', prefeitoPartido: 'MDB' },
        { id: 'SC-GCR', nome: 'Governador Celso Ramos', uf: 'SC', microrregiaoId: 'sc_florianopolis', populacao: '14 mil', pibBi: 0.6, prefeitoNome: 'Marcos Henrique', prefeitoPartido: 'PSD' },
        { id: 'SC-TIJ', nome: 'Tijucas', uf: 'SC', microrregiaoId: 'sc_florianopolis', populacao: '51 mil', pibBi: 2.1, prefeitoNome: 'Eloi Mariano', prefeitoPartido: 'PSD' },
        { id: 'SC-CAN', nome: 'Canelinha', uf: 'SC', microrregiaoId: 'sc_florianopolis', populacao: '13 mil', pibBi: 0.4, prefeitoNome: 'Diogo Maciel', prefeitoPartido: 'PL' },
        { id: 'SC-SJB', nome: 'São João Batista', uf: 'SC', microrregiaoId: 'sc_florianopolis', populacao: '38 mil', pibBi: 1.2, prefeitoNome: 'Pedro Alfredo', prefeitoPartido: 'MDB' },
        { id: 'SC-NTR', nome: 'Nova Trento', uf: 'SC', microrregiaoId: 'sc_florianopolis', populacao: '14 mil', pibBi: 0.5, prefeitoNome: 'Tiago Dalsasso', prefeitoPartido: 'MDB' },
        { id: 'SC-MGC', nome: 'Major Gercino', uf: 'SC', microrregiaoId: 'sc_florianopolis', populacao: '3.4 mil', pibBi: 0.1, prefeitoNome: 'Valmor Kammers', prefeitoPartido: 'PSDB' },
        { id: 'SC-RQU', nome: 'Rancho Queimado', uf: 'SC', microrregiaoId: 'sc_florianopolis', populacao: '3.2 mil', pibBi: 0.1, prefeitoNome: 'Cleci Veronezi', prefeitoPartido: 'MDB' },
        { id: 'SC-ANI', nome: 'Anitápolis', uf: 'SC', microrregiaoId: 'sc_florianopolis', populacao: '3.3 mil', pibBi: 0.1, prefeitoNome: 'Solange Back', prefeitoPartido: 'MDB' },
        { id: 'SC-AFW', nome: 'Alfredo Wagner', uf: 'SC', microrregiaoId: 'sc_florianopolis', populacao: '10 mil', pibBi: 0.3, prefeitoNome: 'Gilmar Sani', prefeitoPartido: 'PSDB' },
        { id: 'SC-ANG', nome: 'Angelina', uf: 'SC', microrregiaoId: 'sc_florianopolis', populacao: '4.8 mil', pibBi: 0.15, prefeitoNome: 'Rosinei Silveira', prefeitoPartido: 'MDB' },
        { id: 'SC-ACA', nome: 'Antônio Carlos', uf: 'SC', microrregiaoId: 'sc_florianopolis', populacao: '9.5 mil', pibBi: 0.4, prefeitoNome: 'Geraldo Pauli', prefeitoPartido: 'MDB' },
        { id: 'SC-SPA', nome: 'São Pedro de Alcântara', uf: 'SC', microrregiaoId: 'sc_florianopolis', populacao: '5.8 mil', pibBi: 0.2, prefeitoNome: 'Charles da Silva', prefeitoPartido: 'MDB' }
      ]
    },
    {
      id: 'sc_itajai',
      nome: 'Itajaí & Litoral Norte',
      uf: 'SC',
      perfilEconomico: 'Complexo portuário internacional, logística, pesca e turismo.',
      recursosLocais: ['Logística Portuária', 'Pesca', 'Construção Naval', 'Turismo'],
      qualidadeLogistica: 'Excelente',
      municipios: [
        { id: 'SC-ITA', nome: 'Itajaí', uf: 'SC', microrregiaoId: 'sc_itajai', populacao: '264 mil', pibBi: 33.0, prefeitoNome: 'Robison Coelho', prefeitoPartido: 'PL' },
        { id: 'SC-NAV', nome: 'Navegantes', uf: 'SC', microrregiaoId: 'sc_itajai', populacao: '86 mil', pibBi: 6.0, prefeitoNome: 'Libardoni Lauro', prefeitoPartido: 'PL' },
        { id: 'SC-BC', nome: 'Balneário Camboriú', uf: 'SC', microrregiaoId: 'sc_itajai', populacao: '145 mil', pibBi: 7.5, prefeitoNome: 'Juliana Pavan', prefeitoPartido: 'PSD' },
        { id: 'SC-CAM', nome: 'Camboriú', uf: 'SC', microrregiaoId: 'sc_itajai', populacao: '85 mil', pibBi: 2.8, prefeitoNome: 'Elcio Kuhnen', prefeitoPartido: 'MDB' },
        { id: 'SC-ILH', nome: 'Ilhota', uf: 'SC', microrregiaoId: 'sc_itajai', populacao: '17 mil', pibBi: 0.6, prefeitoNome: 'Erico de Oliveira', prefeitoPartido: 'MDB' },
        { id: 'SC-PEN', nome: 'Penha', uf: 'SC', microrregiaoId: 'sc_itajai', populacao: '33 mil', pibBi: 1.1, prefeitoNome: 'Aquiles da Costa', prefeitoPartido: 'MDB' },
        { id: 'SC-PIC', nome: 'Balneário Piçarras', uf: 'SC', microrregiaoId: 'sc_itajai', populacao: '27 mil', pibBi: 1.0, prefeitoNome: 'Tiago Baltt', prefeitoPartido: 'MDB' },
        { id: 'SC-LUA', nome: 'Luiz Alves', uf: 'SC', microrregiaoId: 'sc_itajai', populacao: '13 mil', pibBi: 0.5, prefeitoNome: 'Marcos Rossi', prefeitoPartido: 'PSDB' },
        { id: 'SC-PBL', nome: 'Porto Belo', uf: 'SC', microrregiaoId: 'sc_itajai', populacao: '27 mil', pibBi: 1.2, prefeitoNome: 'Joel Lucinda', prefeitoPartido: 'MDB' },
        { id: 'SC-ITP', nome: 'Itapema', uf: 'SC', microrregiaoId: 'sc_itajai', populacao: '75 mil', pibBi: 3.2, prefeitoNome: 'Alexandre Xepa', prefeitoPartido: 'PL' },
        { id: 'SC-BOM', nome: 'Bombinhas', uf: 'SC', microrregiaoId: 'sc_itajai', populacao: '25 mil', pibBi: 0.9, prefeitoNome: 'Paulinho', prefeitoPartido: 'PSD' }
      ]
    },
    {
      id: 'sc_blumenau',
      nome: 'Vale do Itajaí (Blumenau)',
      uf: 'SC',
      perfilEconomico: 'Polo têxtil, vestuário, metalmecânico, cervejeiro e tecnologia.',
      recursosLocais: ['Têxtil & Vestuário', 'Educação & TI', 'Metalmecânico', 'Cervejeiro'],
      qualidadeLogistica: 'Alta',
      municipios: [
        { id: 'SC-BLU', nome: 'Blumenau', uf: 'SC', microrregiaoId: 'sc_blumenau', populacao: '361 mil', pibBi: 17.0, prefeitoNome: 'Egidio Ferrari', prefeitoPartido: 'PL' },
        { id: 'SC-BRU', nome: 'Brusque', uf: 'SC', microrregiaoId: 'sc_blumenau', populacao: '141 mil', pibBi: 7.2, prefeitoNome: 'André Vechi', prefeitoPartido: 'PL' },
        { id: 'SC-GAS', nome: 'Gaspar', uf: 'SC', microrregiaoId: 'sc_blumenau', populacao: '72 mil', pibBi: 3.5, prefeitoNome: 'Paulo Koerich', prefeitoPartido: 'PL' },
        { id: 'SC-IND', nome: 'Indaial', uf: 'SC', microrregiaoId: 'sc_blumenau', populacao: '71 mil', pibBi: 3.0, prefeitoNome: 'Silvio César', prefeitoPartido: 'PL' },
        { id: 'SC-POM', nome: 'Pomerode', uf: 'SC', microrregiaoId: 'sc_blumenau', populacao: '34 mil', pibBi: 2.1, prefeitoNome: 'Ércio Kriek', prefeitoPartido: 'DEM' },
        { id: 'SC-TIM', nome: 'Timbó', uf: 'SC', microrregiaoId: 'sc_blumenau', populacao: '45 mil', pibBi: 2.4, prefeitoNome: 'Flávio Buzzi', prefeitoPartido: 'PL' },
        { id: 'SC-ROD', nome: 'Rodeio', uf: 'SC', microrregiaoId: 'sc_blumenau', populacao: '11 mil', pibBi: 0.4, prefeitoNome: 'Valcir Ferrari', prefeitoPartido: 'PSD' },
        { id: 'SC-RDC', nome: 'Rio dos Cedros', uf: 'SC', microrregiaoId: 'sc_blumenau', populacao: '12 mil', pibBi: 0.4, prefeitoNome: 'Jorge Stolf', prefeitoPartido: 'PSDB' },
        { id: 'SC-BDN', nome: 'Benedito Novo', uf: 'SC', microrregiaoId: 'sc_blumenau', populacao: '11 mil', pibBi: 0.35, prefeitoNome: 'Arrabel Murara', prefeitoPartido: 'MDB' },
        { id: 'SC-DTP', nome: 'Doutor Pedrinho', uf: 'SC', microrregiaoId: 'sc_blumenau', populacao: '4.0 mil', pibBi: 0.15, prefeitoNome: 'Kristina Simas', prefeitoPartido: 'MDB' },
        { id: 'SC-API', nome: 'Apiúna', uf: 'SC', microrregiaoId: 'sc_blumenau', populacao: '10 mil', pibBi: 0.3, prefeitoNome: 'Marcelo Doutel', prefeitoPartido: 'PL' },
        { id: 'SC-ASC', nome: 'Ascurra', uf: 'SC', microrregiaoId: 'sc_blumenau', populacao: '8.0 mil', pibBi: 0.25, prefeitoNome: 'Arão Josino', prefeitoPartido: 'PSD' },
        { id: 'SC-GUB', nome: 'Guabiruba', uf: 'SC', microrregiaoId: 'sc_blumenau', populacao: '24 mil', pibBi: 0.9, prefeitoNome: 'Zirke', prefeitoPartido: 'PP' },
        { id: 'SC-BTV', nome: 'Botuverá', uf: 'SC', microrregiaoId: 'sc_blumenau', populacao: '5.3 mil', pibBi: 0.3, prefeitoNome: 'Alcir Merizio', prefeitoPartido: 'MDB' }
      ]
    },
    {
      id: 'sc_joinville',
      nome: 'Norte Catarinense (Joinville)',
      uf: 'SC',
      perfilEconomico: 'Maior polo industrial do estado. Metalmecânica, plástico e tecnologia.',
      recursosLocais: ['Siderurgia & Metalurgia', 'Metalmecânico', 'Plásticos', 'Portos (Acesso)'],
      qualidadeLogistica: 'Excelente',
      municipios: [
        { id: 'SC-JOI', nome: 'Joinville', uf: 'SC', microrregiaoId: 'sc_joinville', populacao: '616 mil', pibBi: 36.0, prefeitoNome: 'Adriano Silva', prefeitoPartido: 'NOVO' },
        { id: 'SC-JAR', nome: 'Jaraguá do Sul', uf: 'SC', microrregiaoId: 'sc_joinville', populacao: '182 mil', pibBi: 10.0, prefeitoNome: 'Jair Franzner', prefeitoPartido: 'MDB' },
        { id: 'SC-ARA', nome: 'Araquari', uf: 'SC', microrregiaoId: 'sc_joinville', populacao: '45 mil', pibBi: 4.5, prefeitoNome: 'Gordo', prefeitoPartido: 'PL' },
        { id: 'SC-SFS', nome: 'São Francisco do Sul', uf: 'SC', microrregiaoId: 'sc_joinville', populacao: '54 mil', pibBi: 5.0, prefeitoNome: 'Godofredo Gomes', prefeitoPartido: 'MDB' },
        { id: 'SC-GAR', nome: 'Garuva', uf: 'SC', microrregiaoId: 'sc_joinville', populacao: '18 mil', pibBi: 1.1, prefeitoNome: 'Dr. Rodrigo', prefeitoPartido: 'MDB' },
        { id: 'SC-ITO', nome: 'Itapoá', uf: 'SC', microrregiaoId: 'sc_joinville', populacao: '21 mil', pibBi: 1.8, prefeitoNome: 'Jeferson Garcia', prefeitoPartido: 'MDB' },
        { id: 'SC-GUA', nome: 'Guaramirim', uf: 'SC', microrregiaoId: 'sc_joinville', populacao: '46 mil', pibBi: 2.3, prefeitoNome: 'Adriano Zimmermann', prefeitoPartido: 'PL' },
        { id: 'SC-SCH', nome: 'Schroeder', uf: 'SC', microrregiaoId: 'sc_joinville', populacao: '22 mil', pibBi: 0.9, prefeitoNome: 'Lauro Tomczak', prefeitoPartido: 'PP' },
        { id: 'SC-MAS', nome: 'Massaranduba', uf: 'SC', microrregiaoId: 'sc_joinville', populacao: '17 mil', pibBi: 0.7, prefeitoNome: 'Moacir Kasmirski', prefeitoPartido: 'UNIÃO' },
        { id: 'SC-COR', nome: 'Corupá', uf: 'SC', microrregiaoId: 'sc_joinville', populacao: '16 mil', pibBi: 0.6, prefeitoNome: 'Claudio Finta', prefeitoPartido: 'MDB' },
        { id: 'SC-CAL', nome: 'Campo Alegre', uf: 'SC', microrregiaoId: 'sc_joinville', populacao: '12 mil', pibBi: 0.4, prefeitoNome: 'Alice Grosskopf', prefeitoPartido: 'MDB' },
        { id: 'SC-SBS', nome: 'São Bento do Sul', uf: 'SC', microrregiaoId: 'sc_joinville', populacao: '83 mil', pibBi: 3.5, prefeitoNome: 'Tomazini', prefeitoPartido: 'PL' },
        { id: 'SC-RNE', nome: 'Rio Negrinho', uf: 'SC', microrregiaoId: 'sc_joinville', populacao: '39 mil', pibBi: 1.5, prefeitoNome: 'Caio Treml', prefeitoPartido: 'PL' },
        { id: 'SC-CAN', nome: 'Canoinhas', uf: 'SC', microrregiaoId: 'sc_joinville', populacao: '54 mil', pibBi: 2.0, prefeitoNome: 'Juliana Maciel', prefeitoPartido: 'PL' },
        { id: 'SC-PTU', nome: 'Porto União', uf: 'SC', microrregiaoId: 'sc_joinville', populacao: '35 mil', pibBi: 1.3, prefeitoNome: 'Eliseu Mibach', prefeitoPartido: 'PSD' },
        { id: 'SC-MAF', nome: 'Mafra', uf: 'SC', microrregiaoId: 'sc_joinville', populacao: '55 mil', pibBi: 2.2, prefeitoNome: 'Emerson Maas', prefeitoPartido: 'MDB' }
      ]
    },
    {
      id: 'sc_chapeco',
      nome: 'Oeste Catarinense (Chapecó)',
      uf: 'SC',
      perfilEconomico: 'Agroindústria alimentícia, frigoríficos, milho, soja e suinocultura.',
      recursosLocais: ['Agropecuária', 'Proteína Animal', 'Soja & Milho', 'Frigoríficos'],
      qualidadeLogistica: 'Alta',
      municipios: [
        { id: 'SC-CHA', nome: 'Chapecó', uf: 'SC', microrregiaoId: 'sc_chapeco', populacao: '254 mil', pibBi: 11.0, prefeitoNome: 'João Rodrigues', prefeitoPartido: 'PSD' },
        { id: 'SC-XAN', nome: 'Xanxerê', uf: 'SC', microrregiaoId: 'sc_chapeco', populacao: '51 mil', pibBi: 2.2, prefeitoNome: 'Oscar Martarello', prefeitoPartido: 'PL' },
        { id: 'SC-CON', nome: 'Concórdia', uf: 'SC', microrregiaoId: 'sc_chapeco', populacao: '81 mil', pibBi: 3.8, prefeitoNome: 'Rogério Pacheco', prefeitoPartido: 'PL' },
        { id: 'SC-JOA', nome: 'Joaçaba', uf: 'SC', microrregiaoId: 'sc_chapeco', populacao: '30 mil', pibBi: 2.0, prefeitoNome: 'Vilson Sartori', prefeitoPartido: 'PL' },
        { id: 'SC-SMO', nome: 'São Miguel do Oeste', uf: 'SC', microrregiaoId: 'sc_chapeco', populacao: '44 mil', pibBi: 2.1, prefeitoNome: 'Wilson Trevisan', prefeitoPartido: 'PSD' },
        { id: 'SC-MAR', nome: 'Maravilha', uf: 'SC', microrregiaoId: 'sc_chapeco', populacao: '26 mil', pibBi: 1.2, prefeitoNome: 'Sandro Donati', prefeitoPartido: 'PSD' },
        { id: 'SC-PIN', nome: 'Pinhalzinho', uf: 'SC', microrregiaoId: 'sc_chapeco', populacao: '22 mil', pibBi: 1.1, prefeitoNome: 'Mario Afonso', prefeitoPartido: 'MDB' },
        { id: 'SC-SLO', nome: 'São Lourenço do Oeste', uf: 'SC', microrregiaoId: 'sc_chapeco', populacao: '24 mil', pibBi: 1.0, prefeitoNome: 'Agustini', prefeitoPartido: 'PP' },
        { id: 'SC-SEA', nome: 'Seara', uf: 'SC', microrregiaoId: 'sc_chapeco', populacao: '18 mil', pibBi: 0.9, prefeitoNome: 'Edemilson Canale', prefeitoPartido: 'PSD' },
        { id: 'SC-XAX', nome: 'Xaxim', uf: 'SC', microrregiaoId: 'sc_chapeco', populacao: '29 mil', pibBi: 1.3, prefeitoNome: 'Chico Folle', prefeitoPartido: 'MDB' },
        { id: 'SC-PAL', nome: 'Palmitos', uf: 'SC', microrregiaoId: 'sc_chapeco', populacao: '16 mil', pibBi: 0.6, prefeitoNome: 'Dair Enge', prefeitoPartido: 'MDB' },
        { id: 'SC-ITG', nome: 'Itapiranga', uf: 'SC', microrregiaoId: 'sc_chapeco', populacao: '17 mil', pibBi: 0.8, prefeitoNome: 'Alexandre Ribas', prefeitoPartido: 'PP' },
        { id: 'SC-DCE', nome: 'Dionísio Cerqueira', uf: 'SC', microrregiaoId: 'sc_chapeco', populacao: '15 mil', pibBi: 0.5, prefeitoNome: 'Thyago Gnoatto', prefeitoPartido: 'MDB' }
      ]
    },
    {
      id: 'sc_criciuma',
      nome: 'Sul Catarinense (Criciúma & Tubarão)',
      uf: 'SC',
      perfilEconomico: 'Polo cerâmico, plástico, carvão mineral, confecção e agronegócio.',
      recursosLocais: ['Cerâmica', 'Carvão Mineral', 'Plásticos', 'Vestuário'],
      qualidadeLogistica: 'Alta',
      municipios: [
        { id: 'SC-CRI', nome: 'Criciúma', uf: 'SC', microrregiaoId: 'sc_criciuma', populacao: '214 mil', pibBi: 8.5, prefeitoNome: 'Vaguinho', prefeitoPartido: 'PSD' },
        { id: 'SC-TUB', nome: 'Tubarão', uf: 'SC', microrregiaoId: 'sc_criciuma', populacao: '105 mil', pibBi: 4.5, prefeitoNome: 'Estêvão', prefeitoPartido: 'PSD' },
        { id: 'SC-ARA', nome: 'Araranguá', uf: 'SC', microrregiaoId: 'sc_criciuma', populacao: '68 mil', pibBi: 2.6, prefeitoNome: 'Cesar Cesa', prefeitoPartido: 'MDB' },
        { id: 'SC-ICA', nome: 'Içara', uf: 'SC', microrregiaoId: 'sc_criciuma', populacao: '53 mil', pibBi: 2.0, prefeitoNome: 'Dalvania Cardoso', prefeitoPartido: 'PP' },
        { id: 'SC-FOR', nome: 'Forquilhinha', uf: 'SC', microrregiaoId: 'sc_criciuma', populacao: '27 mil', pibBi: 1.1, prefeitoNome: 'José Cláudio', prefeitoPartido: 'PP' },
        { id: 'SC-NVE', nome: 'Nova Veneza', uf: 'SC', microrregiaoId: 'sc_criciuma', populacao: '13 mil', pibBi: 0.6, prefeitoNome: 'Rogério Frigo', prefeitoPartido: 'PSDB' },
        { id: 'SC-URU', nome: 'Urussanga', uf: 'SC', microrregiaoId: 'sc_criciuma', populacao: '21 mil', pibBi: 0.8, prefeitoNome: 'Stélio', prefeitoPartido: 'PP' },
        { id: 'SC-CDS', nome: 'Cocal do Sul', uf: 'SC', microrregiaoId: 'sc_criciuma', populacao: '17 mil', pibBi: 0.7, prefeitoNome: 'Fernando de Fáveri', prefeitoPartido: 'MDB' },
        { id: 'SC-LMU', nome: 'Lauro Müller', uf: 'SC', microrregiaoId: 'sc_criciuma', populacao: '15 mil', pibBi: 0.5, prefeitoNome: 'Valdir Fontanella', prefeitoPartido: 'PP' },
        { id: 'SC-SID', nome: 'Siderópolis', uf: 'SC', microrregiaoId: 'sc_criciuma', populacao: '13 mil', pibBi: 0.4, prefeitoNome: 'Franqui Salvaro', prefeitoPartido: 'PSDB' },
        { id: 'SC-LAG', nome: 'Laguna', uf: 'SC', microrregiaoId: 'sc_criciuma', populacao: '46 mil', pibBi: 1.5, prefeitoNome: 'Peterson Crippa', prefeitoPartido: 'PL' },
        { id: 'SC-IMB', nome: 'Imbituba', uf: 'SC', microrregiaoId: 'sc_criciuma', populacao: '45 mil', pibBi: 1.8, prefeitoNome: 'Rosenvaldo da Silva', prefeitoPartido: 'PSB' },
        { id: 'SC-CPB', nome: 'Capivari de Baixo', uf: 'SC', microrregiaoId: 'sc_criciuma', populacao: '25 mil', pibBi: 1.5, prefeitoNome: 'Marcia Roberg', prefeitoPartido: 'PP' },
        { id: 'SC-JAG', nome: 'Jaguaruna', uf: 'SC', microrregiaoId: 'sc_criciuma', populacao: '20 mil', pibBi: 0.6, prefeitoNome: 'Laerte Silva', prefeitoPartido: 'PP' },
        { id: 'SC-ORL', nome: 'Orleans', uf: 'SC', microrregiaoId: 'sc_criciuma', populacao: '23 mil', pibBi: 0.9, prefeitoNome: 'Jorge Koch', prefeitoPartido: 'MDB' },
        { id: 'SC-SRL', nome: 'Santa Rosa de Lima', uf: 'SC', microrregiaoId: 'sc_criciuma', populacao: '2.1 mil', pibBi: 0.1, prefeitoNome: 'Salésio Wiemes', prefeitoPartido: 'MDB' }
      ]
    },
    {
      id: 'sc_lages',
      nome: 'Serrana (Lages)',
      uf: 'SC',
      perfilEconomico: 'Madeira, papel, celulose, maçã, pecuária e turismo de serra.',
      recursosLocais: ['Madeira & Celulose', 'Pecuária', 'Agropecuária', 'Turismo'],
      qualidadeLogistica: 'Média',
      municipios: [
        { id: 'SC-LAG', nome: 'Lages', uf: 'SC', microrregiaoId: 'sc_lages', populacao: '164 mil', pibBi: 5.5, prefeitoNome: 'Carmen Zanotto', prefeitoPartido: 'CIDADANIA' },
        { id: 'SC-SJO', nome: 'São Joaquim', uf: 'SC', microrregiaoId: 'sc_lages', populacao: '27 mil', pibBi: 1.1, prefeitoNome: 'Giovani Nunes', prefeitoPartido: 'SSL' },
        { id: 'SC-URU', nome: 'Urubici', uf: 'SC', microrregiaoId: 'sc_lages', populacao: '11 mil', pibBi: 0.4, prefeitoNome: 'Mariza Costa', prefeitoPartido: 'PP' },
        { id: 'SC-BJS', nome: 'Bom Jardim da Serra', uf: 'SC', microrregiaoId: 'sc_lages', populacao: '4.8 mil', pibBi: 0.2, prefeitoNome: 'Pedro Rodrigues', prefeitoPartido: 'PSD' },
        { id: 'SC-CPI', nome: 'Correia Pinto', uf: 'SC', microrregiaoId: 'sc_lages', populacao: '13 mil', pibBi: 0.5, prefeitoNome: 'Edilson dos Santos', prefeitoPartido: 'MDB' },
        { id: 'SC-OCO', nome: 'Otacílio Costa', uf: 'SC', microrregiaoId: 'sc_lages', populacao: '19 mil', pibBi: 0.8, prefeitoNome: 'Fabiano Baldessar', prefeitoPartido: 'MDB' },
        { id: 'SC-AGA', nome: 'Anita Garibaldi', uf: 'SC', microrregiaoId: 'sc_lages', populacao: '8.0 mil', pibBi: 0.3, prefeitoNome: 'João Cidinei', prefeitoPartido: 'PL' },
        { id: 'SC-CUR', nome: 'Curitibanos', uf: 'SC', microrregiaoId: 'sc_lages', populacao: '40 mil', pibBi: 1.7, prefeitoNome: 'Kleiton Soprano', prefeitoPartido: 'MDB' },
        { id: 'SC-CBS', nome: 'Campo Belo do Sul', uf: 'SC', microrregiaoId: 'sc_lages', populacao: '7.0 mil', pibBi: 0.25, prefeitoNome: 'Claudiane Varela', prefeitoPartido: 'PP' }
      ]
    }
  ],`;

let content = fs.readFileSync('src/data/brazilLocationsData.ts', 'utf8');

// Replace the SC block
const regex = /  SC: \[\s*\{[\s\S]*?(?=  ES: \[)/g;
content = content.replace(regex, scEnriched + '\n');

// Make sure getMunicipiosPorMicrorregiao is exported at bottom
if (!content.includes('export function getMunicipiosPorMicrorregiao')) {
  content += `\nexport function getMunicipiosPorMicrorregiao(uf: string, microrregiaoId: string): BrazilMuniInfo[] {\n  const microregions = getMicroregionsForState(uf);\n  const micro = microregions.find(m => m.id === microrregiaoId);\n  return micro ? micro.municipios : [];\n}\n`;
}

fs.writeFileSync('src/data/brazilLocationsData.ts', content);
console.log('Updated locations successfully');
