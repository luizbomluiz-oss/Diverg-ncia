# RELATÓRIO TÉCNICO E ANALÍTICO DO PROJETO DIVERGÊNCIA

**Subtítulo:** Mapeamento Completo da Arquitetura, Subsistemas Institucionais, Motores de Simulação e Modelo de Dados  
**Data:** Dezembro de 2026 | **Stack:** React 19, TypeScript 5.8, Vite 6, Express, Tailwind CSS v4  

> **Objetivo Deste Documento:** Fornecer uma radiografia técnica e funcional completa, profunda e estritamente ancorada no código-fonte do projeto *Divergência* (Planalto Simulator), detalhando todos os seus componentes, motores matemáticos, fluxos de execução, contratos de dados e rotinas de persistência, sem criação de código novo ou divisão por agentes.

---

## 1. Visão Geral, Escopo e Propósito do Sistema

O projeto 'Divergência' (também referenciado no repositório como Planalto Simulator) é um simulador de estratégia institucional, macroeconômica, política e federativa focado na complexa realidade institucional do Brasil. Diferente de jogos políticos tradicionais baseados em árvores binárias simples, o Divergência opera como um motor de simulação por turnos mensais com alta fidelidade às regras constitucionais brasileiras, dinâmica partidária real, macroeconomia quantitativa, processo legislativo bicameral com comissões temáticas, tensões do federalismo fiscal e atuação autônoma dos Poderes Judiciário (STF) e Ministério Público (PGR).

O jogo permite que o usuário assuma a chefia de qualquer um dos três níveis de poder executivo da federação brasileira: Presidente da República, Governador de Estado (qualquer uma das 27 Unidades Federativas) ou Prefeito Municipal (grandes capitais e polos regionais).

Stack Tecnológica Real em Execução no Repositório:

• Camada de Apresentação: React 19 com TypeScript 5.8 e Vite 6 como bundler de desenvolvimento e produção.

• Estilização e Design System: Tailwind CSS v4, com esquema de cores dark slate institucional sob medida, cards modulares e ausência de componentes genéricos.

• Visualização Avançada: Três bibliotecas gráficas dedicadas — Canvas 2D nativo para montagem procedural de retratos e brasões (`PoliticianPortraitCanvas.tsx`), Three.js para renderização do globo geopolítico interativo em 3D (`InteractiveGlobe3D.tsx`) e mapas vetoriais SVG interativos do território brasileiro com visualização de popularidade e indicadores por estado (`MapaBrasilInterativo.tsx`).

• Backend & Persistência Local: Express / Node.js rodando em `server.ts` na porta 3000, fornecendo 16 endpoints REST dedicados para persistência em disco rígido dos arquivos de configuração do jogo, biblioteca de fotos reais em `/public/photos/`, e gravação de customizações em arquivos JSON e fontes TypeScript.

• Camada de Persistência no Navegador: `localStorage` gerido pelo utilitário `src/utils/storage.ts`, implementando o protocolo estrito de sanitização `sanitizeGameState` para evitar sobreposição de dados legados e compatibilizar partidas salvas com alterações no código-fonte.

---

## 2. Topologia Arquitetural e Estrutura de Diretórios

A base de código está estritamente estruturada em conformidade com as diretrizes do `AGENTS.md`, segregando rigorosamente contratos de interface, bases estáticas de dados, motores puros de simulação, componentes de interface e serviços de persistência:

1. Diretório `src/types/` e `src/types.ts`: Define o contrato formal imutável do sistema (mais de 2.500 linhas de tipagem estrita). Contém o estado global do jogo (`GameState`), perfis de entidades (`PoliticianEntity`, `Deputy`, `Governor`, `Prefeito`, `Minister`, `STFJustice`, `PGRProfile`), contratos econômicos (`EconomicIndicators`, `AnnualBudgetPlan`), contratos legislativos (`LawProject`, `ComissaoPermanente`), e contratos de traços com coordenadas de bússola política 2D.

2. Diretório `src/data/`: Reúne 39 arquivos de bases de dados estáticas e arquivos JSON customizados. Inclui cadastros nominais de deputados, senadores, governadores, prefeitos, ministros, juristas, acervo de 80+ traços, catálogo de indústrias, comissões permanentes, 100+ eventos scriptados e cenários de largada (2023, 2026, etc.).

3. Diretório `src/utils/`: Abriga 45 motores de cálculo e simulação. O coração da execução reside em `simulation.ts` (3.584 linhas) e `simulationEngine.ts`, auxiliado por motores especializados como `economySimulation.ts`, `annualBudgetLogic.ts`, `legislative.ts`, `stfLogic.ts`, `pgrLogic.ts`, `federativeFiscalLogic.ts`, `macrorregiaoLogic.ts`, `traitEvaluator.ts` e `storage.ts`.

4. Diretório `src/components/`: Reúne 88 componentes modulares em React. A interface divide-se em abas principais (Gabinete, Congresso, STF, PGR, Economia, Federação, Geopolítica, Opinião Pública, Campanha), modais de negociação e barganha, telas completas de gestão estadual e municipal, além do Hub Unificado de Debug (`UnifiedDebugHubModal.tsx`).

5. Arquivo `server.ts`: Servidor Express com 16 rotas REST que operam como ponte entre o frontend React e o sistema de arquivos local (`/api/save-entity`, `/api/save-trait`, `/api/save-law`, `/api/save-event`, `/api/upload-photo`, etc.).

6. Diretório `public/photos/`: Acervo de fotografias oficiais locais de ministros, magistrados do STF, procuradores-gerais e governadores, blindadas contra links externos quebrados.

---

## 3. O Modelo de Dados Central (GameState)

O coração do simulador é a interface `GameState` em `src/types.ts`. Ela encapsula a totalidade da realidade simulada em um dado momento da partida:

• Dimensão Temporal: `turn` (número ordinal do mês), `month` (1 a 12), `year` (ex: 2023 a 2030), `gameStarted` e `gameSpeed`.

• Cargo e Nível Federativo: `cargoJogavel` ('PRESIDENTE' | 'GOVERNADOR' | 'PREFEITO'), `nivelFederativo` ('federal' | 'estadual' | 'municipal'), `estadoJogadorId` (UF do governador) e `municipioJogadorId` (cidade do prefeito).

• Protagonista e Gabinete: `player` (`Character`, com atributos de DNA, oratória, gestão, carisma, lealdade, audácia, corrupção e lista de traços), `ministers` (vetor de 21 ministros de estado), `ministerSlots`, `vicePresidente` e perfil da coalizão partidária.

• Poder Legislativo Bicameral: `congress` (`CongressState`), com 513 deputados federais mapeados (`deputies`), 81 senadores (`senators`), controle de cadeiras por partido, alinhamento da base governista, oposição e centrão, 8 comissões permanentes ativas e fila de projetos de lei em tramitação (`tramitacaoProjetos`).

• Poder Judiciário & Controle da Lei: `stfJustices` (11 ministros do STF com temperamentos, alinhamentos e votos), `pgr` (`PGRProfile`), `stfNominationProcess` e `pgrNominationProcess` (processos ativos de escolha e sabatina), além de `inqueritosMPF` e dados de delação premiada.

• Macroeconomia e Complexo Industrial: `economy` (`EconomicIndicators`: PIB, IPCA, Selic, Desemprego, Câmbio USD/BRL, Dívida Bruta/PIB, Reservas Cambiais, Balança Comercial), `annualBudget` (`AnnualBudgetPlan`), `industrialSectors` (30 setores produtivos), matriz de consumo das classes sociais (A/B, C, D/E) e `funilConstrucao` (obras industriais e de infraestrutura em andamento).

• Opinião Pública e Forças Políticas: `popularity` (popularidade nacional), `regionalPopularity` (apreciação nas 5 regiões do país), `groupPopularity` (aprovação junto ao Mercado, Evangélicos, Agro, Sindicatos, Militares, etc.), `notoriedadeGolpe` e `impeachmentProcess`.

• Pacto Federativo: `governors` (27 governadores com suas respectivas finanças estaduais, aprovação local e alinhamento político), `prefeitos` (prefeitos dos principais municípios) e `obrasFederais` vinculadas ao Programa de Aceleração do Crescimento (PAC).

• Modo Debug e Customizações: Flag `debugMode`, `customBaseParameters` (taxas de juros, teto orçamentário), `customFormulas` e integridade de entidades modificadas em tempo de execução.

---

## 4. A Tríplice Jogabilidade Federativa (Presidência, Governo Estadual, Prefeitura)

Uma das inovações mais singulares do Divergência é a coexistência de três modos de jogo distintos sob a mesma arquitetura de dados:

1. Nível Presidencial (`PRESIDENTE`):

O jogador governa no Palácio do Planalto. O foco reside na coordenação do Gabinete de 21 Ministérios, na montagem da base de sustentação parlamentar no Congresso Nacional para evitar o risco de impeachment, na política monetária e fiscal (COPOM, Selic, metas de inflação, teto de gastos), na nomeação de magistrados para o STF e da chefia do Ministério Público Federal (PGR), na gestão do PAC em nível nacional e na política externa e comércio internacional.

2. Nível Estadual (`GOVERNADOR`):

O jogador assume o Palácio do Governo de uma das 27 UFs. As telas ativas adaptam-se para `GovernadorPalacioTab`, `GovernadorFazendaTab`, `GovernadorSecretariasTab` e `GovernadorPrefeitosTab`. O foco passa a ser a arrecadação de tributos estaduais (ICMS, IPVA), a gestão da dívida consolidada com o Tesouro Nacional, o recebimento das cotas do FPE (Fundo de Participação dos Estados), a segurança pública estadual (Polícia Militar e Civil), e a articulação política com a Assembleia Legislativa estadual e os prefeitos dos municípios do estado.

3. Nível Municipal (`PREFEITO`):

O jogador administra a Prefeitura de uma capital ou metrópole. O sistema ativa os componentes `PrefeituraTab`, `PrefeituraFinancasTab`, `PrefeituraSecretariasTab` e `CamaraMunicipalTab`. As decisões concentram-se na prestação direta de serviços de atenção básica (UBSs, creches, escolas municipais, zeladoria urbana, transporte público municipal), na cobrança de IPTU e ISS, na dependência dos repasses do FPM (Fundo de Participação dos Municípios) e nas barganhas com os vereadores na Câmara Municipal.

---

## 5. O Ciclo Mensal de Simulação (Game Loop)

Ao acionar o avanço de mês no botão do cabeçalho, a função `advanceMonthSimulation` (localizada em `src/utils/simulation.ts`) executa uma cadeia estrita e determinística de 12 etapas sequenciais:

Etapa 1 - Sanitização e Validação do Estado: Normaliza identificadores, assegura que todas as 27 UFs possuam governadores válidos e confere integridade aos vetores de ministros e juízes.

Etapa 2 - Processamento de Decisões Mensais: Executa as ordens executivas emitidas pelo jogador no mês anterior, debitando custos orçamentários, consumindo capital político e aplicando modificadores temporários.

Etapa 3 - Simulação Macroeconômica (`economySimulation.ts`): Calcula a dinâmica da inflação (IPCA), o ajuste da taxa Selic pelo Banco Central, a variação do PIB industrial e de serviços, a arrecadação tributária federal, a flutuação do câmbio e a sustentabilidade da dívida pública.

Etapa 4 - Execução Orçamentária Anual (`annualBudgetLogic.ts`): Processa o fluxo de caixa fiscal do governo, confrontando despesas obrigatórias (previdência, juros da dívida, pessoal) com despesas discricionárias (investimentos e PAC).

Etapa 5 - Mobilidade Social e Dinâmica de Classes: Modela o fluxo de cidadãos entre a Classe D/E (baixa renda), Classe C (classe média trabalhadora) e Classe A/B (alta renda) com base no desemprego, poder de compra do salário mínimo e inflação de alimentos.

Etapa 6 - Maturação Industrial e Obras (`industrySlotLogic.ts`): Faz avançar as obras do funil de construção. Quando uma fábrica ou usina atinge 100% de maturação, ela entra em operação, adicionando capacidade instalada e empregos formais na respectiva região.

Etapa 7 - Dinâmica Legislativa e Comissões (`legislative.ts`): Faz tramitar os projetos de lei pelas comissões temáticas competentes. Leis aprovadas na última comissão seguem para votação em plenário; leis chanceladas pelo Congresso sobem para sanção ou veto presidencial.

Etapa 8 - Ações do Judiciário e MPF (`stfLogic.ts`, `pgrLogic.ts`): O PGR avalia investigações ativas contra membros do governo; inquéritos podem avançar para medidas cautelares, pedidos de prisão, delações premiadas ou denúncia formal por corrupção perante o STF.

Etapa 9 - Relações Federativas e Repasses Constitucionais: Calcula as cotas de distribuição do FPE e FPM, apura a inadimplência fiscal de estados e reage a eventuais queixas de governadores de oposição.

Etapa 10 - Pesquisas de Opinião e Popularidade (`opinionEvaluator.ts`): Atualiza a popularidade do governante nos 5 estratos regionais e perante os grupos de pressão (Mercado, Evangélicos, Agro, Sindicatos, Militares).

Etapa 11 - Disparo de Eventos Executivos (`eventEngine.ts`): Testa triggers de crise (desastres climáticos, greves gerais, escândalos de corrupção, choques geopolíticos internacionais) e seleciona até 2 eventos prioritários para deliberação do jogador.

Etapa 12 - Verificação de Condições de Game Over e Calendário: Avalia se o processo de impeachment atingiu 342 votos na Câmara e 54 no Senado, se a dívida pública ultrapassou o limiar de colapso fiscal ou se houve cassação jurídica. Caso contrário, avança o contador de meses e anos.

---

## 6. Análise Aprofundada dos Grandes Subsistemas

### 6.1. O PODER LEGISLATIVO E O PROCESSO ORÇAMENTÁRIO/LEGAL

O Congresso Nacional é simulado com 513 Deputados Federais e 81 Senadores organizados por partidos políticos e bancadas de interesse (Bancada Ruralista, Bancada Evangélica, Bancada da Bala, Bancada Sindical e Centrão). O sistema implementa 8 Comissões Permanentes formais (`CCJ`, `CFT`, `CDE`, `CSSF`, `CE`, `CSPCCO`, `CREDN`, `CAPADR`), cada uma com presidente, relator e matérias específicas. A aprovação de projetos exige a conquista de relatores e votos por comissão antes da ida ao Plenário. O governo pode liberar emendas parlamentares ou nomear aliados para ministérios e estatais através do modal de barganha (`BargainModal.tsx`). O jogador possui o poder de sanção ou veto (total ou parcial); no entanto, vetos presidenciais podem ser derrubados em sessão conjunta do Congresso Nacional (`VetoDeliberationModal.tsx`).


### 6.2. O COMPLEXO ECONÔMICO, INDUSTRIAL E ORÇAMENTÁRIO

O motor de economia modela o tripé macroeconômico brasileiro. O país possui 30 setores industriais mapeados (agroindústria, refino de petróleo, siderurgia, automotiva, semicondutores, química, etc.). Cada fábrica possui níveis de modernização tecnológica de 1 a 5 e demanda insumos de outros elos da cadeia produtiva. O Orçamento Anual é regido por regras de responsabilidade fiscal (inspiradas no Teto de Gastos e no Arcabouço Fiscal), com receitas primárias, transferências obrigatórias e margem discricionária para o Programa de Aceleração do Crescimento (PAC).


### 6.3. O PODER JUDICIÁRIO (STF) E O MINISTÉRIO PÚBLICO (PGR)

O Supremo Tribunal Federal é composto por 11 ministros com doutrinas jurídicas realistas (Garantista, Punitivista, Legalista, Textualista ou Pragmático). Vacâncias de ministros abrem o processo de indicação presidencial, onde o jogador consulta o banco de notáveis juristas (`juristasDatabase.ts`), indica um nome e o submete à Sabatina da Comissão de Constituição e Justiça do Senado, seguida por votação secreta no Plenário. O Procurador-Geral da República (PGR) lidera o Ministério Público Federal. O presidente pode escolher o primeiro colocado da Lista Tríplice da ANPR ou indicar um nome de fora da lista, o que afeta seu prestígio institucional. O PGR investiga membros do governo e pode autorizar operações, busca e apreensão e acordos de delação premiada (`DelacaoPremiadaModal.tsx`). O jogador tem a opção de tentar interferir ou blindar aliados (`InterferenciaPGRModal.tsx`), sob severo risco de incorrer em crime de responsabilidade e obstrução da justiça.


### 6.4. O SISTEMA DE PERSONAGENS, TRAÇOS E A BÚSSOLA POLÍTICA 2D

Todas as entidades políticas possuem pontuações de competência (0 a 100) em Oratória, Gestão Política, Gestão Técnica, Carisma, Lealdade Partidária, Audácia e Propensão à Corrupção. O sistema conta com mais de 80 traços psicológicos e biográficos (`traitsData.ts`, `biographicTraits.ts`). De maneira única e inovadora, cada traço carrega dois parâmetros invisíveis calibrados na Bússola Política 2D:

• Eixo Vertical (`pontosAutoritarioLiberal`): Valores positivos representam tendências autoritárias/estatistas; valores negativos representam compromissos democráticos, garantistas e libertários.

• Eixo Horizontal (`pontosEsquerdaDireita`): Valores positivos representam esquerda social e econômica; valores negativos representam direita e livre-mercado.

Em estrito respeito à ciência política, traços da esquerda democrática, sindical, progressista e garantista estão calibrados no quadrante liberal/democrático (valores negativos no eixo autoritário), separando a defesa de direitos sociais da pulsão autocrática.


### 6.5. O SISTEMA DE DEBUG UNIFICADO E A PERSISTÊNCIA DUAL

O jogo incorpora um Hub Unificado de Debug (`UnifiedDebugHubModal.tsx`) diretamente acessível por um botão no cabeçalho (🐞). O hub permite editar em tempo de execução: entidades e personagens (`DebugEntityEditorModal`), valores da bússola política nos traços (`DebugTraitEditorModal`), projetos de lei e comissões com tooltips explicativos (`DebugLawEditorModal`), lançamento forçado de eventos de crise (`DebugEventLauncherModal`), e biblioteca de fotos e símbolos (`DebugPhotoLibraryModal`).

A persistência opera de forma dual: as alterações refletem imediatamente no estado em memória e no `localStorage` do navegador, e são simultaneamente enviadas via requisição REST para os endpoints em `server.ts`, que gravam as alterações permanentemente nos arquivos JSON (`customEntities.json`, `customTraits.json`, `customLaws.json`, etc.) e na pasta de fotos (`public/photos/`).

---

## 7. Protocolos de Engenharia e Prevenção de Regressões (AGENTS.md)

Todas as futuras intervenções ou manutenções na base de código devem obedecer obrigatoriamente às quatro diretrizes institucionais do arquivo `AGENTS.md`:

1. Integridade de Ativos Locais: Fotos de figuras públicas reais (STF, PGR, Governadores, Presidentes) devem estar armazenadas localmente no disco em `public/photos/` em formato JPG/PNG válido. O dicionário `EXPLICIT_PORTRAITS` em `src/utils/politicianApi.ts` e `governorApi.ts` deve apontar exclusivamente para essas rotas locais. É terminantemente proibido o uso de URLs de bancos genéricos externos.

2. Sanitização de Estado e Compatibilidade de Partidas: Toda alteração estrutural no `GameState` deve ser acompanhada de uma atualização na rotina `sanitizeGameState` do arquivo `src/utils/storage.ts`. Nenhum save legado do jogador pode corromper ou quebrar o carregamento de novos recursos.

3. Verificação Dupla Obrigatória: Toda modificação no código deve passar simultaneamente pela aprovação de compilação de produção (`compile_applet`) e checagem de tipos e linter (`lint_applet` / `tsc --noEmit`). Não são permitidos erros residuais de tipagem.

4. Separação Estrita de Responsabilidades: Contratos em `src/types/`, bases estáticas em `src/data/`, motores lógicos puros em `src/utils/`, e interfaces visuais em `src/components/`.

---

## 8. Diagnóstico Técnico, Pontos de Atenção e Oportunidades

A partir da auditoria estrita do repositório, identificam-se as seguintes características técnicas que demandam atenção na gestão do projeto:

• Complexidade do Módulo Central: O arquivo `src/utils/simulation.ts` acumulou 3.584 linhas e concentra múltiplas etapas do ciclo mensal. Embora funcional e estável, sua modularização gradual em submotores desacoplados (como já iniciado com `economySimulation.ts` e `legislative.ts`) facilitará a testabilidade unitária.

• Duplicidade de Catálogo Industrial: O catálogo de indústrias existe tanto em `src/data/industryCatalog.ts` quanto em `src/industryCatalog.ts`. Recomenda-se unificar as importações em uma única referência canônica.

• Estado Puro vs. Efeitos Colaterais: A persistência assíncrona com `server.ts` através de chamadas `fetch` dentro de modais de debug deve manter sempre o fallback síncrono com o `localStorage` para que a experiência offline no cliente continue 100% funcional caso o servidor Express seja reiniciado.

---

