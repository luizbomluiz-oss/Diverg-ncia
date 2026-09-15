import React from 'react';
import { X, Sparkles, UserCheck, Users, Zap, BarChart3, Fingerprint } from 'lucide-react';
import { sound } from '../utils/audio';

interface RoadmapModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RoadmapModal: React.FC<RoadmapModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const features = [
    {
      icon: <Users className="text-amber-500/80 shrink-0" size={14} />,
      title: "Novas Carreiras Políticas",
      desc: "Inicie o jogo de posições elementares na pirâmide federativa: concorra e jogue como Deputado Federal, Governador de Estado ou Prefeito municipal antes de disputar a Presidência da República."
    },
    {
      icon: <Fingerprint className="text-amber-500/80 shrink-0" size={14} />,
      title: "Entidades de Classe & Lobbies",
      desc: "Simulação dinâmica de pressão setorial. Negocie, ceda ou enfrente grandes grupos de interesse organizados: CNA/Agronegócio, FIESP/Indústria, Centrais Sindicais e Federações do Mercado Financeiro."
    },
    {
      icon: <Zap className="text-amber-500/80 shrink-0" size={14} />,
      title: "Eventos Dinâmicos Presidenciais",
      desc: "Incidentes de impacto nacional e global: crises energéticas inesperadas, quebras do mercado externo ou calamidades públicas exigindo respostas executivas e pacotes emergenciais imediatos."
    },
    {
      icon: <BarChart3 className="text-amber-500/80 shrink-0" size={14} />,
      title: "Rework de Popularidade & Classes Sociais",
      desc: "Estratificação demográfica real de aprovação fatiada por Classes A, B, C, D e E, e divisão por Região Geográfica. Suas medidas tributárias e cambiais agora impactam o poder de compra de forma elástica."
    },
    {
      icon: <UserCheck className="text-amber-500/80 shrink-0" size={14} />,
      title: "Sistema de Traits & Matriz de Opinião",
      desc: "Atribuição de traços de personalidade (traits) que geram afinidades, rivalidades ideológicas e bloqueios pessoais dos líderes e deputados com a chapa presidencial e ministros da Esplanada."
    }
  ];

  return (
    <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-[9999] flex items-center justify-center p-4">
      <div 
        className="w-full max-w-2xl bg-[#0b0e17] border border-slate-800/90 rounded-sm overflow-hidden shadow-xl flex flex-col max-h-[85vh] animate-fade-in"
        onClick={(e) => e.stopPropagation()}
        id="roadmap-modal-container"
      >
        {/* Cabeçalho */}
        <div className="px-4 py-2.5 bg-slate-900/60 border-b border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles size={14} className="text-amber-500/80 shrink-0" />
            <div>
              <span className="text-[9px] text-slate-400 font-mono tracking-widest uppercase block">
                Planejamento Estratégico &bull; República
              </span>
              <h3 className="text-xs font-bold text-slate-100 font-mono uppercase tracking-wider">
                Plano de Expansão &amp; Próximas Funcionalidades
              </h3>
            </div>
          </div>
          <button 
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="p-1 rounded bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-slate-250 border border-slate-800 transition-colors cursor-pointer active:scale-95"
            id="roadmap-close-btn"
          >
            <X size={14} />
          </button>
        </div>

        {/* Corpo do Card */}
        <div className="p-4 space-y-3 overflow-y-auto text-slate-300">
          <p className="text-[11px] text-slate-400 font-mono leading-relaxed">
            Nossa equipe trabalha continuamente para expandir as fronteiras do presidencialismo de coalizão de Divergência. Conheça as novas mecânicas e recursos previstos para o simulador:
          </p>

          <div className="border-t border-slate-800/50 my-2" />

          <div className="space-y-3">
            {features.map((f, i) => (
              <div 
                key={i} 
                className="bg-[#060911]/90 border border-slate-800/80 p-3 rounded-sm flex gap-3 items-start hover:border-slate-700/80 transition-all"
                id={`roadmap-item-${i}`}
              >
                <div className="p-1 rounded bg-slate-950 border border-slate-800 shrink-0 text-slate-400 mt-0.5">
                  {f.icon}
                </div>
                <div className="space-y-1">
                  <span className="text-xs font-bold text-slate-200 font-mono tracking-wide block">{f.title}</span>
                  <p className="text-[11px] text-slate-400 font-mono leading-relaxed">
                    {f.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 bg-slate-900/60 border-t border-slate-800/85 flex items-center justify-between text-[9px] text-slate-400 font-mono uppercase tracking-widest">
          <span>Divergência &bull; Gabinete de Estado</span>
          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="px-3 py-1.5 bg-[#070a12] border border-slate-700 hover:border-slate-600 text-slate-200 font-mono font-bold text-xs uppercase tracking-wider rounded-sm transition-all cursor-pointer active:scale-95"
            id="roadmap-confirm-btn"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
};
