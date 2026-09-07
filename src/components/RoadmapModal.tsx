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
      icon: <Users className="text-amber-400" size={18} />,
      title: "👥 Novas Carreiras Políticas",
      desc: "Inicie o jogo de posições elementares na pirâmide federativa: concorra e jogue como Deputado Federal, Governador de Estado ou Prefeito municipal antes de disputar a Presidência da República."
    },
    {
      icon: <Fingerprint className="text-[#d4af37]" size={18} />,
      title: "🏛️ Entidades de Classe & Lobbies",
      desc: "Simulação dinâmica de pressão setorial. Negocie, ceda ou enfrente grandes grupos de interesse organizados: CNA/Agronegócio, FIESP/Indústria, Centrais Sindicais e Federações do Mercado Financeiro."
    },
    {
      icon: <Zap className="text-amber-400" size={18} />,
      title: "⚡ Eventos Dinâmicos Presidenciais",
      desc: "Incidentes de impacto nacional e global: crises energéticas inesperadas, quebras do mercado externo ou calamidades públicas exigindo respostas executivas e pacotes emergenciais imediatos."
    },
    {
      icon: <BarChart3 className="text-amber-400" size={18} />,
      title: "📊 Rework de Popularidade & Classes Sociais",
      desc: "Estratificação demográfica real de aprovação fatiada por Classes A, B, C, D e E, e divisão por Região Geográfica. Suas medidas tributárias e cambiais agora impactam o poder de compra de forma elástica."
    },
    {
      icon: <UserCheck className="text-amber-400" size={18} />,
      title: "🎭 Sistema de Traits & Matriz de Opinião",
      desc: "Atribuição de traços de personalidade (traits) que geram afinidades, rivalidades ideológicas e bloqueios pessoais dos líderes e deputados com a chapa presidencial e ministros da Esplanada."
    }
  ];

  return (
    <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-[9999] flex items-center justify-center p-4">
      <div 
        className="w-full max-w-2xl bg-[#0c101d] border-2 border-dashed border-[#d4af37]/40 rounded-sm overflow-hidden shadow-2xl flex flex-col max-h-[85vh] animate-fade-in"
        onClick={(e) => e.stopPropagation()}
        id="roadmap-modal-container"
      >
        {/* Header */}
        <div className="bg-[#060911] border-b border-slate-800 p-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded bg-amber-950/40 border border-amber-500/40 text-[#d4af37]">
              <Sparkles size={16} />
            </div>
            <div>
              <span className="text-[10px] text-[#d4af37] font-mono font-bold tracking-wider block uppercase">
                Planejamento Estratégico &bull; República
              </span>
              <h3 className="text-sm font-bold text-slate-100 font-mono uppercase tracking-wider">
                🏛️ PLANO DE EXPANSÃO & PRÓXIMAS FUNCIONALIDADES
              </h3>
            </div>
          </div>
          <button 
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="p-1.5 rounded bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800 transition-colors cursor-pointer"
            id="roadmap-close-btn"
          >
            <X size={15} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 overflow-y-auto space-y-4 font-sans text-slate-300">
          <p className="text-xs text-slate-400 font-mono leading-relaxed">
            Nossa equipe trabalha continuamente para expandir as fronteiras do presidencialismo de coalizão de Divergência. Conheça as novas mecânicas e recursos previstos para o simulador:
          </p>

          <div className="space-y-3">
            {features.map((f, i) => (
              <div 
                key={i} 
                className="bg-[#060911]/90 border border-slate-850 p-3.5 rounded-sm flex gap-3 items-start hover:border-slate-850 transition-all"
                id={`roadmap-item-${i}`}
              >
                <div className="p-1 rounded bg-slate-950 border border-slate-800 mt-0.5 shrink-0">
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
        <div className="bg-[#060911] border-t border-slate-800 p-4 flex items-center justify-between text-[10px] text-slate-400 font-mono">
          <span>Divergência &bull; Gabinete de Estado</span>
          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="px-4 py-2 bg-gradient-to-r from-amber-700 via-amber-600 to-amber-700 hover:from-amber-600 hover:to-amber-500 text-slate-950 font-mono font-bold text-xs uppercase tracking-wider rounded-sm border border-amber-400/40 transition-all cursor-pointer active:scale-95"
            id="roadmap-confirm-btn"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
};
