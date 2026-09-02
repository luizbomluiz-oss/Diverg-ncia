import React from 'react';
import { LawProject } from '../types';
import { 
  TrendingUp, 
  TrendingDown, 
  Coins, 
  Heart, 
  GraduationCap, 
  ShieldAlert, 
  ShieldCheck,
  Globe2, 
  Trees, 
  Building2, 
  Users2 
} from 'lucide-react';

interface LawImpactBadgesProps {
  law: LawProject;
  compact?: boolean;
}

export const LawImpactBadges: React.FC<LawImpactBadgesProps> = ({ law, compact = false }) => {
  const badges = [];

  // 1. Orçamento / Fiscal
  if (law.impactoFiscal !== undefined && law.impactoFiscal !== 0) {
    const isPositive = law.impactoFiscal > 0;
    badges.push({
      key: 'fiscal',
      label: isPositive ? `+R$ ${law.impactoFiscal} Bi` : `-R$ ${Math.abs(law.impactoFiscal)} Bi`,
      title: isPositive ? 'Superávit / Aumento do Orçamento' : 'Impacto no Orçamento (Custo)',
      icon: <Coins size={12} className={isPositive ? 'text-emerald-400' : 'text-rose-400'} />,
      colorClass: isPositive 
        ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800/80' 
        : 'bg-rose-950/80 text-rose-300 border-rose-800/80'
    });
  }

  // 2. IDH
  if (law.impactoIDH !== undefined && law.impactoIDH !== 0) {
    const isPositive = law.impactoIDH > 0;
    badges.push({
      key: 'idh',
      label: `${isPositive ? '+' : ''}${law.impactoIDH.toFixed(3)} IDH`,
      title: 'Índice de Desenvolvimento Humano',
      icon: <Globe2 size={12} className="text-cyan-400" />,
      colorClass: isPositive 
        ? 'bg-cyan-950/80 text-cyan-300 border-cyan-800/80' 
        : 'bg-rose-950/80 text-rose-300 border-rose-800/80'
    });
  }

  // 3. Saúde Pública
  if (law.impactoSaude !== undefined && law.impactoSaude !== 0) {
    const isPositive = law.impactoSaude > 0;
    badges.push({
      key: 'saude',
      label: `${isPositive ? '+' : ''}${law.impactoSaude} Saúde`,
      title: 'Saúde Pública & Redução de Filas no SUS',
      icon: <Heart size={12} className={isPositive ? 'text-red-400' : 'text-rose-400'} />,
      colorClass: isPositive 
        ? 'bg-red-950/80 text-red-300 border-red-800/80' 
        : 'bg-rose-950/80 text-rose-300 border-rose-800/80'
    });
  }

  // 4. Criminalidade (Queda é boa!)
  if (law.impactoCriminalidade !== undefined && law.impactoCriminalidade !== 0) {
    const isReduction = law.impactoCriminalidade < 0;
    badges.push({
      key: 'crime',
      label: isReduction 
        ? `${law.impactoCriminalidade} Crime (Queda)` 
        : `+${law.impactoCriminalidade} Crime (Aumento)`,
      title: isReduction ? 'Redução da Criminalidade & Violência' : 'Aumento da Criminalidade',
      icon: isReduction 
        ? <ShieldCheck size={12} className="text-emerald-400" /> 
        : <ShieldAlert size={12} className="text-rose-400" />,
      colorClass: isReduction 
        ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800/80' 
        : 'bg-rose-950/80 text-rose-300 border-rose-800/80'
    });
  }

  // 5. Educação / IDEB
  if (law.impactoEducacao !== undefined && law.impactoEducacao !== 0) {
    const isPositive = law.impactoEducacao > 0;
    badges.push({
      key: 'educacao',
      label: `${isPositive ? '+' : ''}${law.impactoEducacao} Educação`,
      title: 'Educação & Valorização do Magistério',
      icon: <GraduationCap size={12} className="text-amber-400" />,
      colorClass: isPositive 
        ? 'bg-amber-950/80 text-amber-300 border-amber-800/80' 
        : 'bg-rose-950/80 text-rose-300 border-rose-800/80'
    });
  }

  // 6. PIB
  if (law.impactoPIB !== undefined && law.impactoPIB !== 0) {
    const isPositive = law.impactoPIB > 0;
    badges.push({
      key: 'pib',
      label: `${isPositive ? '+' : ''}${law.impactoPIB}% PIB`,
      title: 'Crescimento da Economia Real',
      icon: <TrendingUp size={12} className={isPositive ? 'text-indigo-400' : 'text-rose-400'} />,
      colorClass: isPositive 
        ? 'bg-indigo-950/80 text-indigo-300 border-indigo-800/80' 
        : 'bg-rose-950/80 text-rose-300 border-rose-800/80'
    });
  }

  // 7. Popularidade Geral
  if (law.impactoPopularidade !== undefined && law.impactoPopularidade !== 0) {
    const isPositive = law.impactoPopularidade > 0;
    badges.push({
      key: 'popularidade',
      label: `${isPositive ? '+' : ''}${law.impactoPopularidade}% Pop.`,
      title: 'Popularidade e Aprovação Presidencial',
      icon: <Users2 size={12} className={isPositive ? 'text-yellow-400' : 'text-rose-400'} />,
      colorClass: isPositive 
        ? 'bg-yellow-950/80 text-yellow-300 border-yellow-800/80' 
        : 'bg-rose-950/80 text-rose-300 border-rose-800/80'
    });
  }

  // 8. Meio Ambiente
  if (law.impactoMeioAmbiente !== undefined && law.impactoMeioAmbiente !== 0) {
    const isPositive = law.impactoMeioAmbiente > 0;
    badges.push({
      key: 'meio_ambiente',
      label: `${isPositive ? '+' : ''}${law.impactoMeioAmbiente} Ambiente`,
      title: 'Sustentabilidade e Preservação Ambiental',
      icon: <Trees size={12} className="text-emerald-400" />,
      colorClass: 'bg-emerald-950/80 text-emerald-300 border-emerald-800/80'
    });
  }

  // 9. Infraestrutura
  if (law.impactoInfraestrutura !== undefined && law.impactoInfraestrutura !== 0) {
    const isPositive = law.impactoInfraestrutura > 0;
    badges.push({
      key: 'infra',
      label: `${isPositive ? '+' : ''}${law.impactoInfraestrutura} Infra`,
      title: 'Obras, Rodovias e Infraestrutura Nacional',
      icon: <Building2 size={12} className="text-blue-400" />,
      colorClass: 'bg-blue-950/80 text-blue-300 border-blue-800/80'
    });
  }

  return (
    <div className={`flex flex-wrap gap-1.5 ${compact ? 'text-[10px]' : 'text-[11px]'}`}>
      {badges.map(b => (
        <span 
          key={b.key}
          title={b.title}
          className={`px-2 py-0.5 rounded font-mono font-bold border flex items-center gap-1 shadow-sm ${b.colorClass}`}
        >
          {b.icon}
          <span>{b.label}</span>
        </span>
      ))}
    </div>
  );
};
