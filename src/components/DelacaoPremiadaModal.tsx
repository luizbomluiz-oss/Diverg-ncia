import React from 'react';
import { DelacaoPremiadaData } from '../types';
import { sound } from '../utils/audio';
import { 
  ShieldAlert, 
  Scale, 
  AlertTriangle, 
  PhoneCall, 
  Check, 
  FileText, 
  Users, 
  Flame,
  UserX,
  ExternalLink
} from 'lucide-react';

interface DelacaoPremiadaModalProps {
  delacao: DelacaoPremiadaData;
  onFalarComPGR: () => void;
  onIgnorar: () => void;
}

export const DelacaoPremiadaModal: React.FC<DelacaoPremiadaModalProps> = ({
  delacao,
  onFalarComPGR,
  onIgnorar
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-[#0b0e17] border-2 border-rose-600/80 rounded-2xl shadow-[0_0_50px_rgba(225,29,72,0.25)] overflow-hidden flex flex-col my-auto max-h-[92vh]">
        
        {/* Top Header Bar */}
        <div className="bg-gradient-to-r from-rose-950/90 via-red-900/60 to-[#0b0e17] border-b border-rose-700/50 px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-950 border border-rose-500/80 flex items-center justify-center text-rose-300 shadow-inner shrink-0">
              <Scale size={22} className="animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-mono tracking-widest font-black px-2 py-0.5 rounded bg-rose-600/30 text-rose-300 border border-rose-500/60 flex items-center gap-1">
                  <ShieldAlert size={11} />
                  PROCURADORIA-GERAL DA REPÚBLICA
                </span>
                <span className="text-[10px] font-mono text-rose-400 font-semibold uppercase">
                  Homologação Judicial
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold font-serif text-slate-100 tracking-wide mt-0.5">
                Bomba Política: Delação Premiada Homologada
              </h2>
            </div>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-5 overflow-y-auto space-y-4 text-xs sm:text-sm text-slate-200">
          
          {/* Banner de Impacto */}
          <div className="p-3.5 rounded-xl bg-rose-950/30 border border-rose-500/40 flex items-start gap-3 text-rose-200">
            <AlertTriangle className="text-rose-400 shrink-0 mt-0.5" size={18} />
            <div className="space-y-1 text-xs">
              <p className="font-semibold text-rose-200">
                Pacto de silêncio quebrado: investigação ganha contornos de crise institucional.
              </p>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Um investigado coadjuvante da ação penal rompeu o silêncio e entregou gravações, mensagens e planilhas contábeis à PGR em troca de imunidade penal e arquivamento de sua denúncia.
              </p>
            </div>
          </div>

          {/* Cards Grid: O Delator vs Quem Ele Delatou */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            
            {/* Card do Delator */}
            <div className="rounded-xl p-3.5 bg-slate-900/80 border border-amber-500/40 space-y-2.5 shadow-lg">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                  <UserX size={14} className="text-amber-400" />
                  Identidade do Delator
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-950/90 text-emerald-300 border border-emerald-700 font-mono font-bold">
                  Imunidade Obtida
                </span>
              </div>

              <div className="flex items-center gap-3">
                <img 
                  src={delacao.delatorFoto || '/photos/governador_generic.jpg'} 
                  alt={delacao.delatorNome}
                  className="w-12 h-12 rounded-lg object-cover border border-amber-400/50 shadow-md shrink-0"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/photos/governador_generic.jpg';
                  }}
                />
                <div className="min-w-0 flex-1">
                  <h4 className="font-bold text-slate-100 text-sm truncate font-serif">
                    {delacao.delatorNome}
                  </h4>
                  <p className="text-[11px] text-slate-400 truncate">
                    {delacao.delatorCargo}
                  </p>
                  <p className="text-[10px] font-mono font-semibold text-amber-300">
                    Partido: {delacao.delatorPartido}
                  </p>
                </div>
              </div>

              {/* Traço Dedo-duro Tag */}
              <div className="mt-2 pt-2 border-t border-slate-800/80 space-y-1.5">
                <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-rose-950/80 border border-rose-500/60 text-rose-200 text-xs font-bold font-mono">
                  <span>🐀</span>
                  <span>Traço Adquirido: Dedo-duro</span>
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-slate-400">Opinião Geral:</span>
                  <span className="text-rose-400 font-black">-50 Opinião Geral</span>
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-slate-400">Status no Inquérito:</span>
                  <span className="text-emerald-400 font-bold">Excluído da Denúncia</span>
                </div>
              </div>
            </div>

            {/* Card de Quem Ele Delatou */}
            <div className="rounded-xl p-3.5 bg-slate-900/80 border border-rose-500/40 space-y-2.5 shadow-lg flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
                    <Users size={14} className="text-rose-400" />
                    Quem Ele Delatou
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-950/90 text-rose-300 border border-rose-700 font-mono font-bold">
                    Alvos Principais
                  </span>
                </div>

                <div className="mt-2.5 space-y-2">
                  <div className="p-2 rounded bg-rose-950/40 border border-rose-600/30">
                    <span className="text-[10px] uppercase font-mono text-rose-300 font-bold block">
                      Alvo Central / Mandante:
                    </span>
                    <p className="text-xs font-bold text-slate-100 font-serif">
                      {delacao.delatadoPrincipalNome}
                    </p>
                    <p className="text-[11px] text-rose-200/90">
                      {delacao.delatadoPrincipalCargo}
                    </p>
                  </div>

                  <div>
                    <span className="text-[10px] uppercase font-mono text-slate-400 font-semibold block mb-1">
                      Outros Envolvidos & Co-autores:
                    </span>
                    <ul className="space-y-0.5 max-h-20 overflow-y-auto text-[11px] text-slate-300 font-mono">
                      {delacao.delatadosNomes.map((alvo, idx) => (
                        <li key={idx} className="flex items-center gap-1.5 text-slate-300">
                          <span className="text-rose-500">•</span>
                          <span className="truncate">{alvo}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800/80 text-[10px] text-slate-400 font-mono">
                Pasta Afetada: <span className="text-slate-200 font-bold">{delacao.ministerioNome}</span>
              </div>
            </div>

          </div>

          {/* Frase de Contexto Explicativa */}
          <div className="rounded-xl p-4 bg-[#07090e] border border-slate-700/80 space-y-2">
            <div className="flex items-center gap-2 text-amber-400 text-xs font-mono font-bold uppercase tracking-wide">
              <FileText size={14} />
              Termo de Depoimento & Contexto Fático:
            </div>
            <blockquote className="text-xs text-slate-300 leading-relaxed font-sans italic border-l-2 border-amber-500/80 pl-3">
              "{delacao.fraseContexto}"
            </blockquote>
          </div>

          {/* Seção de Deliberação Presidencial */}
          <div className="pt-2 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-mono font-bold uppercase tracking-wider text-slate-300">
              <span>Opções de Conduta Presidencial:</span>
              <span className="text-[11px] text-amber-400/80 font-normal lowercase italic">
                escolha a postura do planalto
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Opção 1: Falar com a PGR */}
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onFalarComPGR();
                }}
                className="group p-3.5 rounded-xl border border-sky-500/50 bg-sky-950/30 hover:bg-sky-900/40 hover:border-sky-400 transition-all text-left flex flex-col justify-between space-y-2 cursor-pointer shadow-md hover:shadow-sky-950/50"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-sky-300 uppercase tracking-wide flex items-center gap-1.5 font-mono">
                      <PhoneCall size={14} className="text-sky-400 group-hover:animate-bounce" />
                      Falar com a PGR
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-sky-900/80 text-sky-200 border border-sky-700">
                      Audiência
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300 mt-1.5 leading-snug">
                    O Presidente agenda uma conversa reservada urgente com o Procurador-Geral da República para discutir o teor dos depoimentos e a extensão das investigações.
                  </p>
                </div>
                <span className="text-[10px] font-mono text-sky-400 font-bold group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                  Abrir diálogo com a PGR &rarr;
                </span>
              </button>

              {/* Opção 2: Ignorar */}
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onIgnorar();
                }}
                className="group p-3.5 rounded-xl border border-slate-700 hover:border-amber-500/80 bg-slate-900/50 hover:bg-slate-800/60 transition-all text-left flex flex-col justify-between space-y-2 cursor-pointer shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-200 uppercase tracking-wide flex items-center gap-1.5 font-mono">
                      <Check size={14} className="text-slate-400 group-hover:text-amber-400" />
                      Ignorar
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                      Rito Comum
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300 mt-1.5 leading-snug">
                    Não interferir institucionalmente. A delação segue o curso regular no Judiciário, o delator assume o estigma de dedo-duro e as provas contra os delatados são mantidas.
                  </p>
                </div>
                <span className="text-[10px] font-mono text-slate-400 font-bold group-hover:text-amber-300 group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                  Deixar processo seguir &rarr;
                </span>
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
