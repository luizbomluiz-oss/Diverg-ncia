import React from 'react';
import { GameState } from '../types';
import { getMonthYearLabel, curateAndDeduplicateNews, generateGovernorNews, generateMayorNews } from '../utils/simulation';
import { sound } from '../utils/audio';
import { 
  X, 
  Newspaper, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  CheckCircle2, 
  Landmark, 
  Calendar,
  Sparkles,
  Building2,
  Building,
  Hammer,
  Award,
  Vote,
  Users
} from 'lucide-react';

interface MonthlyNewspaperModalProps {
  state: GameState;
  onClose: () => void;
}

export const MonthlyNewspaperModal: React.FC<MonthlyNewspaperModalProps> = ({
  state,
  onClose
}) => {
  const isPrefeito = state.cargoJogavel === 'PREFEITO' || (!state.cargoJogavel && !!state.jogadorPrefeito);
  const isGovernador = state.cargoJogavel === 'GOVERNADOR' || (!state.cargoJogavel && !isPrefeito && !!state.jogadorGovernador);

  // Municipal Data
  const muniNome = state.jogadorPrefeito?.municipioNome || state.municipioNome || 'Seu Município';
  const muniUf = state.jogadorPrefeito?.uf || 'SP';
  const macroNome = state.jogadorPrefeito?.macrorregiaoNome || state.macrorregiaoNome || 'Sudeste';
  const prefNome = state.jogadorPrefeito?.nome || 'Prefeito';
  const prefPartido = state.jogadorPrefeito?.partido || 'CENTRO';
  const aprovacaoPrefeito = state.jogadorPrefeito?.aprovacaoLocal ?? 60;
  const pontosPoder = state.pontosPoder ?? state.jogadorPrefeito?.pontosPoder ?? 75;
  const reputacaoRegional = state.jogadorPrefeito?.reputacaoRegional ?? 50;
  const liderRegionalEleito = state.jogadorPrefeito?.eleitoLiderRegional ?? false;

  // Governor Data
  const estadoNome = state.jogadorGovernador?.estado || 'Estado';
  const estadoUf = state.jogadorGovernador?.uf || state.localidadeId || 'SP';
  const govNome = state.jogadorGovernador?.nome || 'Governador';
  const govPartido = state.jogadorGovernador?.partido || 'ESTADO';
  const aprovacaoGov = state.jogadorGovernador?.aprovacaoLocal ?? 65;
  const caixaEstadualMi = state.jogadorGovernador?.caixaEstadualMi ?? 450;
  const relacaoPres = state.jogadorGovernador?.relacaoPresidente ?? 50;
  const emCrise = state.jogadorGovernador?.emCrisePolitica ?? false;
  const motivoCrise = state.jogadorGovernador?.motivoCrise || 'Atrito federativo com a Assembleia Legislativa e os municípios';
  const mesesCrise = state.jogadorGovernador?.mesesRestantesCrise ?? 0;
  const obrasEstaduais = state.jogadorGovernador?.obrasFederaisAtivas || [];

  // President Data
  const presSobrenome = state.presidente?.sobrenome || state.presidente?.nome || 'Presidente';
  const pibGrowth = state.economia?.pibGrowth ?? 2.1;
  const inflation = state.economia?.inflation ?? 4.2;
  const popularidadeGeral = state.popularidade?.geral ?? 50;

  // Masthead configuration per role
  let mastheadSub = `Brasília-DF, ${getMonthYearLabel(state.mes)} • Ano do Mandato: ${Math.floor((state.mes - 1) / 12) + 1} • Edição Oficial`;
  let mastheadTitle = 'O Diário da República';
  let mastheadDirector = 'Diretor Responsável: Palácio do Planalto';
  let mastheadCirculation = 'Circulação Nacional';
  let statsRibbon = `PIB: ${pibGrowth}% | Inflação (IPCA): ${inflation}% | Aprovação: ${popularidadeGeral}%`;
  let defaultLeadHeadline = `Edição Especial: Gestão do Presidente ${presSobrenome} no comando do País.`;
  let defaultLeadJournal = 'Diário Oficial da União';
  let leadParagraph = 'O cenário político e econômico de Brasília atinge um momento decisivo. As decisões tomadas pelo Executivo repercutem imediatamente nos mercados, no Congresso Nacional e nas ruas. Acompanhe abaixo o resumo completo dos fatos apurados pelos principais veículos de imprensa do país.';
  let footerTip = '💡 Dica: Monitore a inflação e a governabilidade para evitar crises institucionais.';
  let proceedBtnLabel = 'Prosseguir para o Gabinete →';
  let badgeScope = 'Esfera Federal';

  // Specific event banner data
  let eventBanner: { title: string; subtitle: string; tag: string; type: 'warning' | 'success' | 'info' } | null = null;

  if (isPrefeito) {
    badgeScope = `Âmbito Municipal • ${muniNome} (${muniUf})`;
    mastheadSub = `${muniNome} (${muniUf}), ${getMonthYearLabel(state.mes)} • Ano da Gestão Municipal: ${Math.floor((state.mes - 1) / 12) + 1} • Imprensa Local & Regional`;
    mastheadTitle = `Gazeta Municipal de ${muniNome}`;
    mastheadDirector = 'Diretor Responsável: Gabinete do Prefeito • Paço Municipal';
    mastheadCirculation = `Circulação Municipal • ${muniNome} & Macrorregião ${macroNome}`;
    statsRibbon = `Poder Local: ${pontosPoder} PP | Aprovação Municipal: ${aprovacaoPrefeito}% | Reputação Regional: ${reputacaoRegional}%`;
    defaultLeadHeadline = `Balanço do Mês: Prefeito ${prefNome} (${prefPartido}) articula novas frentes de zeladoria e saúde em ${muniNome}.`;
    defaultLeadJournal = `Gazeta Municipal de ${muniNome}`;
    leadParagraph = `A rotina administrativa de ${muniNome} e as ações de zeladoria, saúde, educação e infraestrutura urbana pautam a opinião pública. Acompanhe a repercussão das medidas do Paço Municipal e da articulação na Macrorregião ${macroNome}.`;
    footerTip = '💡 Dica: Atenda às demandas dos bairros e articule consórcios na Macrorregião para ampliar seus Pontos de Poder (PP).';
    proceedBtnLabel = 'Prosseguir para o Paço Municipal →';

    if (liderRegionalEleito) {
      eventBanner = {
        title: `Liderança Consolidada: Prefeito ${prefNome} comanda o Consórcio da Macrorregião ${macroNome}`,
        subtitle: `Com forte articulação e ${pontosPoder} Pontos de Poder, o município de ${muniNome} é o polo de decisões regionais.`,
        tag: 'Destaque Macrorregional',
        type: 'success'
      };
    } else if (state.disputaMacrorregiao) {
      eventBanner = {
        title: `Disputa Política em Alta: Eleição da Liderança da Macrorregião ${macroNome}`,
        subtitle: `Prefeitos vizinhos debatem a formação de consórcio intermunicipal. Rodada atual: ${state.disputaMacrorregiao.rodada}.`,
        tag: 'Consórcio Regional',
        type: 'info'
      };
    }
  } else if (isGovernador) {
    badgeScope = `Âmbito Estadual • ${estadoNome} (${estadoUf})`;
    mastheadSub = `${estadoNome} (${estadoUf}), ${getMonthYearLabel(state.mes)} • Ano da Gestão Estadual: ${Math.floor((state.mes - 1) / 12) + 1} • Edição Oficial Estadual`;
    mastheadTitle = `Diário Oficial do Estado de ${estadoNome}`;
    mastheadDirector = `Diretor Responsável: Palácio do Governo de ${estadoNome}`;
    mastheadCirculation = `Circulação Estadual • Todo o território de ${estadoNome}`;
    statsRibbon = `Caixa Estadual: R$ ${caixaEstadualMi} Mi | Aprovação Estadual: ${aprovacaoGov}% | Relação Planalto: ${relacaoPres}%`;
    defaultLeadHeadline = `Executivo Estadual: Governador ${govNome} (${govPartido}) conduz pauta orçamentária e investimentos em ${estadoNome}.`;
    defaultLeadJournal = `Diário Oficial do Estado de ${estadoNome}`;
    leadParagraph = `A política fiscal, os investimentos regionais e o diálogo federativo no Estado de ${estadoNome} movimentam os bastidores do Palácio do Governo. As decisões do Executivo Estadual impactam diretamente os municípios e a população. Acompanhe a cobertura da imprensa estadual.`;
    footerTip = '💡 Dica: Mantenha o Caixa Estadual no azul e invista em obras e diálogo com os prefeitos para evitar crises políticas.';
    proceedBtnLabel = 'Prosseguir para o Palácio do Governo →';

    if (emCrise) {
      eventBanner = {
        title: `ALERTA DE CRISE POLÍTICA: Termômetro do Palácio do Governo em nível crítico!`,
        subtitle: `${motivoCrise}. Restam aproximadamente ${mesesCrise} mes(es) para estabilizar o apoio político antes de sanções severas.`,
        tag: 'Crise de Governabilidade',
        type: 'warning'
      };
    } else if (obrasEstaduais.some(o => !o.concluida)) {
      const obra = obrasEstaduais.find(o => !o.concluida)!;
      eventBanner = {
        title: `Obras Estruturantes: Avança o projeto "${obra.nome}" em ${estadoNome}`,
        subtitle: `Investimento previsto de R$ ${obra.valorMi} Mi com impacto positivo no desenvolvimento estadual e geração de empregos.`,
        tag: 'Infraestrutura Estadual',
        type: 'info'
      };
    }
  }

  // Compile role-specific headlines if state is missing role news
  let compiledNews = state.noticiasRecentes || [];
  if (isPrefeito) {
    const roleNews = generateMayorNews(state);
    compiledNews = [...roleNews, ...compiledNews];
  } else if (isGovernador) {
    const roleNews = generateGovernorNews(state);
    compiledNews = [...roleNews, ...compiledNews];
  }

  const noticias = curateAndDeduplicateNews(compiledNews);
  const principal = noticias[0] || {
    manchete: defaultLeadHeadline,
    jornal: defaultLeadJournal,
    tipo: 'neutra' as const
  };

  const secundarias = noticias.slice(1, 9);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-[#fcfbf7] text-slate-900 rounded-2xl border-4 border-slate-900 p-6 sm:p-8 max-w-4xl w-full shadow-2xl space-y-6 my-auto font-serif relative overflow-hidden">
        
        {/* Newspaper Header Masthead */}
        <div className="border-b-4 border-slate-900 pb-4 text-center space-y-2 relative">
          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="absolute right-0 top-0 p-2 rounded-full bg-slate-900 text-amber-300 hover:bg-slate-800 transition-colors shadow-lg cursor-pointer"
            title="Fechar Jornal"
          >
            <X size={20} />
          </button>

          <div className="flex items-center justify-center gap-2 text-xs font-mono uppercase tracking-widest text-slate-600">
            <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-800 font-bold">{badgeScope}</span>
            <span>•</span>
            <span>{mastheadSub}</span>
          </div>

          <h1 className="text-2xl sm:text-4xl md:text-5xl font-black font-cinzel tracking-tighter uppercase border-y-2 border-slate-900 py-3 my-2 text-slate-950">
            {mastheadTitle}
          </h1>

          <div className="flex flex-wrap items-center justify-between text-xs font-mono text-slate-700 px-2 gap-2">
            <span>{mastheadDirector}</span>
            <span className="font-bold text-emerald-800 bg-emerald-100 px-3 py-0.5 rounded border border-emerald-300">
              {statsRibbon}
            </span>
            <span>{mastheadCirculation}</span>
          </div>
        </div>

        {/* Dynamic Role Event Banner (if active) */}
        {eventBanner && (
          <div className={`p-4 rounded-xl border-2 flex items-start gap-3 shadow-sm ${
            eventBanner.type === 'warning'
              ? 'bg-amber-100/90 border-amber-600 text-amber-950'
              : eventBanner.type === 'success'
              ? 'bg-emerald-100/90 border-emerald-600 text-emerald-950'
              : 'bg-sky-100/90 border-sky-600 text-sky-950'
          }`}>
            <div className="p-2 rounded-lg bg-white/80 shrink-0 mt-0.5">
              {eventBanner.type === 'warning' && <AlertTriangle className="text-amber-700 w-5 h-5" />}
              {eventBanner.type === 'success' && <Award className="text-emerald-700 w-5 h-5" />}
              {eventBanner.type === 'info' && <Building2 className="text-sky-700 w-5 h-5" />}
            </div>
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider">
                <span className={`px-2 py-0.5 rounded ${
                  eventBanner.type === 'warning' ? 'bg-amber-600 text-white' : eventBanner.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-sky-600 text-white'
                }`}>
                  {eventBanner.tag}
                </span>
                <span>Boletim Extraordinário do Executivo</span>
              </div>
              <h4 className="font-bold font-serif text-sm sm:text-base leading-snug">{eventBanner.title}</h4>
              <p className="text-xs font-sans opacity-90 leading-relaxed">{eventBanner.subtitle}</p>
            </div>
          </div>
        )}

        {/* Main Headline Lead Story */}
        <div className="bg-amber-50/70 border-2 border-slate-900 p-5 rounded-xl shadow-inner space-y-3">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded bg-slate-900 text-amber-300 font-mono text-xs font-bold uppercase tracking-wider">
              {principal.jornal || 'Manchete Principal'}
            </span>
            <span className="text-xs font-mono text-slate-500">Atualizado para este turno</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black font-serif text-slate-950 leading-tight">
            {principal.manchete}
          </h2>

          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-sans">
            {leadParagraph}
          </p>
        </div>

        {/* Secondary Grid of News (4 to 10 stories) */}
        <div className="space-y-3">
          <h3 className="text-xs font-mono uppercase font-bold tracking-wider text-slate-500 border-b border-slate-300 pb-1">
            Demais Notícias e Repercussões do Mês ({secundarias.length + 1} matérias apuradas)
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {secundarias.map((item, index) => {
              const isBoa = item.tipo === 'boa';
              const isRuim = item.tipo === 'ruim';
              return (
                <div 
                  key={index} 
                  className={`p-4 rounded-xl border flex flex-col justify-between gap-2 font-sans transition-all shadow-sm ${
                    isBoa 
                      ? 'bg-emerald-50/50 border-emerald-300/80 hover:border-emerald-400' 
                      : isRuim
                      ? 'bg-rose-50/50 border-rose-300/80 hover:border-rose-400'
                      : 'bg-white border-slate-300 hover:border-slate-400'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="font-bold text-slate-800 uppercase tracking-tight">
                        {item.jornal || 'Imprensa'}
                      </span>
                      <span className={`px-2 py-0.5 rounded font-semibold text-[10px] ${
                        isBoa 
                          ? 'bg-emerald-200 text-emerald-900' 
                          : isRuim 
                          ? 'bg-rose-200 text-rose-900' 
                          : 'bg-slate-200 text-slate-800'
                      }`}>
                        {isBoa ? 'Positiva' : isRuim ? 'Alerta / Crise' : 'Informativa'}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-slate-900 leading-snug font-serif">
                      {item.manchete}
                    </h4>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer Action */}
        <div className="pt-4 border-t-2 border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-slate-600 font-mono">
            {footerTip}
          </div>

          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-300 font-bold text-xs sm:text-sm font-mono shadow-lg transition-all cursor-pointer active:scale-95 whitespace-nowrap"
          >
            {proceedBtnLabel}
          </button>
        </div>

      </div>
    </div>
  );
};


