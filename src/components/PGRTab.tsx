import React, { useState } from 'react';
import { GameState, PGRProfile, PGRInvestigation } from '../types';
import { Avatar } from './Avatar';
import { sound } from '../utils/audio';
import { PGRNominationModal } from './PGRNominationModal';
import { PGRDestitutionModal } from './PGRDestitutionModal';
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
}

export const PGRTab: React.FC<PGRTabProps> = ({
  state,
  onUpdateState,
  showToast
}) => {
  const [isNominationModalOpen, setIsNominationModalOpen] = useState(false);
  const [isDestitutionModalOpen, setIsDestitutionModalOpen] = useState(false);

  const pgr = state.pgr;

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
        <div className="bg-slate-900 rounded-xl p-5 border border-slate-800 space-y-4 shadow-lg flex flex-col items-center text-center">
          <div className="relative">
            <Avatar src={pgr.foto} name={pgr.nome} className="w-24 h-24 rounded-full text-xl shadow-md border-2 border-indigo-500/60" />
            <span className="absolute bottom-0 right-0 px-2 py-0.5 rounded-full bg-slate-950 border border-slate-700 text-[10px] font-mono uppercase text-indigo-300 font-bold">
              {pgr.perfil}
            </span>
          </div>

          <div>
            <h2 className="text-base font-bold text-slate-100 font-cinzel">{pgr.nome}</h2>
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

        {/* Active Investigations & Denunciations */}
        <div className="lg:col-span-2 bg-slate-900 rounded-xl p-5 border border-slate-800 space-y-4 shadow-lg flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="text-rose-400" size={20} />
              <h2 className="font-bold text-slate-100 text-sm sm:text-base font-cinzel">
                Inquéritos Penais & Ações Originárias no STF (Art. 102, I, 'b' e 'c')
              </h2>
            </div>
            <span className="bg-rose-950 text-rose-300 text-xs px-2.5 py-1 rounded-full border border-rose-800 font-mono font-bold">
              {pgr.investigacoesAtivas.length} Inquérito(s)
            </span>
          </div>

          {pgr.investigacoesAtivas.length === 0 ? (
            <div className="p-8 bg-slate-950/60 rounded-xl text-center space-y-2 border border-slate-800 my-auto">
              <CheckCircle className="mx-auto text-emerald-500" size={36} />
              <p className="text-xs text-slate-300 font-semibold">Nenhum inquérito ou ação penal ativa contra autoridades no momento.</p>
              <p className="text-[11px] text-slate-500">O governo e seus aliados desfrutam de estabilidade e segurança jurídica perante a PGR.</p>
            </div>
          ) : (
            <div className="space-y-3 overflow-y-auto max-h-[380px] pr-1">
              {pgr.investigacoesAtivas.map(inv => (
                <div key={inv.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2.5 shadow">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-800 font-bold uppercase">
                          {inv.alvoTipo}
                        </span>
                        <h3 className="font-bold text-slate-100 text-sm">{inv.alvoNome}</h3>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">{inv.motivo}</p>
                    </div>

                    <span className={`text-[10px] font-mono px-2 py-1 rounded font-bold uppercase ${
                      inv.gravidade === 'escandalo' ? 'bg-rose-900 text-white animate-pulse' :
                      inv.gravidade === 'grave' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                      'bg-slate-800 text-slate-300'
                    }`}>
                      {inv.gravidade}
                    </span>
                  </div>

                  <div className="space-y-1 pt-1">
                    <div className="flex justify-between text-[11px] font-mono text-slate-400">
                      <span>Risco de Denúncia Criminal ao STF:</span>
                      <strong className="text-rose-400">{inv.progresso}%</strong>
                    </div>
                    <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-800">
                      <div
                        className="bg-rose-500 h-full transition-all duration-300"
                        style={{ width: `${inv.progresso}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs text-slate-400 flex items-center justify-between gap-4">
            <div>
              <strong className="text-slate-200 block mb-0.5">Defesa da Ordem Jurídica & Equilíbrio Constitucional</strong>
              <span>O PGR é fiscal da lei. Caso um inquérito atinja 100%, a denúncia é submetida ao Supremo Tribunal Federal.</span>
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
        onClose={() => setIsNominationModalOpen(false)}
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
    </div>
  );
};
