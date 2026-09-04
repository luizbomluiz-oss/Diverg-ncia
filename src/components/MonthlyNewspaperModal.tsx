import React from 'react';
import { GameState } from '../types';
import { getMonthYearLabel, curateAndDeduplicateNews } from '../utils/simulation';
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
  Sparkles
} from 'lucide-react';

interface MonthlyNewspaperModalProps {
  state: GameState;
  onClose: () => void;
}

export const MonthlyNewspaperModal: React.FC<MonthlyNewspaperModalProps> = ({
  state,
  onClose
}) => {
  const rawNoticias = state.noticiasRecentes || [];
  const noticias = curateAndDeduplicateNews(rawNoticias);
  const principal = noticias[0] || {
    manchete: `Edição Especial: Gestão do Presidente ${state.presidente.sobrenome} no comando do País.`,
    jornal: 'Diário Oficial da República',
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
            <span>Brasília-DF, {getMonthYearLabel(state.mes)}</span>
            <span>&bull;</span>
            <span>Ano do Mandato: {Math.floor((state.mes - 1) / 12) + 1}</span>
            <span>&bull;</span>
            <span>Edição Oficial</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black font-cinzel tracking-tighter uppercase border-y-2 border-slate-900 py-3 my-2 text-slate-950">
            O Diário da República
          </h1>

          <div className="flex flex-wrap items-center justify-between text-xs font-mono text-slate-700 px-2">
            <span>Diretor Responsável: Palácio do Planalto</span>
            <span className="font-bold text-emerald-800 bg-emerald-100 px-3 py-0.5 rounded border border-emerald-300">
              PIB: {state.economia.pibGrowth}% | Inflação (IPCA): {state.economia.inflation}% | Aprovação: {state.popularidade.geral}%
            </span>
            <span>Circulação Nacional</span>
          </div>
        </div>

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
            O cenário político e econômico de Brasília atinge um momento decisivo. As decisões tomadas pelo Executivo repercutem imediatamente nos mercados, no Congresso Nacional e nas ruas. Acompanhe abaixo o resumo completo dos fatos apurados pelos principais veículos de imprensa do país.
          </p>
        </div>

        {/* Secondary Grid of News (4 to 10 stories) */}
        <div className="space-y-3">
          <h3 className="text-xs font-mono uppercase font-bold tracking-wider text-slate-500 border-b border-slate-300 pb-1">
            Demais Notícias e Repercussões do Mês ({secundarias.length + 1} matérias)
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
                        {item.jornal || 'Imprensa Nacional'}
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
        <div className="pt-4 border-t-2 border-slate-900 flex items-center justify-between">
          <div className="text-xs text-slate-600 font-mono">
            💡 Dica: Monitore a inflação e a governabilidade para evitar crises institucionais.
          </div>

          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-300 font-bold text-xs sm:text-sm font-mono shadow-lg transition-all cursor-pointer active:scale-95"
          >
            Prosseguir para o Gabinete &rarr;
          </button>
        </div>

      </div>
    </div>
  );
};
