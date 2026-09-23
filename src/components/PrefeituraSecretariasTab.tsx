import React from 'react';
import { GameState } from '../types';
import { 
  Briefcase, 
  Building2, 
  Layers, 
  Info,
  ChevronLeft
} from 'lucide-react';

interface PrefeituraSecretariasTabProps {
  state: GameState;
  onUpdateState: (newState: GameState) => void;
  onNavigateToPrefeitura?: () => void;
  onNavigateToDossie?: () => void;
}

export interface SecretariaMunicipal {
  id: string;
  sigla: string;
  nome: string;
  icone: string;
  descricao: string;
  competencias: string[];
}

export const PrefeituraSecretariasTab: React.FC<PrefeituraSecretariasTabProps> = ({
  state,
  onNavigateToPrefeitura,
  onNavigateToDossie
}) => {
  const pref = state.jogadorPrefeito;
  const backHandler = onNavigateToPrefeitura || onNavigateToDossie;

  // Redução para as 3 secretarias essenciais do Município (sem secretários individuais, sem buffs/debuffs)
  const secretarias: SecretariaMunicipal[] = [
    {
      id: 'governo_financas',
      sigla: 'SMGF',
      nome: 'Secretaria Municipal de Governo e Finanças',
      icone: '💼',
      descricao: 'Planejamento e controle das contas do município: arrecadação de tributos próprios (IPTU, ISS, ITBI), gestão da folha de servidores e execução orçamentária.',
      competencias: [
        'Arrecadação e gestão tributária municipal',
        'Controle das despesas públicas e caixa da cidade',
        'Articulação institucional com a Câmara de Vereadores'
      ]
    },
    {
      id: 'cidadania_servicos_basicos',
      sigla: 'SMCSB',
      nome: 'Secretaria Municipal de Cidadania e Serviços Básicos',
      icone: '🎒',
      descricao: 'Prestação direta de serviços de cidadania: rede de Unidades Básicas de Saúde (UBS), prontos atendimentos, creches públicas e ensino fundamental.',
      competencias: [
        'Atenção primária à saúde (UBS e programas de vacinação)',
        'Creches públicas e escolas de ensino infantil e fundamental',
        'Assistência social comunitária e acolhimento'
      ]
    },
    {
      id: 'infraestrutura_zeladoria',
      sigla: 'SMIZU',
      nome: 'Secretaria Municipal de Infraestrutura e Zeladoria Urbana',
      icone: '🚜',
      descricao: 'Zeladoria diária do espaço urbano: manutenção de ruas e avenidas, drenagem pluvial preventiva, iluminação pública, conservação de praças e trânsito local.',
      competencias: [
        'Pavimentação, recapeamento asfáltico e tapa-buracos',
        'Limpeza pública urbana e desobstrução de galerias',
        'Iluminação pública e sinalização de mobilidade urbana'
      ]
    }
  ];

  if (!pref) {
    return (
      <div className="p-12 text-center text-slate-400 font-mono">
        Prefeito não inicializado no estado do jogo.
      </div>
    );
  }

  const caixaMunMi = state.caixaMunicipal?.[pref.municipioId] ?? 45;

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
            <span>Voltar à Prefeitura</span>
          </button>
        </div>
      )}

      {/* Header Institucional de Secretarias Municipais */}
      <div className="bg-[#0c101d] border border-slate-800 p-6 rounded-sm shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-sm">
            <Briefcase size={28} />
          </div>
          <div>
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400">
              Gabinete Executivo Municipal • Secretariado da Cidade
            </div>
            <h1 className="text-xl sm:text-2xl font-black font-serif text-slate-100">
              Secretarias da Prefeitura de {pref.municipioNome}
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Estrutura administrativa simplificada da cidade. Secretarias estruturais sem secretários individuais e sem modificadores de buffs ou debuffs.
            </p>
          </div>
        </div>

        <div className="bg-[#060911] border border-slate-800 px-4 py-2.5 rounded text-xs font-mono shrink-0">
          <span className="text-slate-400">Caixa Municipal:</span>
          <span className="font-bold text-emerald-400 text-sm ml-2">R$ {caixaMunMi} Mi</span>
        </div>
      </div>

      {/* Aviso de Estruturação Administrativa */}
      <div className="bg-[#080d1a] border border-slate-800/90 p-4 rounded-sm flex items-start gap-3">
        <Info size={18} className="text-emerald-400 shrink-0 mt-0.5" />
        <div className="text-xs text-slate-300 leading-relaxed">
          <span className="font-bold text-slate-100">Organização Administrativa Municipal: </span>
          O número de órgãos foi consolidado nas 3 secretarias básicas da cidade.
          Neste momento, estas secretarias operam sem secretários designados e sem concessão de buffs ou debuffs, compondo o alicerce institucional para mecânicas futuras.
        </div>
      </div>

      {/* Grade com as 3 Secretarias Municipais */}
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
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-400/90">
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
                <Layers size={11} className="text-emerald-400" />
                <span>Sem modificadores ativos</span>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                {sec.descricao}
              </p>
            </div>

            {/* Atribuições Institucionais */}
            <div className="space-y-2 pt-3 border-t border-slate-800/80">
              <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">
                Competências Municipais:
              </div>
              <ul className="space-y-1.5">
                {sec.competencias.map((comp, idx) => (
                  <li key={idx} className="text-[11px] text-slate-300 flex items-start gap-1.5">
                    <span className="text-emerald-400/70 font-bold">•</span>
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
