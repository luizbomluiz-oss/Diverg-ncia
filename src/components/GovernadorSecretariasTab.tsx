import React from 'react';
import { GameState } from '../types';
import { 
  Briefcase, 
  Landmark, 
  ShieldCheck, 
  DollarSign, 
  HeartHandshake, 
  Layers, 
  Info,
  ChevronLeft
} from 'lucide-react';

interface GovernadorSecretariasTabProps {
  state: GameState;
  onUpdateState: (newState: GameState) => void;
  onNavigateToPalacio?: () => void;
  onNavigateToDossie?: () => void;
}

export interface SecretariaEstadual {
  id: string;
  sigla: string;
  nome: string;
  icone: string;
  descricao: string;
  competencias: string[];
}

export const GovernadorSecretariasTab: React.FC<GovernadorSecretariasTabProps> = ({
  state,
  onNavigateToPalacio,
  onNavigateToDossie
}) => {
  const gov = state.jogadorGovernador;
  const backHandler = onNavigateToPalacio || onNavigateToDossie;

  // Redução para as 3 secretarias essenciais de Estado (sem titulares, sem buffs/debuffs)
  const secretarias: SecretariaEstadual[] = [
    {
      id: 'fazenda_planejamento',
      sigla: 'SEFAZ',
      nome: 'Secretaria da Fazenda e Planejamento',
      icone: '💼',
      descricao: 'Responsável pela administração financeira do Estado, arrecadação tributária (ICMS, IPVA, ITCMD), equilíbrio fiscal e gestão do tesouro estadual.',
      competencias: [
        'Arrecadação e fiscalização tributária estadual',
        'Controle dos limites da Lei de Responsabilidade Fiscal',
        'Planejamento orçamentário plurianual do Estado'
      ]
    },
    {
      id: 'seguranca_publica',
      sigla: 'SSP',
      nome: 'Secretaria de Segurança Pública',
      icone: '🛡️',
      descricao: 'Coordenação e comando institucional das forças de segurança estaduais: Polícia Militar, Polícia Civil, Corpo de Bombeiros e órgãos periciais.',
      competencias: [
        'Planejamento do policiamento ostensivo e preventivo',
        'Investigação criminal, inteligência e perícia técnica',
        'Segurança integrada e articulação penitenciária'
      ]
    },
    {
      id: 'servicos_essenciais',
      sigla: 'SCSE',
      nome: 'Secretaria de Cidadania e Serviços Essenciais',
      icone: '🏥',
      descricao: 'Supervisão integrada das políticas públicas fundamentais aos cidadãos: rede hospitalar regional do SUS, rede estadual de ensino médio e assistência social.',
      competencias: [
        'Regulação de leitos e gestão de hospitais regionais',
        'Gestão e expansão da rede estadual de ensino médio',
        'Programas estaduais de proteção social e vulnerabilidade'
      ]
    }
  ];

  if (!gov) {
    return (
      <div className="p-12 text-center text-slate-400 font-mono">
        Governador não inicializado no estado do jogo.
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16 pt-2 animate-in fade-in duration-300">
      
      {/* Barra de Navegação Rápida Superior */}
      {backHandler && (
        <div className="flex items-center justify-between">
          <button
            onClick={backHandler}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#0c101d] border border-slate-800 text-xs font-mono text-slate-300 hover:text-white hover:border-slate-700 transition cursor-pointer"
          >
            <ChevronLeft size={14} />
            <span>Voltar ao Palácio do Governador</span>
          </button>
        </div>
      )}

      {/* Header Institucional de Secretarias Estaduais */}
      <div className="bg-[#0c101d] border border-slate-800 p-6 rounded-sm shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="p-3.5 bg-amber-500/10 border border-amber-500/30 text-[#d4af37] rounded-sm">
            <Briefcase size={28} />
          </div>
          <div>
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-amber-400">
              Poder Executivo Estadual • Secretariado de Governo
            </div>
            <h1 className="text-xl sm:text-2xl font-black font-serif text-slate-100">
              Secretarias de Estado de {gov.estado}
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Estrutura administrativa simplificada do Estado. Secretarias estruturais sem secretários individuais e sem modificadores de buffs ou debuffs.
            </p>
          </div>
        </div>

        <div className="bg-[#060911] border border-slate-800 px-4 py-2.5 rounded text-xs font-mono shrink-0">
          <span className="text-slate-400">Tesouro do Estado:</span>
          <span className="font-bold text-[#d4af37] text-sm ml-2">R$ {gov.caixaEstadualMi ?? 350} Mi</span>
        </div>
      </div>

      {/* Aviso de Estruturação Administrativa */}
      <div className="bg-[#080d1a] border border-slate-800/90 p-4 rounded-sm flex items-start gap-3">
        <Info size={18} className="text-[#d4af37] shrink-0 mt-0.5" />
        <div className="text-xs text-slate-300 leading-relaxed">
          <span className="font-bold text-slate-100">Organização Administrativa Estadual: </span>
          O número de pastas foi enxugado para as 3 secretarias essenciais de Estado. 
          Neste momento, estas secretarias não possuem secretários designados e operam em modo puramente estrutural, sem concessão de buffs ou debuffs, servindo como alicerce institucional para mecânicas futuras.
        </div>
      </div>

      {/* Grade com as 3 Secretarias de Estado */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {secretarias.map(sec => (
          <div 
            key={sec.id}
            className="bg-[#0c101d] rounded-sm border border-slate-800 hover:border-slate-700 p-5 space-y-4 shadow-lg flex flex-col justify-between transition-colors"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{sec.icone}</span>
                  <div>
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-400/90">
                      {sec.sigla}
                    </span>
                    <h3 className="text-sm font-bold text-slate-100 leading-tight">
                      {sec.nome}
                    </h3>
                  </div>
                </div>
              </div>

              {/* Tag informativa sem buffs/debuffs */}
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#060911] border border-slate-800 text-[10px] font-mono text-slate-400">
                <Layers size={11} className="text-amber-400" />
                <span>Sem modificadores ativos</span>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                {sec.descricao}
              </p>
            </div>

            {/* Atribuições Institucionais */}
            <div className="space-y-2 pt-3 border-t border-slate-800/80">
              <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">
                Competências Institucionais:
              </div>
              <ul className="space-y-1.5">
                {sec.competencias.map((comp, idx) => (
                  <li key={idx} className="text-[11px] text-slate-300 flex items-start gap-1.5">
                    <span className="text-amber-400/70 font-bold">•</span>
                    <span>{comp}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};
