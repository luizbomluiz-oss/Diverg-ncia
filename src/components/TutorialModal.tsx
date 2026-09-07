import React, { useState } from 'react';
import { 
  X, 
  BookOpen, 
  Briefcase, 
  Landmark, 
  TrendingUp, 
  Users, 
  ShieldCheck, 
  FileText, 
  MapPin, 
  Scale, 
  HelpCircle,
  PiggyBank,
  ChevronRight,
  Sparkles,
  Info,
  DollarSign,
  Heart,
  ShieldAlert,
  SlidersHorizontal,
  Flame,
  CheckCircle2,
  Building2
} from 'lucide-react';
import { sound } from '../utils/audio';

interface TutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type TabId = 
  | 'overview' 
  | 'perfil_politico'
  | 'gabinete' 
  | 'congresso' 
  | 'orcamento'
  | 'economia' 
  | 'social' 
  | 'ministerios' 
  | 'opiniao' 
  | 'federacao' 
  | 'stf' 
  | 'pgr';

export const TutorialModal: React.FC<TutorialModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<TabId>('overview');

  if (!isOpen) return null;

  const tabs: { id: TabId; label: string; icon: any }[] = [
    { id: 'overview', label: '1. Visão Geral & Mandato', icon: BookOpen },
    { id: 'perfil_politico', label: '2. Profissão & Ideologia', icon: SlidersHorizontal },
    { id: 'gabinete', label: '3. Gabinete & Despacho', icon: Briefcase },
    { id: 'congresso', label: '4. Congresso (513)', icon: Landmark },
    { id: 'orcamento', label: '5. Orçamento & LOA', icon: DollarSign },
    { id: 'economia', label: '6. Economia & Indústria', icon: TrendingUp },
    { id: 'social', label: '7. Social & Demografia', icon: Heart },
    { id: 'ministerios', label: '8. Ministérios da Esplanada', icon: PiggyBank },
    { id: 'opiniao', label: '9. Opinião Pública & Redes', icon: Users },
    { id: 'federacao', label: '10. Federação (27 Estados)', icon: MapPin },
    { id: 'stf', label: '11. STF (Suprema Corte)', icon: Scale },
    { id: 'pgr', label: '12. PGR & Combate a Desvios', icon: ShieldCheck },
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-4">
            <div className="bg-emerald-950/30 border border-emerald-800/40 rounded-xl p-4 text-xs text-emerald-200 flex gap-3 items-start leading-relaxed shadow-sm">
              <Sparkles className="text-amber-400 shrink-0 mt-0.5 animate-pulse" size={18} />
              <div>
                <strong className="text-emerald-400 block mb-1 text-sm font-cinzel">Excelentíssimo(a) Senhor(a) Presidente da República!</strong>
                Você foi eleito(a) democraticamente para governar a República Federativa do Brasil durante um mandato constitucional de <strong>48 meses (4 anos)</strong>. Seu grande desafio é manter a governabilidade, aprovar projetos de interesse nacional, garantir crescimento econômico e popularidade, enquanto se protege contra o risco de <strong>Impeachment</strong>, judicializações do STF e investigações da PGR.
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider font-cinzel text-amber-400 flex items-center gap-1.5">
                  🎲 Rolagem de Ações Governamentais
                </h4>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  No início de cada mês, seu tempo e energia administrativa são determinados por dados (dados de 6 e 12 faces). Você recebe entre <strong>4 a 14 Ações</strong> por mês.
                </p>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Ações são consumidas ao propor leis, mediar acordos com líderes partidários, leiloar dólares, conceder incentivos a governadores ou discursar em rede nacional. Use-as estrategicamente!
                </p>
              </div>

              <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider font-cinzel text-amber-400 flex items-center gap-1.5">
                  ⚖️ Os Três Pilares da Sobrevivência
                </h4>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  <strong>1. Base no Congresso:</strong> Mantenha pelo menos 171 deputados leais para barrar pedidos de impeachment e 257 para aprovar projetos ordinários.
                </p>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  <strong>2. Equilíbrio Fiscal:</strong> Romper o teto de gastos ou esvaziar o Caixa Livre provoca inflação e greves.
                </p>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  <strong>3. Opinião Pública:</strong> Aprovação abaixo de 25% acende o sinal vermelho no Congresso para o desembarque da base aliada.
                </p>
              </div>
            </div>

            <div className="bg-amber-950/20 border border-amber-800/40 rounded-xl p-3 text-[11px] text-amber-200/90 flex items-center gap-2">
              <Info size={16} className="text-amber-400 shrink-0" />
              <span><strong>Versão BETA:</strong> Navegue pelas abas ao lado para entender em detalhes cada tela do jogo, as regras constitucionais e as melhores táticas de governo!</span>
            </div>
          </div>
        );

      case 'perfil_politico':
        return (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-100 font-cinzel text-amber-400 flex items-center gap-2">
              <SlidersHorizontal size={16} /> Sistema de Traços: Profissões, Ideologias e Filiações
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              O Presidente não é uma folha em branco. Suas origens profissionais e convicções ideológicas concedem <strong>bônus permanentes (buffs)</strong>, <strong>desvantagens (debuffs)</strong> e <strong>efeitos contínuos todo mês</strong>:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 space-y-2">
                <span className="font-bold text-emerald-400 block text-xs">🎓 15 Profissões Disponíveis</span>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  De <em>Político Profissional</em> a <em>Economista</em>, <em>Médico</em>, <em>Militar</em>, <em>Líder Comunitário</em> ou <em>Magistrado</em>. Cada profissão altera sua facilidade em dialogar com setores específicos:
                </p>
                <ul className="space-y-1 text-[11px] text-slate-400">
                  <li>&bull; <strong>Empresários/Economistas:</strong> Ganham confiança do mercado e redução de inflação, mas sofrem desconfiança sindical.</li>
                  <li>&bull; <strong>Líder Sindical / Assistente Social:</strong> Alta aprovação popular e controle de pobreza, mas atrito com o mercado financeiro.</li>
                  <li>&bull; <strong>Magistrado / Jurista:</strong> Respeito no STF e na PGR com menor chance de anulação de leis, mas custo maior para negociar no Congresso.</li>
                </ul>
              </div>

              <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 space-y-2">
                <span className="font-bold text-indigo-400 block text-xs">🏛️ 10 Orientações & Restrições Partidárias</span>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Sua orientação política define sua bancada natural e <strong>restringe os partidos que aceitam sua filiação</strong>:
                </p>
                <ul className="space-y-1 text-[11px] text-slate-400">
                  <li>&bull; <strong>Estatuto Partidário Restritivo:</strong> Partidos de centro-esquerda e esquerda (como PT, UP) jamais aceitarão candidatos de Extrema-Direita ou Ultraliberais.</li>
                  <li>&bull; <strong>Direita e Conservadorismo:</strong> Partidos como PL ou PRTB rejeitam candidatos socialistas e comunistas.</li>
                  <li>&bull; <strong>Centrão Fisiológico (PSD, MDB, PP):</strong> São pragmáticos e aceitam ampla gama ideológica, porém cobram caro por lealdade parlamentar.</li>
                </ul>
              </div>
            </div>

            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-[11px] text-slate-300">
              💡 <em>Dica do Planalto:</em> Ao criar um novo jogo ou personalizar seu presidente, observe a carta de mecânica no modal: ela detalha exatamente quais partidos abrem as portas para sua orientação política.
            </div>
          </div>
        );

      case 'gabinete':
        return (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-100 font-cinzel text-amber-400 flex items-center gap-2">
              <Briefcase size={16} /> Gabinete Presidencial: O Coração do Palácio do Planalto
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              O Gabinete é o centro de comando executivo. É onde chegam os despachos urgentes, crises da semana e deliberações de projetos de lei:
            </p>
            <div className="space-y-2.5 text-[11px] text-slate-300">
              <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                <strong className="text-amber-400 block mb-0.5">1. Despachos e Decisões do Presidente:</strong>
                Eventos aleatórios de crise (greves, escândalos, tensões internacionais) exigem sua assinatura. Cada opção escolhida altera a economia, popularidade e relação com o Congresso.
              </div>
              <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                <strong className="text-emerald-400 block mb-0.5">2. Mesa Diretora & Sanções e Vetos (Art. 66 CF/88):</strong>
                Quando uma lei é aprovada pelo Congresso, ela chega à sua mesa. Você pode:
                <ul className="list-disc pl-5 mt-1 space-y-0.5 text-slate-400">
                  <li><strong>Sancionar:</strong> A lei entra em vigor imediatamente gerando efeitos econômicos e sociais.</li>
                  <li><strong>Veto Total ou Parcial:</strong> Veta artigos prejudiciais. O Congresso pode tentar derrubar o veto em sessão conjunta se você não mantiver boa base.</li>
                  <li><strong>Judicializar no STF:</strong> Questiona a constitucionalidade perante a Suprema Corte.</li>
                </ul>
              </div>
              <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                <strong className="text-blue-400 block mb-0.5">3. Edições da Imprensa & Jornais Históricos:</strong>
                Consulte as manchetes dos principais veículos do país para medir o termômetro social e entender como a mídia retrata seu governo.
              </div>
            </div>
          </div>
        );

      case 'congresso':
        return (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-100 font-cinzel text-amber-400 flex items-center gap-2">
              <Landmark size={16} /> Congresso Nacional: A Arena das Coalizões (513 Deputados)
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              O Brasil é regido pelo <strong>Presidencialismo de Coalizão</strong>. Sem maioria na Câmara dos Deputados, o governo fica paralisado e vulnerável:
            </p>
            <div className="space-y-2.5 text-[11px] text-slate-300">
              {/* Card 1 - Governança & Congresso */}
              <div className="bg-[#060911]/90 border border-slate-850 p-3 rounded-lg space-y-2">
                <strong className="text-[#d4af37] block text-xs">🏛️ Card 1 - Governança & Hemiciclo por Bancada Estadual:</strong>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  No novo painel constitucional, os <strong>513 Deputados e 81 Senadores</strong> são distribuídos e ordenados visualmente por suas respectivas <strong>bancadas estaduais (conforme o pacto federativo da CF/88)</strong>.
                </p>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  A aprovação de leis, reformas tributárias e emendas à constituição depende diretamente de como você cultiva as alianças com governadores e líderes regionais de cada estado. Além disso, a sua <strong>Chapa Presidencial</strong> concede modificadores contínuos através de <strong>Stat Pills compactas de Buffs e Debuffs</strong> que reduzem custos de emendas ou aumentam a lealdade partidária nativa.
                </p>
              </div>

              <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                <strong className="text-amber-400 block mb-0.5">Quóruns Constitucionais Decisivos:</strong>
                <ul className="space-y-1 text-slate-300 mt-1">
                  <li>&bull; <span className="text-rose-400 font-bold">171 Deputados (1/3):</span> O escudo contra o Impeachment! Se a oposição tiver mais de 342 votos, seu mandato pode ser cassado.</li>
                  <li>&bull; <span className="text-amber-400 font-bold">257 Deputados (Maioria Simples):</span> Necessários para aprovar Leis Ordinárias e orçamentos gerais.</li>
                  <li>&bull; <span className="text-emerald-400 font-bold">308 Deputados (3/5):</span> Maioria qualificada para aprovar Emendas Constitucionais (PECs).</li>
                </ul>
              </div>
            </div>
          </div>
        );

      case 'orcamento':
        return (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-100 font-cinzel text-amber-400 flex items-center gap-2">
              <DollarSign size={16} /> Orçamento Anual (PLOA / LOA): O Equilíbrio das Contas
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Todo ano, o governo submete o <strong>Plano Orçamentário Anual (LOA)</strong> ao Congresso. Esta lei define os limites de gastos e a sobrevivência financeira do país:
            </p>
            <div className="space-y-2.5 text-[11px] text-slate-300">
              {/* Card 3 - Gestão da LOA e PAC */}
              <div className="bg-[#060911]/90 border border-slate-850 p-3 rounded-lg space-y-2">
                <strong className="text-[#d4af37] block text-xs">💼 Card 3 - Gestão da LOA e PAC:</strong>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  A <strong>LOA (Lei Orçamentária Anual)</strong> impõe uma trava orçamentária rígida aos gastos do governo federal. Você deve destinar verbas de forma equilibrada para não romper a Lei de Responsabilidade Fiscal.
                </p>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Para os investimentos de infraestrutura do <strong>PAC (Programa de Aceleração do Crescimento)</strong>, utilize a ferramenta de <strong>'Expansão Automática'</strong>. Ela distribui os recursos do tesouro de maneira ultraveloz e otimizada diretamente para as microrregiões de maior potencial produtivo do país, maximizando o retorno de PIB por real investido sem burocracia.
                </p>
              </div>

              <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                <strong className="text-emerald-400 block mb-0.5">Ações que você pode realizar:</strong>
                <ul className="list-disc pl-5 mt-1 space-y-1 text-slate-400">
                  <li><strong>Definir Alíquotas de Impostos:</strong> Aumentar impostos gera receita pública, mas penaliza o consumo e irrita classes de maior renda.</li>
                  <li><strong>Fixar o Montante de Emendas Parlamentares:</strong> Emendas saciam a fome do Congresso e reduzem o custo de barganha, mas diminuem o investimento social direto.</li>
                  <li><strong>Ajustar o Salário Mínimo Nacional:</strong> Aumentos reais combatem a pobreza e impulsionam o comércio, porém pressionam os gastos previdenciários e a inflação.</li>
                </ul>
              </div>
            </div>
          </div>
        );

      case 'economia':
        return (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-100 font-cinzel text-amber-400 flex items-center gap-2">
              <TrendingUp size={16} /> Economia & Indústria: O Termômetro da Nação
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              A aprovação popular caminha de mãos dadas com a economia. Se o poder de compra da população cair, a crise política é inevitável:
            </p>
            <div className="space-y-2.5 text-[11px] text-slate-300">
              {/* Card 2 - Cadeia Produtiva */}
              <div className="bg-[#060911]/90 border border-slate-850 p-3 rounded-lg space-y-1.5">
                <strong className="text-[#d4af37] block text-xs">🏭 Card 2 - Cadeia Produtiva & Microrregiões:</strong>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  O território nacional é estruturado em Microrregiões produtivas. Cada município individual representa exatamente <strong>1 slot de expansão</strong> dentro de sua respectiva Microrregião.
                </p>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Atenção ao planejamento urbano-industrial: cada Microrregião possui restrições de concorrência e <strong>aceita apenas 1 fábrica do mesmo tipo</strong> operacional. Diversifique a cadeia produtiva regional para evitar sobreposição desnecessária e gargalos de logística!
                </p>
              </div>

              {/* Card 4 - Responsabilidade Fiscal */}
              <div className="bg-[#060911]/90 border border-slate-850 p-3 rounded-lg space-y-1.5">
                <strong className="text-[#d4af37] block text-xs">💸 Card 4 - Responsabilidade Fiscal & Balança Comercial:</strong>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  A saúde fiscal dos entes federativos é monitorada de perto. O endividamento excessivo de um estado ou município gera uma <strong>dívida local que reduz diretamente sua eficiência de arrecadação de impostos</strong> tributários, prejudicando o desenvolvimento local mas mantendo a operacionalidade (sem zerar o caixa).
                </p>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Na balança comercial, o <strong>déficit de insumos essenciais</strong> (Fertilizantes, semicondutores de TI e refino de combustíveis) obriga a indústria nacional a importar esses materiais básicos. Isso consome agressivamente as reservas de dólares do país, valoriza a moeda estrangeira e pressiona brutalmente o índice de preços ao consumidor (inflação do IPCA).
                </p>
              </div>

              <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                <strong className="text-amber-400 block mb-0.5">Indicadores Macroeconômicos Monitorados:</strong>
                <ul className="space-y-0.5 text-slate-300 mt-1">
                  <li>&bull; <strong>PIB & Crescimento Anual:</strong> Mede a riqueza produzida. Crescimento alto reduz o desemprego.</li>
                  <li>&bull; <strong>IPCA (Inflação):</strong> O maior inimigo dos presidentes! Inflação corrói a aprovação popular dos mais vulneráveis.</li>
                  <li>&bull; <strong>Dólar (Câmbio):</strong> Dólar alto encarece combustíveis e alimentos, mas beneficia exportadores de commodities.</li>
                  <li>&bull; <strong>Caixa Livre da União:</strong> Recursos em caixa para investimentos e emergências fiscais.</li>
                </ul>
              </div>
            </div>
          </div>
        );

      case 'social':
        return (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-100 font-cinzel text-amber-400 flex items-center gap-2">
              <Heart size={16} /> Social & Demografia: O Voto Popular e as Classes de Renda
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              O Brasil é composto por quatro faixas de renda com interesses frequentemente antagônicos:
            </p>
            <div className="space-y-2 text-[11px] text-slate-300">
              <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                <strong className="text-amber-400 block mb-0.5">Pirâmide de Classes:</strong>
                <ul className="space-y-1 text-slate-300 mt-1">
                  <li>&bull; <strong>Miseráveis & Pobres:</strong> Demandam ampliação de programas sociais (Bolsa Família, saúde pública gratuita, subsídios).</li>
                  <li>&bull; <strong>Classe Média:</strong> Preocupa-se com segurança pública, custo de vida, combustíveis e impostos sobre o consumo.</li>
                  <li>&bull; <strong>Ricos / Faria Lima:</strong> Exigem austeridade fiscal, segurança jurídica e desregulamentação do mercado.</li>
                </ul>
              </div>
              <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                <strong className="text-emerald-400 block mb-0.5">O que você pode fazer nesta aba:</strong>
                Calibrar a cobertura e o benefício médio de programas de transferência de renda, combater a desigualdade (Índice de Gini) e elevar o Índice de Desenvolvimento Humano (IDH).
              </div>
            </div>
          </div>
        );

      case 'ministerios':
        return (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-100 font-cinzel text-amber-400 flex items-center gap-2">
              <PiggyBank size={16} /> Esplanada dos Ministérios: Gestão e Escândalos
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Você comanda as pastas estratégicas do governo federal (Fazenda, Saúde, Educação, Justiça, Defesa, etc.).
            </p>
            <div className="space-y-2 text-[11px] text-slate-300">
              <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                <strong className="text-amber-400 block mb-0.5">Escolha dos Ministros: Perfil Técnico vs. Político:</strong>
                <ul className="space-y-1 text-slate-300 mt-1">
                  <li>&bull; <strong>Ministro Técnico:</strong> Alta competência e integridade. Opera sem corrupção e acelera melhorias na área, mas não atrai votos do Congresso.</li>
                  <li>&bull; <strong>Ministro Político:</strong> Indicado por um partido aliado para garantir votos da bancada. <em>Atenção:</em> ministros fisiológicos podem operar desvios orçamentários secretos para o Caixa Paralelo da legenda!</li>
                </ul>
              </div>
              <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                <strong className="text-emerald-400 block mb-0.5">Ações que você pode realizar:</strong>
                Nomear novos ministros, demitir ministros envolvidos em corrupção, alocar verbas orçamentárias setoriais e executar projetos ministeriais de impacto rápido.
              </div>
            </div>
          </div>
        );

      case 'opiniao':
        return (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-100 font-cinzel text-amber-400 flex items-center gap-2">
              <Users size={16} /> Opinião Pública & Redes: Pesquisas e Narrativas
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              O poder emana do povo e da percepção pública. Monitorar o humor popular evita surpresas eleitorais:
            </p>
            <div className="space-y-2 text-[11px] text-slate-300">
              <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                <strong className="text-amber-400 block mb-0.5">O que você encontra e pode fazer nesta aba:</strong>
                <ul className="list-disc pl-5 mt-1 space-y-1 text-slate-400">
                  <li><strong>Pesquisa Geral de Aprovação / Desaprovação:</strong> Mede o percentual da população que avalia seu governo como Ótimo/Bom, Regular ou Ruim/Péssimo.</li>
                  <li><strong>Aprovação por Segmento Social:</strong> Veja a receptividade entre trabalhadores, empresários, evangélicos, servidores públicos e militares.</li>
                  <li><strong>Pronunciamento em Rede Nacional:</strong> Convoque rádio e TV para discursar à nação! Você escolhe o tom (pacificação, ataque ao parlamento, apelo patriótico ou anúncio de vitórias sociais).</li>
                </ul>
              </div>
            </div>
          </div>
        );

      case 'federacao':
        return (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-100 font-cinzel text-amber-400 flex items-center gap-2">
              <MapPin size={16} /> Federação e 27 Estados: O Pacto com os Governadores
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              O Brasil é uma República Federativa. Governadores exercem liderança política decisiva sobre as bancadas de deputados dos seus respectivos estados:
            </p>
            <div className="space-y-2 text-[11px] text-slate-300">
              <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                <strong className="text-amber-400 block mb-0.5">O que você pode fazer nesta aba:</strong>
                <ul className="list-disc pl-5 mt-1 space-y-1 text-slate-400">
                  <li><strong>Acompanhar a Aprovação por Região:</strong> Norte, Nordeste, Centro-Oeste, Sudeste e Sul possuem demandas econômicas radicalmente diferentes.</li>
                  <li><strong>Articulação Federativa e Regional:</strong> Manter diálogo institucional com governadores de estado para fortalecer o alinhamento político e a estabilidade federativa.</li>
                  <li><strong>Influência Eleitoral:</strong> Governadores satisfeitos atuam como cabos eleitorais para a sua reeleição e convencem deputados a votar a favor de suas medidas no Congresso.</li>
                </ul>
              </div>
            </div>
          </div>
        );

      case 'stf':
        return (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-100 font-cinzel text-amber-400 flex items-center gap-2">
              <Scale size={16} /> Supremo Tribunal Federal: O Guardião da Carta Magna
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Composto por 11 ministros com cargos vitalícios, o STF julga a constitucionalidade das leis e autoriza investigações contra o Chefe do Executivo:
            </p>
            <div className="space-y-2 text-[11px] text-slate-300">
              <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                <strong className="text-amber-400 block mb-0.5">Regras Constitucionais Críticas:</strong>
                <ul className="space-y-1 text-slate-300 mt-1">
                  <li>&bull; <strong>Aposentadoria Compulsória aos 75 Anos:</strong> Quando ministros atingem 75 anos, a vaga se abre.</li>
                  <li>&bull; <span className="text-rose-400 font-bold">Bloqueio de Avanço de Mês:</span> A Constituição de 1988 não permite que o país fique com cargos supremos vagos. Você é obrigado a indicar um jurista para a sabatina do Senado!</li>
                  <li>&bull; <strong>Harmonização Institucional:</strong> Gastar ações para dialogar com ministros da corte reduz a probabilidade de anulações de decretos presidenciais.</li>
                </ul>
              </div>
            </div>
          </div>
        );

      case 'pgr':
        return (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-100 font-cinzel text-amber-400 flex items-center gap-2">
              <ShieldCheck size={16} /> Procuradoria-Geral da República: Combate à Corrupção
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              O Procurador-Geral da República (PGR) lidera o Ministério Público Federal (MPF). É quem fiscaliza a legalidade dos atos do governo:
            </p>
            <div className="space-y-2 text-[11px] text-slate-300">
              <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                <strong className="text-amber-400 block mb-0.5">Dinâmica de Jogo do PGR:</strong>
                <ul className="space-y-1 text-slate-300 mt-1">
                  <li>&bull; <strong>Inquéritos em Andamento:</strong> O MPF abre investigações sobre desvios na Esplanada e nos caixas partidários. Se um inquérito atingir 100% de provas, torna-se uma denúncia formal ao STF.</li>
                  <li>&bull; <strong>Mandato Bienal (2 Anos):</strong> A cada 24 meses o mandato do PGR expira. O Presidente deve reconduzir o PGR em exercício ou indicar um novo nome da lista da carreira.</li>
                  <li>&bull; <strong>Perfil do PGR:</strong> Um PGR combativo limpa a corrupção, mas pode desmantelar sua coalizão partidária. Um PGR alinhado estanca inquéritos, mas derruba sua popularidade perante a sociedade civil.</li>
                </ul>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[88vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="px-5 sm:px-6 py-3.5 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <BookOpen size={18} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-bold font-cinzel text-slate-100 uppercase tracking-wide">
                  Manual de Governança Presidencial
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold">
                  v1.2.0-BETA
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-mono">Guia Completo de Todas as Abas e Mecânicas de Poder</p>
            </div>
          </div>
          <button 
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="text-slate-400 hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex flex-1 overflow-hidden">
          
          {/* Sidebar Navigation */}
          <div className="w-64 bg-slate-950/60 border-r border-slate-800/80 p-2.5 overflow-y-auto hidden md:block space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block px-3 py-1 font-mono">
              Capítulos do Manual:
            </span>
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    sound.playClick();
                    setActiveTab(tab.id);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-2.5 transition-all cursor-pointer ${
                    isActive 
                      ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/10 font-bold' 
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`}
                >
                  <Icon size={14} className="shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Main Panel Content */}
          <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4">
            
            {/* Mobile Navigation Selector */}
            <div className="md:hidden">
              <label className="text-[10px] font-mono text-slate-400 block mb-1 font-bold">Selecione a Aba ou Capítulo:</label>
              <select
                value={activeTab}
                onChange={(e) => {
                  sound.playClick();
                  setActiveTab(e.target.value as TabId);
                }}
                className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-lg p-2.5 text-xs font-semibold"
              >
                {tabs.map((tab) => (
                  <option key={tab.id} value={tab.id}>{tab.label}</option>
                ))}
              </select>
            </div>

            {/* Rendered Chapter */}
            <div className="bg-slate-950/50 border border-slate-800/60 p-4 sm:p-5 rounded-xl min-h-[340px]">
              {renderTabContent()}
            </div>

          </div>

        </div>

        {/* Footer */}
        <div className="px-5 sm:px-6 py-3 bg-slate-950/80 border-t border-slate-800 flex items-center justify-between">
          <span className="text-[10px] text-slate-500 font-mono hidden sm:inline">
            Divergência &bull; Simulador Político Brasileiro em Desenvolvimento
          </span>
          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="px-5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all cursor-pointer"
          >
            Concluir Leitura
          </button>
        </div>

      </div>
    </div>
  );
};
