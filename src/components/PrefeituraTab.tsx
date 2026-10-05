import React, { useState, useMemo } from 'react';
import { GameState } from '../types';
import { sound } from '../utils/audio';
import { PoliticianPortrait } from './PoliticianPortrait';
import { PoliticianDossierModal } from './PoliticianDossierModal';
import { MonthlyDecisionsCard } from './MonthlyDecisionsCard';
import { DebugBadge } from './DebugBadge';
import { TITLE_IDS } from '../types/office';
import { getCharacterActiveTraits } from '../utils/traitEvaluator';
import { getMunicipalityCashBi, setMunicipalityCashBi, addMunicipalityCash, formatMoedaBR } from '../utils/federativeFiscalLogic';
import { applyGameEventDecision } from '../utils/eventEngine';
import { consumePresidentialAction } from '../utils/actionLogic';
import { 
  Building2, 
  MapPin, 
  DollarSign, 
  Zap, 
  Users, 
  CheckCircle2, 
  TrendingUp, 
  Award, 
  ShieldAlert, 
  Briefcase,
  Layers,
  HeartPulse,
  Bus,
  Sparkles,
  Download
} from 'lucide-react';

interface PrefeituraTabProps {
  state: GameState;
  onUpdateState: (newState: GameState) => void;
  onNavigateToTab?: (tab: string) => void;
}

export const PrefeituraTab: React.FC<PrefeituraTabProps> = ({
  state,
  onUpdateState,
  onNavigateToTab
}) => {
  const pref = state.jogadorPrefeito;
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isDossierOpen, setIsDossierOpen] = useState(false);

  const mayorEvaluation = useMemo(() => {
    if (!pref) return { activeTraits: [], rawSkills: { articulacao: 50, gestao: 50, carisma: 50, estrategia: 50, integridade: 50, pragmatismo: 50 } };
    return getCharacterActiveTraits(
      pref.characterId || 5001,
      TITLE_IDS.TITLE_MAYOR,
      pref.traits || ['gestor_urbano', 'pragmatico'],
      state
    );
  }, [pref, state]);

  const handleApplyDecision = (decisionId: string, optionId: string) => {
    const consumed = consumePresidentialAction(state, 'Despacho do Prefeito');
    if (!consumed.success) {
      setFeedback(consumed.message);
      return;
    }
    const { state: updatedState, optionText, title } = applyGameEventDecision(consumed.state, decisionId, optionId);
    onUpdateState(updatedState);
    setFeedback(`Despacho publicado no Diário Oficial do Município: ${(optionText || title).slice(0, 50)}...`);
  };

  if (!pref) {
    return (
      <div className="p-8 text-center text-slate-400 font-mono">
        Prefeito não inicializado no estado da partida.
      </div>
    );
  }

  // Caixa municipal
  const caixaBi = getMunicipalityCashBi(state, pref.municipioId, pref.uf);
  const pontosPoder = state.pontosPoder || 0;

  // Ações executivas de zeladoria e gestão do prefeito
  const executarAcaoPrefeito = (tipo: 'tapa_buracos' | 'mutirao_creches' | 'remedio_upa' | 'subsidio_tarifa') => {
    sound.playClick();
    const next = JSON.parse(JSON.stringify(state)) as GameState;
    const saldoAtualBi = getMunicipalityCashBi(next, pref.municipioId, pref.uf);

    if (tipo === 'tapa_buracos') {
      if (saldoAtualBi < 0.006) {
        setFeedback('Caixa municipal insuficiente (exige R$ 6 Mi).');
        return;
      }
      addMunicipalityCash(next, pref.municipioId, -0.006, pref.uf);
      next.jogadorPrefeito!.aprovacaoLocal = Math.min(100, next.jogadorPrefeito!.aprovacaoLocal + 4);
      next.pontosPoder = (next.pontosPoder || 0) + 5;
      setFeedback('🚜 Programa Asfalto Novo & Tapa-Buraco mobilizado nos principais corredores viários (+4% de aprovação local, +5 ⚡ Pts).');
    } else if (tipo === 'mutirao_creches') {
      if (saldoAtualBi < 0.012) {
        setFeedback('Caixa municipal insuficiente (exige R$ 12 Mi).');
        return;
      }
      addMunicipalityCash(next, pref.municipioId, -0.012, pref.uf);
      next.jogadorPrefeito!.aprovacaoLocal = Math.min(100, next.jogadorPrefeito!.aprovacaoLocal + 6);
      next.pontosPoder = (next.pontosPoder || 0) + 8;
      setFeedback('🎒 Mutirão Fila Zero em Creches Municipais conveniou 500 novas vagas infantis (+6% de aprovação, +8 ⚡ Pts).');
    } else if (tipo === 'remedio_upa') {
      if (saldoAtualBi < 0.008) {
        setFeedback('Caixa municipal insuficiente (exige R$ 8 Mi).');
        return;
      }
      addMunicipalityCash(next, pref.municipioId, -0.008, pref.uf);
      next.jogadorPrefeito!.aprovacaoLocal = Math.min(100, next.jogadorPrefeito!.aprovacaoLocal + 5);
      next.pontosPoder = (next.pontosPoder || 0) + 6;
      setFeedback('💊 Farmácia Popular Municipal abastecida com remédios de uso contínuo e UPAs reforçadas (+5% de aprovação, +6 ⚡ Pts).');
    } else if (tipo === 'subsidio_tarifa') {
      if (saldoAtualBi < 0.015) {
        setFeedback('Caixa municipal insuficiente (exige R$ 15 Mi).');
        return;
      }
      addMunicipalityCash(next, pref.municipioId, -0.015, pref.uf);
      next.jogadorPrefeito!.aprovacaoLocal = Math.min(100, next.jogadorPrefeito!.aprovacaoLocal + 7);
      next.pontosPoder = (next.pontosPoder || 0) + 10;
      setFeedback('🚌 Subsídio extraordinário à tarifa de ônibus municipal aprovado: passagem congelada e linhas estendidas (+7% de aprovação, +10 ⚡ Pts).');
    }

    onUpdateState(next);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Top Header Card: Gabinete do Prefeito (Modelo Idêntico ao Presidente) */}
      <div className="bg-[#0b0e17] rounded-sm border-2 border-emerald-500/40 p-5 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="flex items-center gap-5">
          <div 
            className="relative group cursor-pointer" 
            onClick={() => { sound.playClick(); setIsDossierOpen(true); }}
            title="Clique para abrir o Dossiê Político Completo"
          >
            <PoliticianPortrait
              photoUrl={pref.foto} 
              name={`${pref.nome} ${pref.sobrenome || ''}`} 
              identifier={pref.id}
              partyId={pref.partido}
              dna={pref.dna}
              fallbackIcon="🏛️" 
              className="w-16 h-16 rounded-md border-2 border-emerald-500/60 shadow-lg text-3xl shrink-0 hover:scale-105 transition-transform" 
            />
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                sound.playClick();
                setIsDossierOpen(true);
              }}
              className="absolute -bottom-1 -right-1 p-1.5 bg-emerald-500 hover:bg-emerald-400 text-[#060911] rounded-md shadow border border-emerald-400 transition-all cursor-pointer hover:scale-110 active:scale-95"
              title="Abrir Dossiê & Foto Oficial do Mandato"
            >
              <Download size={12} />
            </button>
          </div>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-bold font-serif tracking-wider uppercase text-slate-100">
                Gabinete do Prefeito {pref.nome} {pref.sobrenome || ''}
              </h1>
              {state.debugMode && <DebugBadge id={pref.characterId || pref.id || 5001} />}
              <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 uppercase tracking-wider font-serif">
                Paço Municipal - {pref.municipioNome} ({pref.uf})
              </span>
            </div>
            <p className="text-sm text-slate-400 mt-0.5 flex items-center gap-1 flex-wrap">
              {pref.idade ? `${pref.idade} anos • ` : ''}"{pref.slogan || `Pela transformação e excelência de ${pref.municipioNome}`}" &bull; Partido: <span className="text-slate-300 font-medium">{pref.partido}</span> &bull; <span className="text-emerald-400">{pref.reputacao || 'Pragmático'}</span>
              {state.debugMode && <DebugBadge id={`trait_${(pref.reputacao || 'pragmatico').toLowerCase().replace(/[^a-z0-9]/g, '_')}`} />}
            </p>

            {/* Linha de Cargo Institucional e Traços Condicionais Ativos */}
            <div className="flex items-center gap-2 mt-2 flex-wrap text-xs font-mono">
              <span className="font-bold px-2.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                <span>👑 Cargo: Prefeito de {pref.municipioNome} ({pref.uf})</span>
              </span>
              {state.debugMode && (
                <span className="font-bold px-2 py-0.5 rounded-md bg-purple-950 text-purple-300 border border-purple-700">
                  [Title ID: #{TITLE_IDS.TITLE_MAYOR}]
                </span>
              )}
              <button
                onClick={() => {
                  sound.playClick();
                  setIsDossierOpen(true);
                }}
                className="px-2.5 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-600 transition-colors flex items-center gap-1 font-bold cursor-pointer"
                title="Abrir Dossiê Completo e Traços Condicionais"
              >
                <span>📋 Ver Dossiê & Traços</span>
              </button>
            </div>

            {/* Badges de Traços */}
            {mayorEvaluation.activeTraits.length > 0 && (
              <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                {mayorEvaluation.activeTraits.map((t, idx) => (
                  <span
                    key={`mayor-trait-${t.id || idx}-${idx}`}
                    onClick={() => {
                      sound.playClick();
                      setIsDossierOpen(true);
                    }}
                    className="text-xs font-mono px-2.5 py-1 rounded-md border flex items-center gap-1.5 cursor-pointer transition-all bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500 hover:scale-105"
                    title={t.description}
                  >
                    <span className="text-base sm:text-lg">{t.icone}</span>
                    <strong className="font-bold">{t.name}</strong>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Destaques de Caixa, Aprovação e Pontos de Poder */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-[#060911]/90 px-3.5 py-2 rounded-sm border border-slate-800 border-t-2 border-t-emerald-500/80 text-center shadow-lg">
            <span className="text-[10px] text-slate-400 block uppercase tracking-widest font-mono font-semibold">Caixa Municipal</span>
            <strong className="text-emerald-400 font-mono tabular-nums text-base">
              {formatMoedaBR(caixaBi)}
            </strong>
          </div>
          <div className="bg-[#060911]/90 px-3.5 py-2 rounded-sm border border-slate-800 border-t-2 border-t-amber-500/80 text-center shadow-lg">
            <span className="text-[10px] text-slate-400 block uppercase tracking-widest font-mono font-semibold">Aprovação na Cidade</span>
            <strong className={`font-mono tabular-nums text-base ${pref.aprovacaoLocal >= 55 ? 'text-emerald-400' : pref.aprovacaoLocal >= 40 ? 'text-amber-400' : 'text-rose-400'}`}>
              {pref.aprovacaoLocal}%
            </strong>
          </div>
          <div className="bg-[#060911]/90 px-3.5 py-2 rounded-sm border border-slate-800 border-t-2 border-t-cyan-500/80 text-center shadow-lg">
            <span className="text-[10px] text-slate-400 block uppercase tracking-widest font-mono font-semibold">Pontos de Poder</span>
            <strong className="text-cyan-400 font-mono tabular-nums text-base flex items-center justify-center gap-1">
              <Zap size={15} className="text-amber-400 fill-amber-400" />
              {pontosPoder} Pts
            </strong>
          </div>
        </div>
      </div>

      {feedback && (
        <div className="p-3 bg-cyan-950/50 border border-cyan-500/40 text-cyan-200 text-xs font-mono rounded flex items-center justify-between">
          <span>{feedback}</span>
          <button onClick={() => setFeedback(null)} className="text-slate-400 hover:text-white text-xs px-2">×</button>
        </div>
      )}

      {/* Bloco de Despachos Executivos / Crises da Cidade */}
      {state.decisoesPendentes && state.decisoesPendentes.length > 0 && (
        <MonthlyDecisionsCard
          decisoes={state.decisoesPendentes}
          onApplyDecision={handleApplyDecision}
          cargo="PREFEITO"
        />
      )}

      {/* Grade de Pilares de Governança Municipal */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Pilar 1: Câmara Municipal de Vereadores */}
        <div className="bg-[#0c101d] rounded-sm border border-slate-800 p-5 space-y-3 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <span className="flex items-center gap-1.5 uppercase font-bold text-amber-400">
                <Users size={14} /> Poder Legislativo Local
              </span>
              <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300">
                Câmara de Vereadores
              </span>
            </div>
            <h3 className="text-base font-bold font-serif text-slate-200">
              Câmara Municipal
            </h3>
            <p className="text-xs text-slate-400">
              Aprove o Orçamento Municipal, Plano Diretor e leis tributárias de IPTU e ISS. Negocie com a bancada de vereadores liberando emendas do caixa.
            </p>
          </div>
          <button
            onClick={() => {
              sound.playClick();
              onNavigateToTab?.('camara');
            }}
            className="w-full py-2 bg-slate-900 hover:bg-slate-800 border border-amber-500/30 text-amber-300 font-mono font-bold text-xs uppercase tracking-wider rounded-sm transition-all cursor-pointer"
          >
            Abrir Câmara de Vereadores →
          </button>
        </div>

        {/* Pilar 2: Consórcio Intermunicipal & Disputa Regional */}
        <div className="bg-[#0c101d] rounded-sm border border-slate-800 p-5 space-y-3 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <span className="flex items-center gap-1.5 uppercase font-bold text-cyan-400">
                <Layers size={14} /> Consórcio Regional
              </span>
              <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-cyan-300">
                {state.disputaMacrorregiao?.liderAtualId === pref.id ? '👑 Líder do Consórcio' : 'Membro'}
              </span>
            </div>
            <h3 className="text-base font-bold font-serif text-slate-200">
              Macrorregião & Liderança
            </h3>
            <p className="text-xs text-slate-400">
              Use seus Pontos de Poder (⚡) para articular com outros prefeitos, liderar o Consórcio Intermunicipal e projetar sua carreira política para o Estado.
            </p>
          </div>
          <button
            onClick={() => {
              sound.playClick();
              onNavigateToTab?.('macrorregiao');
            }}
            className="w-full py-2 bg-slate-900 hover:bg-slate-800 border border-cyan-500/30 text-cyan-300 font-mono font-bold text-xs uppercase tracking-wider rounded-sm transition-all cursor-pointer"
          >
            Disputar Liderança Regional →
          </button>
        </div>

        {/* Pilar 3: Finanças & IPTU / ISS */}
        <div className="bg-[#0c101d] rounded-sm border border-slate-800 p-5 space-y-3 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <span className="flex items-center gap-1.5 uppercase font-bold text-emerald-400">
                <DollarSign size={14} /> Tesouro Municipal
              </span>
              <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-emerald-300">
                Fazenda da Cidade
              </span>
            </div>
            <h3 className="text-base font-bold font-serif text-slate-200">
              Finanças & Orçamento
            </h3>
            <p className="text-xs text-slate-400">
              Arrecadação de IPTU, ISS e FPM. Cumpra o teto de gastos de pessoal de 54% da Lei de Responsabilidade Fiscal e lance o Refis da Cidade.
            </p>
          </div>
          <button
            onClick={() => {
              sound.playClick();
              onNavigateToTab?.('financas');
            }}
            className="w-full py-2 bg-slate-900 hover:bg-slate-800 border border-emerald-500/30 text-emerald-300 font-mono font-bold text-xs uppercase tracking-wider rounded-sm transition-all cursor-pointer"
          >
            Abrir Finanças da Cidade →
          </button>
        </div>
      </div>

      {/* Ações de Zeladoria & Gestão Municipal */}
      <div className="bg-[#0c101d] rounded-sm border border-slate-800 p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <Zap size={14} className="text-emerald-400" /> Ações Executivas de Zeladoria & Serviços Urbanos
          </span>
          <span className="text-[10px] font-mono text-slate-500">
            Ações de execução imediata na cidade
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            onClick={() => executarAcaoPrefeito('tapa_buracos')}
            className="p-3 bg-[#060911] hover:bg-slate-900 border border-slate-800 hover:border-emerald-500/40 rounded text-left space-y-1 transition-all cursor-pointer group"
          >
            <div className="text-xs font-bold text-slate-200 group-hover:text-emerald-300 flex items-center gap-1.5">
              <span>🚜</span> Operação Asfalto Novo
            </div>
            <p className="text-[11px] text-slate-400 leading-snug">
              Recapeamento e tapa-buraco nos bairros e corredores de ônibus. Custa R$ 6 Mi.
            </p>
          </button>

          <button
            onClick={() => executarAcaoPrefeito('mutirao_creches')}
            className="p-3 bg-[#060911] hover:bg-slate-900 border border-slate-800 hover:border-emerald-500/40 rounded text-left space-y-1 transition-all cursor-pointer group"
          >
            <div className="text-xs font-bold text-slate-200 group-hover:text-emerald-300 flex items-center gap-1.5">
              <span>🎒</span> Zeramento de Filas de Creche
            </div>
            <p className="text-[11px] text-slate-400 leading-snug">
              Convênios com creches comunitárias para atender mães trabalhadoras. Custa R$ 12 Mi.
            </p>
          </button>

          <button
            onClick={() => executarAcaoPrefeito('remedio_upa')}
            className="p-3 bg-[#060911] hover:bg-slate-900 border border-slate-800 hover:border-emerald-500/40 rounded text-left space-y-1 transition-all cursor-pointer group"
          >
            <div className="text-xs font-bold text-slate-200 group-hover:text-emerald-300 flex items-center gap-1.5">
              <span>💊</span> Remédio Já nas UPAs & UBSs
            </div>
            <p className="text-[11px] text-slate-400 leading-snug">
              Abastecimento emergencial de antibióticos e remédios de pressão. Custa R$ 8 Mi.
            </p>
          </button>

          <button
            onClick={() => executarAcaoPrefeito('subsidio_tarifa')}
            className="p-3 bg-[#060911] hover:bg-slate-900 border border-slate-800 hover:border-emerald-500/40 rounded text-left space-y-1 transition-all cursor-pointer group"
          >
            <div className="text-xs font-bold text-slate-200 group-hover:text-emerald-300 flex items-center gap-1.5">
              <span>🚌</span> Tarifa Congelada dos Ônibus
            </div>
            <p className="text-[11px] text-slate-400 leading-snug">
              Subsídio municipal para congelar a tarifa de ônibus e ampliar frotas. Custa R$ 15 Mi.
            </p>
          </button>
        </div>
      </div>

      {isDossierOpen && (
        <PoliticianDossierModal
          isOpen={isDossierOpen}
          onClose={() => setIsDossierOpen(false)}
          state={state}
          onUpdateState={onUpdateState}
          politician={{
            ...pref,
            id: pref.id,
            characterId: pref.characterId || 5001,
            titleId: TITLE_IDS.TITLE_MAYOR,
            nome: pref.nome,
            sobrenome: pref.sobrenome,
            partido: pref.partido,
            cargo: `Prefeito de ${pref.municipioNome}`,
            funcao: `Chefia do Poder Executivo Municipal de ${pref.municipioNome}, com foco em UBSs, infraestrutura viária e zeladoria.`,
            estado: pref.uf,
            foto: pref.foto,
            dna: pref.dna,
            traits: pref.traits || ['gestor_urbano', 'pragmatico'],
            idade: (pref as any).idade || 48,
            biografia: (pref as any).biografia || `Prefeito eleito da cidade de ${pref.municipioNome} (${pref.uf}). Mandato voltado à zeladoria urbana, educação básica, saúde de proximidade e responsabilidade fiscal.`,
            isPlayer: true
          }}
        />
      )}
    </div>
  );
};
