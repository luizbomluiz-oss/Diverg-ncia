import React from 'react';
import { GameState, SocialIndicators } from '../types';
import { 
  Globe2, 
  Heart, 
  GraduationCap, 
  ShieldAlert, 
  Trees, 
  Building2, 
  Users2,
  TrendingUp,
  AlertCircle
} from 'lucide-react';

interface SocialIndicatorsWidgetProps {
  state: GameState;
}

export const SocialIndicatorsWidget: React.FC<SocialIndicatorsWidgetProps> = ({ state }) => {
  const soc: SocialIndicators = state.indicadoresSociais || {
    idh: 0.765,
    saudePublica: 58,
    educacaoIdeb: 60,
    criminalidade: 64,
    meioAmbiente: 52,
    infraestrutura: 48,
    pobrezaExtrema: 5.6
  };

  const items = [
    {
      label: 'IDH Nacional',
      value: soc.idh.toFixed(3),
      subtext: soc.idh >= 0.800 ? 'Muito Alto' : soc.idh >= 0.700 ? 'Alto Desenvolvimento' : 'Médio Desenvolvimento',
      icon: <Globe2 className="text-cyan-400" size={18} />,
      colorClass: soc.idh >= 0.780 ? 'text-cyan-300' : 'text-cyan-400',
      bgClass: 'bg-cyan-950/40 border-cyan-800/60'
    },
    {
      label: 'Saúde do Cidadão (SUS)',
      value: `${soc.saudePublica}/100`,
      subtext: soc.saudePublica >= 70 ? 'Filas Reduzidas' : soc.saudePublica >= 50 ? 'Estável' : 'Sobrecarga de Leitos',
      icon: <Heart className="text-red-400" size={18} />,
      colorClass: soc.saudePublica >= 60 ? 'text-emerald-300' : soc.saudePublica >= 45 ? 'text-amber-300' : 'text-rose-400',
      bgClass: 'bg-red-950/30 border-red-800/60'
    },
    {
      label: 'Educação Básica (IDEB)',
      value: `${soc.educacaoIdeb}/100`,
      subtext: soc.educacaoIdeb >= 70 ? 'Ensino de Excelência' : soc.educacaoIdeb >= 50 ? 'Médio' : 'Déficit de Aprendizagem',
      icon: <GraduationCap className="text-amber-400" size={18} />,
      colorClass: soc.educacaoIdeb >= 60 ? 'text-amber-300' : 'text-slate-300',
      bgClass: 'bg-amber-950/30 border-amber-800/60'
    },
    {
      label: 'Índice de Criminalidade',
      value: `${soc.criminalidade}/100`,
      subtext: soc.criminalidade <= 45 ? 'Segurança Alta' : soc.criminalidade <= 65 ? 'Alerta Moderado' : 'Facções em Disputa',
      icon: <ShieldAlert className={soc.criminalidade <= 50 ? 'text-emerald-400' : 'text-rose-400'} size={18} />,
      colorClass: soc.criminalidade <= 50 ? 'text-emerald-300' : soc.criminalidade <= 65 ? 'text-amber-300' : 'text-rose-400',
      bgClass: 'bg-rose-950/30 border-rose-800/60'
    },
    {
      label: 'Infraestrutura & Obras',
      value: `${soc.infraestrutura}/100`,
      subtext: soc.infraestrutura >= 60 ? 'Malha Moderna' : 'Necessita Expansão',
      icon: <Building2 className="text-blue-400" size={18} />,
      colorClass: soc.infraestrutura >= 55 ? 'text-blue-300' : 'text-slate-300',
      bgClass: 'bg-blue-950/30 border-blue-800/60'
    },
    {
      label: 'Pobreza Extrema',
      value: `${soc.pobrezaExtrema}%`,
      subtext: soc.pobrezaExtrema <= 3.5 ? 'Baixa Pobreza' : soc.pobrezaExtrema <= 6.0 ? 'Dentro da Média' : 'Vulnerabilidade Alta',
      icon: <Users2 className="text-purple-400" size={18} />,
      colorClass: soc.pobrezaExtrema <= 4.0 ? 'text-emerald-300' : 'text-amber-300',
      bgClass: 'bg-purple-950/30 border-purple-800/60'
    }
  ];

  return (
    <div className="bg-slate-900 rounded-xl p-4 sm:p-5 border border-slate-800 space-y-3 shadow-lg">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
        <div className="flex items-center gap-2">
          <Globe2 className="text-indigo-400" size={20} />
          <div>
            <h3 className="font-bold text-slate-100 text-sm sm:text-base font-cinzel">
              Esferas Sociais & Indicadores Nacionais de Bem-Estar
            </h3>
            <p className="text-[11px] text-slate-400">
              Impactos estruturais acumulados por leis, reformas e políticas de governo (IDH, Saúde, Criminalidade, Orçamento).
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {items.map((item, i) => (
          <div 
            key={i}
            className={`p-3 rounded-xl border flex flex-col justify-between gap-1.5 shadow-sm transition-all ${item.bgClass}`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider line-clamp-1">
                {item.label}
              </span>
              {item.icon}
            </div>
            <div>
              <div className={`text-lg sm:text-xl font-black font-mono ${item.colorClass}`}>
                {item.value}
              </div>
              <span className="text-[10px] text-slate-400 block line-clamp-1">
                {item.subtext}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
