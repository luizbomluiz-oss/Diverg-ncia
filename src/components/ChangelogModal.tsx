import React from 'react';
import { X, Sparkles, Landmark, Building2, Cpu, Coins, TrendingUp, Palette } from 'lucide-react';
import { sound } from '../utils/audio';

interface ChangelogModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ChangelogModal: React.FC<ChangelogModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const updates = [
    {
      icon: <Landmark className="text-amber-500/80 shrink-0" size={14} />,
      title: "Plenário em Hemiciclo Constitucional",
      desc: "Renderização semi-oval realista com posicionamento dinâmico dos 513 Deputados Federais e 81 Senadores da República. Organização geo-política precisa agrupando os parlamentares em bancadas por estados federativos, respeitando a CF/88, com feedbacks visuais de voto nominal em tempo real."
    },
    {
      icon: <Building2 className="text-amber-500/80 shrink-0" size={14} />,
      title: "Sistema de Microrregiões & Slots de Expansão",
      desc: "Hierarquia geopolítica avançada onde cada município individual representa exatamente 1 slot de expansão dentro de sua microrregião correspondente. Introdução da trava de concorrência e unicidade industrial: cada microrregião aceita apenas uma planta de cada tipo operacional."
    },
    {
      icon: <Cpu className="text-amber-500/80 shrink-0" size={14} />,
      title: "Automação de Obras (Smart PAC)",
      desc: "Desenvolvimento do algoritmo inteligente para expansão em lote. O botão de construção automática otimiza os recursos do Tesouro Nacional e distribui licitações de obras diretamente para os municípios de maior aptidão e produtividade."
    },
    {
      icon: <Coins className="text-amber-500/80 shrink-0" size={14} />,
      title: "Saúde Fiscal Federativa Tridimensional",
      desc: "Independência total de caixas fiscais divididas entre municípios, estados e a União. Cálculo avançado de PIB territorial local e arrecadação de tributos ajustada dinamicamente com curva de decaimento assintótico em função do endividamento."
    },
    {
      icon: <TrendingUp className="text-amber-500/80 shrink-0" size={14} />,
      title: "Mercado Dinâmico & Matriz Insumo-Produto",
      desc: "Cálculo real de consumo de insumos inter-industriais, materiais básicos aplicados em obras de infraestrutura e consumo populacional calibrado de forma elástica por Classes Sociais (A, B, C, D e E), incluindo o déficit estrutural inicial em semicondutores, fertilizantes e combustíveis refinados."
    },
    {
      icon: <Palette className="text-amber-500/80 shrink-0" size={14} />,
      title: "Redesign Executivo & Visual System",
      desc: "Nova identidade visual baseada no azul-presidencial (#060911) com tipografia de alta legibilidade. Introdução de pílulas compactas de telemetria de situação econômica (Stat Pills) exibindo Buffs e Debuffs ativos, e reformulação completa da central de situação de crise (Situation Room)."
    }
  ];

  return (
    <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-[9999] flex items-center justify-center p-4">
      <div 
        className="w-full max-w-2xl bg-[#0b0e17] border border-slate-800/90 rounded-sm overflow-hidden shadow-xl flex flex-col max-h-[85vh] animate-fade-in"
        onClick={(e) => e.stopPropagation()}
        id="changelog-modal-container"
      >
        {/* Cabeçalho */}
        <div className="px-4 py-2.5 bg-slate-900/60 border-b border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles size={14} className="text-amber-500/80 shrink-0" />
            <div>
              <span className="text-[9px] text-slate-400 font-mono tracking-widest uppercase block">
                Changelog Técnico &bull; Palácio do Planalto
              </span>
              <h3 className="text-xs font-bold text-slate-100 font-mono uppercase tracking-wider">
                Notas de Atualização v1.2.0-BETA
              </h3>
            </div>
          </div>
          <button 
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="p-1 rounded bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-slate-250 border border-slate-800 transition-colors cursor-pointer active:scale-95"
            id="changelog-close-btn"
          >
            <X size={14} />
          </button>
        </div>

        {/* Corpo do Card */}
        <div className="p-4 space-y-3 overflow-y-auto max-h-[60vh] text-slate-300">
          <div className="border-l border-amber-500/40 pl-3 py-1 bg-amber-500/5 rounded-r">
            <span className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-widest block">
              Divergência v1.2.0-BETA &bull; Gabinete de Estado & Mercado Dinâmico
            </span>
            <p className="text-[11px] text-slate-400 font-mono mt-1 leading-relaxed">
              Consolidação de mecânicas avançadas de macroeconomia, simulação em tempo real da Câmara de Deputados e do Senado Federal, e reestruturação da infraestrutura física do Pacto Federativo.
            </p>
          </div>

          <div className="border-t border-slate-800/50 my-2" />

          <div className="space-y-3">
            {updates.map((upd, idx) => (
              <div 
                key={idx} 
                className="bg-[#060911]/90 border border-slate-800/80 p-3 rounded-sm hover:border-slate-700/80 transition-all space-y-1"
                id={`changelog-item-${idx}`}
              >
                <div className="flex items-center gap-2 text-xs font-bold text-slate-200 font-mono uppercase tracking-wide">
                  {upd.icon}
                  <span>{upd.title}</span>
                </div>
                <p className="text-[11px] text-slate-400 font-mono leading-relaxed pl-5">
                  {upd.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 bg-slate-900/60 border-t border-slate-800/85 flex items-center justify-between text-[9px] text-slate-400 font-mono uppercase tracking-widest">
          <span>Presidência da República</span>
          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="px-3 py-1.5 bg-[#070a12] border border-slate-700 hover:border-slate-600 text-slate-200 font-mono font-bold text-xs uppercase tracking-wider rounded-sm transition-all cursor-pointer active:scale-95"
            id="changelog-confirm-btn"
          >
            Confirmar Leitura
          </button>
        </div>
      </div>
    </div>
  );
};
