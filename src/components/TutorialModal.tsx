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
  Info
} from 'lucide-react';
import { sound } from '../utils/audio';

interface TutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type TabId = 'overview' | 'gabinete' | 'congresso' | 'economia' | 'social' | 'ministerios' | 'opinion' | 'federacao' | 'stf' | 'pgr';

export const TutorialModal: React.FC<TutorialModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<TabId>('overview');

  if (!isOpen) return null;

  const tabs: { id: TabId; label: string; icon: any }[] = [
    { id: 'overview', label: 'Guia do Presidente', icon: BookOpen },
    { id: 'gabinete', label: 'Gabinete (Planalto)', icon: Briefcase },
    { id: 'congresso', label: 'Congresso & Coalizão', icon: Landmark },
    { id: 'economia', label: 'Economia & OGU', icon: TrendingUp },
    { id: 'social', label: 'Classes & Social', icon: Users },
    { id: 'ministerios', label: 'Ministérios & Desvios', icon: PiggyBank },
    { id: 'opinion', label: 'Opinião & Mídia', icon: FileText },
    { id: 'federacao', label: 'Federação (Regiões)', icon: MapPin },
    { id: 'stf', label: 'STF (Suprema Corte)', icon: Scale },
    { id: 'pgr', label: 'PGR & Investigações', icon: ShieldCheck },
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-4">
            <div className="bg-emerald-950/20 border border-emerald-800/40 rounded-xl p-4 text-xs text-emerald-200 flex gap-3 items-start leading-relaxed">
              <Sparkles className="text-amber-400 shrink-0 mt-0.5 animate-pulse" size={16} />
              <div>
                <strong className="text-emerald-400 block mb-1">Bem-vindo, Excelentíssimo(a) Presidente!</strong>
                Você acaba de assumir o cargo mais alto da República. Seu mandato dura <strong>48 meses</strong>. O seu grande objetivo é governar de forma equilibrada, mantendo o país próspero e terminando o mandato com aprovação suficiente para a reeleição, enquanto desvia dos perigos iminentes de um <strong>Impeachment</strong>, recessão econômica ou intervenção jurídica.
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                <h4 className="text-xs font-bold text-slate-100 uppercase tracking-wider font-cinzel text-amber-400 flex items-center gap-1.5">
                  🛡️ Mecânica Fundamental: Ações do Mês
                </h4>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Todo início de mês, uma rolagem de dados define o seu limite de <strong>Ações Governamentais</strong> disponíveis (influenciadas pela sua articulação e base parlamentar). 
                </p>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Anunciar decretos, intervir na economia, repassar verbas a estados ou realizar audiências consome estas ações. Planeje com precisão!
                </p>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                <h4 className="text-xs font-bold text-slate-100 uppercase tracking-wider font-cinzel text-amber-400 flex items-center gap-1.5">
                  🗳️ Equilíbrio de Poderes
                </h4>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  O jogo simula fielmente o <strong>Presidencialismo de Coalizão</strong>. Nenhum projeto de lei passa na Câmara sem uma base sólida.
                </p>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Você precisará de apoio para reformas constitucionais importantes (mínimo de 308 deputados) e para impedir que um pedido de impeachment prospere (mínimo de 171 deputados).
                </p>
              </div>
            </div>

            <div className="bg-slate-950/40 p-3 rounded-lg border border-slate-800 text-[10px] text-slate-400 flex items-center gap-2">
              <Info size={14} className="text-blue-400 shrink-0" />
              <span>Dica: Use as abas laterais para navegar pelos detalhes do tutorial e entender cada aspecto da máquina pública!</span>
            </div>
          </div>
        );

      case 'gabinete':
        return (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-100 font-cinzel text-amber-400 flex items-center gap-2">
              <Briefcase size={16} /> Gabinete Presidencial: O Centro do Planalto
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Esta é a tela principal do seu governo. No gabinete, você controla a agenda administrativa e legislativa nacional:
            </p>
            <ul className="space-y-2 text-[11px] text-slate-300">
              <li className="flex items-start gap-1.5">
                <ChevronRight size={12} className="text-amber-500 shrink-0 mt-0.5" />
                <span><strong>Agenda de Projetos e Leis:</strong> Propõe novos projetos nas áreas de tributação, assistência social, segurança e infraestrutura. Propôr leis consome 1 Ação Governamental.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <ChevronRight size={12} className="text-amber-500 shrink-0 mt-0.5" />
                <span><strong>Mesa Diretora (Sanções e Vetos):</strong> Quando a Câmara aprova um projeto, cabe a você sancioná-lo (transformar em lei) ou vetá-lo. Vetar pode irritar o Congresso, mas impede leis prejudiciais de entrarem em vigor.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <ChevronRight size={12} className="text-amber-500 shrink-0 mt-0.5" />
                <span><strong>Jornais e Histórico:</strong> Leia as edições mensais da imprensa nacional para entender as consequências diretas de suas decisões e o impacto de suas ações na narrativa popular.</span>
              </li>
            </ul>
          </div>
        );

      case 'congresso':
        return (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-100 font-cinzel text-amber-400 flex items-center gap-2">
              <Landmark size={16} /> Congresso Nacional: A Arena das Coalizões
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              O Congresso abriga 513 deputados divididos em legendas ideológicas e o poderoso <strong>Centrão</strong>. A governabilidade é a chave para o sucesso do seu mandato:
            </p>
            <ul className="space-y-2 text-[11px] text-slate-300">
              <li className="flex items-start gap-1.5">
                <ChevronRight size={12} className="text-amber-500 shrink-0 mt-0.5" />
                <span><strong>Partidos e Bancadas:</strong> Acompanhe a afinidade política de cada sigla. Se a afinidade estiver baixa, eles votarão contra seus projetos e podem apoiar um impeachment.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <ChevronRight size={12} className="text-amber-500 shrink-0 mt-0.5" />
                <span><strong>Caixa Paralelo e Desvios:</strong> Cada partido possui um Caixa Paralelo abastecido por desvios de recursos ministeriais. Partidos ricos compram lealdade (<strong>`🤝`</strong>) de deputados rebeldes de forma autônoma!</span>
              </li>
              <li className="flex items-start gap-1.5">
                <ChevronRight size={12} className="text-amber-500 shrink-0 mt-0.5" />
                <span><strong>Modal de Barganha:</strong> Use sua influência para negociar apoios manuais. Você pode oferecer emendas orçamentárias (consome orçamentos livres) ou entregar pastas de Ministérios inteiros.</span>
              </li>
            </ul>
          </div>
        );

      case 'economia':
        return (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-100 font-cinzel text-amber-400 flex items-center gap-2">
              <TrendingUp size={16} /> Economia & Orçamento: O Termômetro da Nação
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Sua sobrevivência política depende de contas saudáveis e emprego em alta. Controlar as variáveis macroeconômicas exige disciplina fiscal:
            </p>
            <ul className="space-y-2 text-[11px] text-slate-300">
              <li className="flex items-start gap-1.5">
                <ChevronRight size={12} className="text-amber-500 shrink-0 mt-0.5" />
                <span><strong>Indicadores Chave:</strong> Controle o PIB (crescimento), a inflação (IPCA), a cotação do Dólar e a taxa de Desemprego. Economia forte concede bônus maciços de popularidade geral.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <ChevronRight size={12} className="text-amber-500 shrink-0 mt-0.5" />
                <span><strong>Orçamento Geral da União (OGU):</strong> Gerencie o teto de gastos e as verbas federais. Mantenha verba no Caixa Governamental Livre para honrar as promessas de emendas ao Congresso.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <ChevronRight size={12} className="text-amber-500 shrink-0 mt-0.5" />
                <span><strong>Intervenções Econômicas:</strong> Utilize ações especiais para leiloar divisas cambiais (reduzir dólar), emitir títulos públicos para frear inflação ou lançar concessões de infraestrutura.</span>
              </li>
            </ul>
          </div>
        );

      case 'social':
        return (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-100 font-cinzel text-amber-400 flex items-center gap-2">
              <Users size={16} /> Classes Sociais & Demografia: O Voto Popular
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              O Brasil é segmentado em quatro grandes faixas de renda com demandas conflitantes. A desigualdade de renda é medida pelo clássico Índice de Gini:
            </p>
            <ul className="space-y-2 text-[11px] text-slate-300">
              <li className="flex items-start gap-1.5">
                <ChevronRight size={12} className="text-amber-500 shrink-0 mt-0.5" />
                <span><strong>Pirâmide de Classes:</strong> Monitore as quatro faixas (Miseráveis, Pobres, Classe Média, Ricos). O tamanho de cada classe muda conforme a economia melhora ou piora.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <ChevronRight size={12} className="text-amber-500 shrink-0 mt-0.5" />
                <span><strong>Políticas de Assistência:</strong> Expanda programas de transferência de renda como o Bolsa Família para diminuir a pobreza e o IDH, mas atente-se ao custo fiscal no teto de gastos.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <ChevronRight size={12} className="text-amber-500 shrink-0 mt-0.5" />
                <span><strong>Conflito de Demandas:</strong> Políticas que beneficiam os mais necessitados (como aumento de impostos sobre grandes fortunas) agradam as classes baixas, mas geram severa rejeição entre os Ricos e a mídia corporativa.</span>
              </li>
            </ul>
          </div>
        );

      case 'ministerios':
        return (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-100 font-cinzel text-amber-400 flex items-center gap-2">
              <PiggyBank size={16} /> Esplanada dos Ministérios: Gestão e Escândalos
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Gerencie seis ministérios estratégicos da Esplanada (Fazenda, Saúde, Educação, Infraestrutura, Defesa e Justiça). Cada escolha de ministro reflete seu estilo de governo:
            </p>
            <ul className="space-y-2 text-[11px] text-slate-300">
              <li className="flex items-start gap-1.5">
                <ChevronRight size={12} className="text-amber-500 shrink-0 mt-0.5" />
                <span><strong>Perfil Técnico vs. Político:</strong> Ministros técnicos operam com excelente eficiência administrativa e geram bônus ao país. Ministros políticos garantem votos e apoio de suas respectivas bancadas partidárias.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <ChevronRight size={12} className="text-amber-500 shrink-0 mt-0.5" />
                <span><strong>Esquemas de Desvio (Corrupção):</strong> Ministros indicados por partidos fisiológicos ou Centrão atuam secretamente para desviar fatias do orçamento do ministério para abastecer o Caixa Paralelo de suas legendas.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <ChevronRight size={12} className="text-amber-500 shrink-0 mt-0.5" />
                <span><strong>Orçamento Setorial:</strong> Aloque verbas em cada pasta para aumentar o IDH, segurança e crescimento, ou reduza-as em épocas de crise econômica severa.</span>
              </li>
            </ul>
          </div>
        );

      case 'opinion':
        return (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-100 font-cinzel text-amber-400 flex items-center gap-2">
              <FileText size={16} /> Opinião Pública & Narrativas Presidenciais
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              O poder emana do povo. Monitorar seus aliados e conter focos de rejeição é vital para se manter na cadeira presidencial:
            </p>
            <ul className="space-y-2 text-[11px] text-slate-300">
              <li className="flex items-start gap-1.5">
                <ChevronRight size={12} className="text-amber-500 shrink-0 mt-0.5" />
                <span><strong>Aprovação Geográfica e Social:</strong> Veja a satisfação segmentada por estados e faixas de renda. Isso ajuda a calibrar quais locais precisam de verba ou acenos políticos.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <ChevronRight size={12} className="text-amber-500 shrink-0 mt-0.5" />
                <span><strong>Discurso Presidencial:</strong> Utilize Ações Governamentais para convocar pronunciamentos em Rede Nacional de Rádio e TV. Defina o tom da narrativa: atacar o STF, clamar por união ou focar em realizações.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <ChevronRight size={12} className="text-amber-500 shrink-0 mt-0.5" />
                <span><strong>Narrativa de Crise:</strong> Um pronunciamento bem-sucedido pode converter descontentamento em união nacional, mas ataques diretos a instituições democráticas acirram tensões com o STF e oposição.</span>
              </li>
            </ul>
          </div>
        );

      case 'federacao':
        return (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-100 font-cinzel text-amber-400 flex items-center gap-2">
              <MapPin size={16} /> Federação e Regiões: O Pacto com os Governadores
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              O Brasil é dividido em cinco macrorregiões com realidades fiscais e demandas industriais ou agrícolas distintas:
            </p>
            <ul className="space-y-2 text-[11px] text-slate-300">
              <li className="flex items-start gap-1.5">
                <ChevronRight size={12} className="text-amber-500 shrink-0 mt-0.5" />
                <span><strong>Governadores Estaduais:</strong> Cada região é gerida por governadores influentes. O descontentamento regional reflete diretamente na atuação de deputados federais daquele mesmo estado.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <ChevronRight size={12} className="text-amber-500 shrink-0 mt-0.5" />
                <span><strong>Ações de Alinhamento:</strong> Utilize ações presidenciais para injetar verbas estaduais, conceder subsídios agrícolas no Centro-Oeste/Sul ou incentivar polos industriais no Sudeste/Norte.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <ChevronRight size={12} className="text-amber-500 shrink-0 mt-0.5" />
                <span><strong>Simpatia Federativa:</strong> Governadores satisfeitos atuam como cabos eleitorais e influenciam fortemente o Congresso a votar favoravelmente às pautas enviadas pelo Planalto.</span>
              </li>
            </ul>
          </div>
        );

      case 'stf':
        return (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-100 font-cinzel text-amber-400 flex items-center gap-2">
              <Scale size={16} /> Supremo Tribunal Federal: O Guardião da Constituição
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              O STF é composto por 11 ministros vitalícios encarregados de julgar a constitucionalidade das leis e crimes de autoridades de alto escalão:
            </p>
            <ul className="space-y-2 text-[11px] text-slate-300">
              <li className="flex items-start gap-1.5">
                <ChevronRight size={12} className="text-amber-500 shrink-0 mt-0.5" />
                <span><strong>Aposentadoria Compulsória (75 Anos):</strong> No transcorrer do mandato, ministros completarão 75 anos e devem se aposentar. Quando isso acontece, abre-se uma vaga constitucional.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <ChevronRight size={12} className="text-amber-500 shrink-0 mt-0.5" />
                <span><strong>Nomeação Obrigatória:</strong> O Presidente tem o dever constitucional de preencher as vagas abertas indicando juristas notáveis. <strong>Você não pode avançar o mês com vagas em aberto no STF!</strong></span>
              </li>
              <li className="flex items-start gap-1.5">
                <ChevronRight size={12} className="text-amber-500 shrink-0 mt-0.5" />
                <span><strong>Julgamento do Plenário:</strong> Denúncias de corrupção ou tentativas de impeachment passam pelo crivo do STF. Um STF hostil pode anular suas leis ou afastar seus ministros aliados!</span>
              </li>
            </ul>
          </div>
        );

      case 'pgr':
        return (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-100 font-cinzel text-amber-400 flex items-center gap-2">
              <ShieldCheck size={16} /> Procuradoria-Geral da República: Combate aos Desvios
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              A PGR comanda o Ministério Público Federal (MPF), responsável por investigar esquemas de desvios, lavagem de dinheiro e corrupção no governo:
            </p>
            <ul className="space-y-2 text-[11px] text-slate-300">
              <li className="flex items-start gap-1.5">
                <ChevronRight size={12} className="text-amber-500 shrink-0 mt-0.5" />
                <span><strong>Inquéritos Ativos:</strong> Acompanhe o avanço de investigações sobre desvios na Esplanada. Inquéritos que reúnem provas contundentes são transformados em denúncias formais enviadas ao STF.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <ChevronRight size={12} className="text-amber-500 shrink-0 mt-0.5" />
                <span><strong>Mandato Bienal (2 Anos):</strong> O cargo de Procurador-Geral da República possui mandato de 24 meses (2 anos). Ao expirar, <strong>é obrigatório reconduzir o PGR ou indicar um novo nome para aprovação.</strong></span>
              </li>
              <li className="flex items-start gap-1.5">
                <ChevronRight size={12} className="text-amber-500 shrink-0 mt-0.5" />
                <span><strong>Independência Institucional:</strong> Um PGR altamente autônomo e de perfil combativo investigará com afinco os ministérios, mas pode implodir sua coalizão. Um PGR submisso engaveta inquéritos, mas arruína sua reputação ética popular.</span>
              </li>
            </ul>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="px-6 py-4 bg-slate-950/60 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <BookOpen size={18} />
            </div>
            <div>
              <h2 className="text-base font-bold font-cinzel text-slate-100 uppercase tracking-wide">
                Manual de Governança Presidencial
              </h2>
              <p className="text-[10px] text-slate-400 font-mono">Simulador Divergência v1.0 BETA</p>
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
          <div className="w-56 bg-slate-950/40 border-r border-slate-800/80 p-3 overflow-y-auto hidden md:block space-y-1">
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
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-2.5 transition-all ${
                    isActive 
                      ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/10' 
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
          <div className="flex-1 p-6 overflow-y-auto space-y-4">
            
            {/* Mobile Navigation Selector */}
            <div className="md:hidden">
              <label className="text-[10px] font-mono text-slate-500 block mb-1">Selecione o Capítulo:</label>
              <select
                value={activeTab}
                onChange={(e) => {
                  sound.playClick();
                  setActiveTab(e.target.value as TabId);
                }}
                className="w-full bg-slate-950 border border-slate-800 text-slate-300 rounded-lg p-2.5 text-xs font-semibold"
              >
                {tabs.map((tab) => (
                  <option key={tab.id} value={tab.id}>{tab.label}</option>
                ))}
              </select>
            </div>

            {/* Rendered Chapter */}
            <div className="bg-slate-950/40 border border-slate-800/50 p-5 rounded-xl min-h-[300px]">
              {renderTabContent()}
            </div>

          </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-950/60 border-t border-slate-800 flex justify-end">
          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="px-5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all"
          >
            Fechar Manual
          </button>
        </div>

      </div>
    </div>
  );
};
