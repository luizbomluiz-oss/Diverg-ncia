import React, { useState } from 'react';
import { GameState, PGRProfile, PGRInvestigation } from '../types';
import { Avatar } from './Avatar';
import { DebugBadge } from './DebugBadge';
import { sound } from '../utils/audio';
import { PGRNominationModal } from './PGRNominationModal';
import { PGRDestitutionModal } from './PGRDestitutionModal';
import { PoliticianDossierModal } from './PoliticianDossierModal';
import { TITLE_IDS } from '../types/office';
import { 
  ShieldAlert, 
  Scale, 
  UserCheck, 
  Users, 
  FileText, 
  AlertTriangle, 
  CheckCircle, 
  Sparkles, 
  Gavel, 
  Award,
  ChevronRight,
  ShieldCheck,
  Clock,
  History,
  Info
} from 'lucide-react';

interface PGRTabProps {
  state: GameState;
  onUpdateState: (newState: GameState) => void;
  showToast: (msg: string) => void;
  autoOpenNomination?: boolean;
  onCloseAutoOpen?: () => void;
}

export const PGRTab: React.FC<PGRTabProps> = ({
  state,
  onUpdateState,
  showToast,
  autoOpenNomination,
  onCloseAutoOpen
}) => {
  const [isNominationModalOpen, setIsNominationModalOpen] = useState(false);
  const [isDestitutionModalOpen, setIsDestitutionModalOpen] = useState(false);
  const [subAbaPGR, setSubAbaPGR] = useState<'ativos' | 'arquivados'>('ativos');

  const [isDossierOpen, setIsDossierOpen] = useState(false);
  const [dossierPolitician, setDossierPolitician] = useState<any>(null);

  const openDossier = (personagem: any) => {
    sound.playClick();
    setDossierPolitician({
      characterId: personagem.characterId || 1019,
      nome: personagem.nome,
      foto: personagem.foto,
      partido: 'PGR',
      cargo: personagem.cargo || 'Procurador-Geral da República',
      idade: personagem.idade || 63,
      biografia: personagem.biografia || 'Procurador-Geral da República de carreira.',
      traits: personagem.traits || ['magistrate', 'academic_jurist'],
      titleId: TITLE_IDS.TITLE_PGR,
    });
    setIsDossierOpen(true);
  };

  React.useEffect(() => {
    if (autoOpenNomination) {
      setIsNominationModalOpen(true);
    }
  }, [autoOpenNomination]);

  const pgr = state.pgr;

  const inqueritosAtivos = (state.inqueritosMPF || []).filter(i => i.status === 'em_investigacao');
  
  const inqueritosArquivados = [
    ...(state.inqueritosMPF || []),
    ...(state.historicoInqueritosMPF || [])
  ].filter(i => i.status === 'arquivado').reduce((acc, current) => {
    const exists = acc.find(item => item.id === current.id);
    if (!exists) return acc.concat([current]);
    return acc;
  }, [] as typeof state.inqueritosMPF);

  const mesesRestantes = Math.max(0, pgr.mandatoTerminoMes - state.mes);
  const progressoMandato = Math.min(100, Math.round(((24 - mesesRestantes) / 24) * 100));

  const handleDialogPGR = () => {
    sound.playClick();
    if (state.acoesRestantes !== undefined && state.acoesRestantes <= 0) {
      showToast('⚠️ Você já utilizou todas as suas Ações Governamentais neste mês!');
      return;
    }

    // Improve alignment or request reviewing an investigation
    const newAlinhamento = Math.min(100, pgr.alinhamentoGoverno + 8);
    const updatedInv = pgr.investigacoesAtivas.map(inv => {
      if (inv.status === 'investigando' && inv.progresso > 20) {
        return { ...inv, progresso: Math.max(10, inv.progresso - 15) };
      }
      return inv;
    });

    onUpdateState({
      ...state,
      acoesRestantes: state.acoesRestantes !== undefined ? Math.max(0, state.acoesRestantes - 1) : undefined,
      pgr: {
        ...pgr,
        alinhamentoGoverno: newAlinhamento,
        investigacoesAtivas: updatedInv
      }
    });
    showToast(`🤝 Audiência reservada com o PGR realizada no Planalto! Alinhamento subiu para ${newAlinhamento}% e a tensão institucional foi arrefecida.`);
  };

  return (
    <div className="space-y-6">
      {/* Header Constitucional */}
      <div className="bg-slate-900 rounded-xl p-5 border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-lg">
        <div>
          <div className="flex items-center gap-2">
            <ShieldAlert className="text-rose-400" size={24} />
            <h1 className="text-xl font-bold font-cinzel text-slate-100">
              Procuradoria-Geral da República (PGR)
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Chefe do Ministério Público da União (Art. 128 da CF/88). Titular privativo da ação penal pública e legitimado universal para propor ADIs perante o STF. Conduz inquéritos e denúncias contra autoridades com foro por prerrogativa de função.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-slate-950 px-4 py-2 rounded-lg border border-slate-800 text-center">
            <span className="text-[10px] text-slate-400 block font-mono">Alinhamento Institucional</span>
            <strong className={`font-mono text-base ${
              pgr.alinhamentoGoverno >= 70 ? 'text-emerald-400' :
              pgr.alinhamentoGoverno >= 40 ? 'text-amber-400' : 'text-rose-400'
            }`}>
              {pgr.alinhamentoGoverno}%
            </strong>
          </div>

          <button
            onClick={() => setIsNominationModalOpen(true)}
            className="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Users size={14} />
            <span>Indicar / Reconduzir PGR (CF/88)</span>
          </button>

          <button
            onClick={() => setIsDestitutionModalOpen(true)}
            className="px-3 py-2 rounded-lg bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 font-bold text-xs border border-rose-800/80 shadow transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Gavel size={14} />
            <span>Propor Destituição (Art. 128, § 2º)</span>
          </button>
        </div>
      </div>

      {/* Main PGR Profile Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div 
          onClick={() => openDossier(pgr)}
          className="bg-slate-900 rounded-xl p-5 border border-slate-800 space-y-4 shadow-lg flex flex-col items-center text-center cursor-pointer hover:border-indigo-500/50 hover:bg-slate-900/90 transition-all duration-200 group"
          title="Clique para abrir o Dossiê de Personagem"
        >
          <div className="relative group-hover:scale-105 transition-transform duration-200">
            <Avatar src={pgr.foto} name={pgr.nome} className="w-24 h-24 rounded-full text-xl shadow-md border-2 border-indigo-500/60" />
            <span className="absolute bottom-0 right-0 px-2 py-0.5 rounded-full bg-slate-950 border border-slate-700 text-[10px] font-mono uppercase text-indigo-300 font-bold">
              {pgr.perfil}
            </span>
          </div>

          <div>
            <h2 className="text-base font-bold text-slate-100 font-cinzel flex items-center justify-center gap-1 flex-wrap">
              <span>{pgr.nome}</span>
              {state.debugMode && <DebugBadge id={pgr.characterId || pgr.id || 1019} />}
            </h2>
            <p className="text-xs text-slate-400 font-mono mt-0.5">{pgr.cargo} &bull; {pgr.idade || 63} anos</p>
            <div className="mt-1">
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded border font-bold ${
                pgr.origemEscolha === 'lista_triplice_1' ? 'bg-emerald-950 text-emerald-300 border-emerald-800' :
                pgr.origemEscolha === 'reconducao' ? 'bg-purple-950 text-purple-300 border-purple-800' :
                pgr.origemEscolha?.startsWith('lista_triplice') ? 'bg-indigo-950 text-indigo-300 border-indigo-800' :
                'bg-amber-950 text-amber-300 border-amber-800'
              }`}>
                {pgr.origemEscolha === 'lista_triplice_1' ? '🗳️ 1º Colocado da Lista Tríplice (ANPR)' :
                 pgr.origemEscolha === 'lista_triplice_2' ? '🗳️ 2º Colocado da Lista Tríplice (ANPR)' :
                 pgr.origemEscolha === 'lista_triplice_3' ? '🗳️ 3º Colocado da Lista Tríplice (ANPR)' :
                 pgr.origemEscolha === 'reconducao' ? '🔄 Reconduzido para 2º Mandato Bienal' :
                 '⚖️ Escolha Fora da Lista (Prerrogativa CF/88)'}
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-300 bg-slate-950/60 p-3 rounded-lg border border-slate-800/80 text-left italic">
            "{pgr.biografia}"
          </p>

          {/* Mandato Constitucional de 2 Anos (Art. 128, § 1º) */}
          <div className="w-full bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1.5 text-left text-xs">
            <div className="flex justify-between items-center text-[11px] font-mono">
              <span className="text-slate-400 flex items-center gap-1">
                <Clock size={12} className="text-amber-400" /> Mandato Bienal Constitucional:
              </span>
              <strong className="text-amber-300">{mesesRestantes} meses restantes</strong>
            </div>
            <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-800">
              <div
                className={`h-full transition-all duration-300 ${
                  mesesRestantes <= 3 ? 'bg-rose-500' : 'bg-indigo-500'
                }`}
                style={{ width: `${progressoMandato}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-slate-500 font-mono">
              <span>Posse: Mês {pgr.mesInicioMandato || 1}</span>
              <span>Mandatos: {pgr.mandatosCumpridos || 1}º Biênio</span>
              <span>Término: Mês {pgr.mandatoTerminoMes}</span>
            </div>
          </div>

          <div className="w-full space-y-2 pt-2 border-t border-slate-800 text-xs text-left">
            <div className="flex justify-between">
              <span className="text-slate-400">Autonomia Institucional:</span>
              <strong className="font-mono text-indigo-400">{pgr.autonomia}%</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Prestígio na Carreira MPF:</span>
              <strong className="font-mono text-amber-300">{pgr.reputacaoMPF || 88}%</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Inquéritos com Foro no STF:</span>
              <strong className="font-mono text-rose-400">{pgr.investigacoesAtivas.length}</strong>
            </div>
          </div>

          <button
            onClick={handleDialogPGR}
            className="w-full py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700 transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles size={14} className="text-amber-400" />
            <span>Realizar Audiência Reservada no Planalto</span>
          </button>
        </div>

        {/* Active Investigations & Archived Investigations */}
        <div className="lg:col-span-2 bg-slate-900 rounded-xl p-5 border border-slate-800 space-y-4 shadow-lg flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="text-rose-400" size={20} />
              <h2 className="font-bold text-slate-100 text-sm sm:text-base font-cinzel">
                Inquéritos Penais & Investigações do MPF
              </h2>
            </div>

            {/* Toggle de Sub-Aba: Ativos vs Arquivados */}
            <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-lg border border-slate-800">
              <button
                onClick={() => {
                  sound.playClick();
                  setSubAbaPGR('ativos');
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  subAbaPGR === 'ativos'
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <span>🔍 Ativos ({inqueritosAtivos.length})</span>
              </button>

              <button
                onClick={() => {
                  sound.playClick();
                  setSubAbaPGR('arquivados');
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  subAbaPGR === 'arquivados'
                    ? 'bg-slate-800 text-amber-300 border border-slate-700 shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <span>📁 Arquivados ({inqueritosArquivados.length})</span>
              </button>
            </div>
          </div>

          {/* CONTEÚDO SUB-ABA ATIVOS */}
          {subAbaPGR === 'ativos' && (
            <>
              {inqueritosAtivos.length === 0 ? (
                <div className="p-8 bg-slate-950/60 rounded-xl text-center space-y-2 border border-slate-800 my-auto">
                  <CheckCircle className="mx-auto text-emerald-500" size={36} />
                  <p className="text-xs text-slate-300 font-semibold">Nenhum inquérito ativo no MPF contra autoridades no momento.</p>
                  <p className="text-[11px] text-slate-500">O governo e seus aliados desfrutam de estabilidade e segurança jurídica perante a PGR.</p>
                </div>
              ) : (
                <div className="space-y-4 overflow-y-auto max-h-[480px] pr-1">
                  {inqueritosAtivos.map(inq => {
                    const total = inq.duracaoTotalMeses || 1;
                    const restantes = inq.mesesRestantes !== undefined ? inq.mesesRestantes : total;
                    const decorridos = Math.max(0, total - restantes);
                    const progresso = Math.min(100, Math.round((decorridos / total) * 100));

                    return (
                      <div 
                        key={inq.id} 
                        className="p-4 rounded-xl border space-y-3 shadow bg-slate-950 border-amber-500/50"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-700">
                              🔍 EM INVESTIGAÇÃO (PGR)
                            </span>
                            <strong className="text-slate-100 text-sm">
                              {inq.ministroNome} ({inq.ministerioNome})
                            </strong>
                            {inq.partidoSigla && (
                              <span className="text-[10px] px-1.5 py-0.2 rounded bg-indigo-950 text-indigo-300 border border-indigo-800 font-mono">
                                {inq.partidoSigla}
                              </span>
                            )}
                          </div>

                          <div className="text-[11px] font-mono text-slate-400">
                            <span>Prazo D20: </span>
                            <strong className="text-amber-400">{restantes}m restantes</strong>
                            <span> ({total}m total)</span>
                          </div>
                        </div>

                        <p className="text-xs text-slate-300 font-serif">{inq.faseDescricao || inq.titulo}</p>

                        {/* Linha de Progresso Temporal */}
                        <div className="space-y-1">
                          <div className="flex justify-between text-[11px] font-mono text-slate-400">
                            <span>Progresso da Apuração ({decorridos}/{total} meses):</span>
                            <strong className="text-amber-400">{progresso}%</strong>
                          </div>
                          <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-800">
                            <div
                              className="h-full bg-amber-500 transition-all duration-300"
                              style={{ width: `${progresso}%` }}
                            />
                          </div>
                        </div>

                        {/* Beneficiários Descobertos */}
                        {inq.nomesDeputadosBeneficiados && inq.nomesDeputadosBeneficiados.length > 0 && (
                          <div className="pt-2 border-t border-slate-800/60">
                            <span className="text-[11px] text-rose-400 font-bold block mb-1">
                              Deputados Identificados (Rolagem 1d6):
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {inq.nomesDeputadosBeneficiados.map((dep, dIdx) => (
                                <span
                                  key={dIdx}
                                  className="text-[10px] px-2 py-0.5 rounded bg-rose-950/80 text-rose-300 border border-rose-800 font-mono"
                                >
                                  ⚠️ {dep}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* CONTEÚDO SUB-ABA ARQUIVADOS */}
          {subAbaPGR === 'arquivados' && (
            <>
              {inqueritosArquivados.length === 0 ? (
                <div className="p-8 bg-slate-950/60 rounded-xl text-center space-y-2 border border-slate-800 my-auto">
                  <FileText className="mx-auto text-slate-600" size={36} />
                  <p className="text-xs text-slate-300 font-semibold">Nenhum inquérito foi arquivado pela PGR até o momento.</p>
                  <p className="text-[11px] text-slate-500">Inquéritos cujos prazos expiram sem justa causa probatória ou com parecer desfavorável são guardados aqui.</p>
                </div>
              ) : (
                <div className="space-y-3 overflow-y-auto max-h-[480px] pr-1">
                  {inqueritosArquivados.map(inq => (
                    <div 
                      key={inq.id}
                      className="p-4 rounded-xl border border-slate-800 bg-slate-950 space-y-2 shadow"
                    >
                      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                            📁 ARQUIVADO PELA PGR
                          </span>
                          <strong className="text-slate-200 text-sm">
                            {inq.ministroNome} ({inq.ministerioNome})
                          </strong>
                          {inq.partidoSigla && (
                            <span className="text-[10px] px-1.5 py-0.2 rounded bg-indigo-950 text-indigo-300 border border-indigo-800 font-mono">
                              {inq.partidoSigla}
                            </span>
                          )}
                        </div>

                        <span className="text-[11px] font-mono text-slate-500">
                          Mês de Início: {inq.mesInicio}
                        </span>
                      </div>

                      <p className="text-xs text-slate-400 font-serif italic">
                        {inq.faseDescricao || 'Inquérito Arquivado pela Procuradoria-Geral por falta de elementos suficientes de justa causa penal.'}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs text-slate-400 flex items-center justify-between gap-4">
            <div>
              <strong className="text-slate-200 block mb-0.5">Rito Constitucional de Inquéritos</strong>
              <span>
                Quando o prazo da investigação (d20) encerra, o inquérito é arquivado pela PGR por falta de justa causa ou transformado em Denúncia Criminal e remetido à aba do STF para julgamento do Plenário.
              </span>
            </div>
            <Scale className="text-indigo-400 shrink-0" size={24} />
          </div>
        </div>
      </div>

      {/* Galeria Histórica de PGRs */}
      {pgr.historicoPGRs && pgr.historicoPGRs.length > 0 && (
        <div className="bg-slate-900 rounded-xl p-5 border border-slate-800 space-y-4 shadow-lg">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <History className="text-amber-400" size={20} />
            <h2 className="font-bold text-slate-100 text-sm sm:text-base font-cinzel">
              Galeria Histórica de Procuradores-Gerais da República
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {pgr.historicoPGRs.map((hp, idx) => (
              <div key={idx} className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex items-center gap-3">
                <Avatar src={hp.foto} name={hp.nome} className="w-12 h-12 rounded-full border border-slate-700" />
                <div className="min-w-0">
                  <h4 className="font-bold text-slate-100 text-xs truncate">{hp.nome}</h4>
                  <span className="text-[10px] text-slate-400 font-mono block">{hp.mandatoPeriodo}</span>
                  <span className="text-[9px] text-amber-400 font-mono block truncate">{hp.origem}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modals */}
      <PGRNominationModal
        isOpen={isNominationModalOpen}
        onClose={() => {
          setIsNominationModalOpen(false);
          if (onCloseAutoOpen) onCloseAutoOpen();
        }}
        state={state}
        onUpdateState={onUpdateState}
        showToast={showToast}
      />

      <PGRDestitutionModal
        isOpen={isDestitutionModalOpen}
        onClose={() => setIsDestitutionModalOpen(false)}
        state={state}
        onUpdateState={onUpdateState}
        showToast={showToast}
      />

      <PoliticianDossierModal
        isOpen={isDossierOpen}
        onClose={() => setIsDossierOpen(false)}
        state={state}
        politician={dossierPolitician}
      />
    </div>
  );
};
