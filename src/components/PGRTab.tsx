import React, { useState } from 'react';
import { GameState, PGRProfile, PGRInvestigation } from '../types';
import { Avatar } from './Avatar';
import { DebugBadge } from './DebugBadge';
import { sound } from '../utils/audio';
import { PGRNominationModal } from './PGRNominationModal';
import { PGRDestitutionModal } from './PGRDestitutionModal';
import { PGRAudienceModal } from './PGRAudienceModal';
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
  const [isAudienceModalOpen, setIsAudienceModalOpen] = useState(false);
  const [subAbaPGR, setSubAbaPGR] = useState<'ativos' | 'arquivados'>('ativos');

  const [isDossierOpen, setIsDossierOpen] = useState(false);
  const [dossierPolitician, setDossierPolitician] = useState<any>(null);

  const openDossier = (personagem: any) => {
    sound.playClick();
    setDossierPolitician({
      ...personagem,
      id: personagem.id || 'pgr',
      characterId: personagem.characterId || 1019,
      nome: personagem.nome,
      foto: personagem.foto,
      partido: 'PGR',
      cargo: personagem.cargo || 'Procurador-Geral da República',
      funcao: 'Chefe do Ministério Público da União e titular exclusivo da ação penal pública perante o STF.',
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

  const cardStyle: React.CSSProperties = {
    background: 'linear-gradient(180deg, #2a160b 0%, #170c06 100%)',
    border: '1.5px solid rgba(212, 175, 55, 0.35)',
    boxShadow: '0 4px 14px rgba(0, 0, 0, 0.75)'
  };

  const subCardStyle: React.CSSProperties = {
    background: 'linear-gradient(180deg, #201007 0%, #120703 100%)',
    border: '1px solid rgba(212, 175, 55, 0.3)'
  };

  const btnWoodGoldStyle: React.CSSProperties = {
    background: 'linear-gradient(180deg, #5c351b 0%, #3a1d0d 50%, #1f0d04 100%)',
    border: '1.5px solid #d4af37',
    borderTop: '2px solid rgba(255, 235, 160, 0.55)',
    borderBottom: '2.5px solid rgba(0, 0, 0, 0.95)',
    boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.15), 0 3px 8px rgba(0, 0, 0, 0.7)',
    textShadow: '0 1px 2px rgba(0, 0, 0, 0.95)'
  };

  const btnDangerWoodStyle: React.CSSProperties = {
    background: 'linear-gradient(180deg, #4d1814 0%, #2f0e0c 50%, #170605 100%)',
    border: '1.5px solid #d4af37',
    borderTop: '2px solid rgba(255, 200, 180, 0.4)',
    borderBottom: '2.5px solid rgba(0, 0, 0, 0.95)',
    boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.15), 0 3px 8px rgba(0, 0, 0, 0.7)',
    textShadow: '0 1px 2px rgba(0, 0, 0, 0.95)'
  };

  return (
    <div className="space-y-6">
      {/* Header Constitucional */}
      <div 
        style={{
          background: 'linear-gradient(180deg, #331c0f 0%, #1e0e06 60%, #100602 100%)',
          border: '1.5px solid #d4af37',
          boxShadow: '0 6px 20px rgba(0, 0, 0, 0.85), inset 0 1px 0 rgba(255, 235, 160, 0.2)'
        }}
        className="rounded-xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
      >
        <div>
          <div className="flex items-center gap-2.5">
            <div 
              style={{
                background: 'linear-gradient(180deg, #4e2b16 0%, #291408 100%)',
                border: '1px solid #d4af37'
              }}
              className="p-2 rounded-lg text-amber-300"
            >
              <ShieldAlert size={22} />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-serif font-black uppercase tracking-wider text-amber-100">
                Procuradoria-Geral da República (PGR)
              </h1>
              <p className="text-[11px] font-serif text-amber-300/75 mt-0.5 max-w-2xl">
                Chefe do Ministério Público da União (Art. 128 da CF/88). Titular privativo da ação penal pública e legitimado universal para propor ADIs perante o STF. Conduz inquéritos e denúncias contra autoridades com foro por prerrogativa de função.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div 
            style={subCardStyle}
            className="px-3.5 py-1.5 rounded-lg text-center"
          >
            <span className="text-[10px] text-amber-300/80 block font-serif uppercase tracking-wider">Alinhamento</span>
            <strong className={`font-mono text-sm font-black ${
              pgr.alinhamentoGoverno >= 70 ? 'text-amber-200' :
              pgr.alinhamentoGoverno >= 40 ? 'text-amber-300' : 'text-rose-300'
            }`}>
              {pgr.alinhamentoGoverno}%
            </strong>
          </div>

          <button
            onClick={() => {
              sound.playClick();
              setIsNominationModalOpen(true);
            }}
            style={btnWoodGoldStyle}
            className="px-3.5 py-2 rounded-lg text-amber-100 font-serif font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 hover:brightness-115 active:scale-95 transition-all cursor-pointer"
          >
            <Users size={14} className="text-amber-300" />
            <span>Indicar / Reconduzir PGR</span>
          </button>

          <button
            onClick={() => {
              sound.playClick();
              setIsDestitutionModalOpen(true);
            }}
            style={btnDangerWoodStyle}
            className="px-3.5 py-2 rounded-lg text-amber-100 font-serif font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 hover:brightness-115 active:scale-95 transition-all cursor-pointer"
          >
            <Gavel size={14} className="text-amber-300" />
            <span>Propor Destituição</span>
          </button>
        </div>
      </div>

      {/* Main PGR Profile Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div 
          onClick={() => openDossier(pgr)}
          style={cardStyle}
          className="rounded-xl p-5 space-y-4 flex flex-col items-center text-center cursor-pointer hover:border-amber-400 transition-all duration-200 group"
          title="Clique para abrir o Dossiê de Personagem"
        >
          <div className="relative group-hover:scale-105 transition-transform duration-200">
            <Avatar src={pgr.foto} name={pgr.nome} className="w-24 h-24 rounded-full text-xl shadow-md border-2 border-amber-500/60" />
            <span 
              style={{
                background: '#160b05',
                border: '1px solid #d4af37'
              }}
              className="absolute bottom-0 right-0 px-2 py-0.5 rounded-full text-[10px] font-mono uppercase text-amber-300 font-bold"
            >
              {pgr.perfil}
            </span>
          </div>

          <div>
            <h2 className="text-base font-serif font-black text-amber-100 flex items-center justify-center gap-1 flex-wrap">
              <span>{pgr.nome}</span>
              {state.debugMode && <DebugBadge id={pgr.characterId || pgr.id || 1019} />}
            </h2>
            <p className="text-xs text-amber-300/80 font-mono mt-0.5">{pgr.cargo} &bull; {pgr.idade || 63} anos</p>
            <div className="mt-1">
              <span 
                style={{
                  background: '#1b0d06',
                  border: '1px solid rgba(212, 175, 55, 0.4)'
                }}
                className="text-[10px] font-mono px-2 py-0.5 rounded text-amber-200 font-bold"
              >
                {pgr.origemEscolha === 'lista_triplice_1' ? '🗳️ 1º Colocado da Lista Tríplice (ANPR)' :
                 pgr.origemEscolha === 'lista_triplice_2' ? '🗳️ 2º Colocado da Lista Tríplice (ANPR)' :
                 pgr.origemEscolha === 'lista_triplice_3' ? '🗳️ 3º Colocado da Lista Tríplice (ANPR)' :
                 pgr.origemEscolha === 'reconducao' ? '🔄 Reconduzido para 2º Mandato Bienal' :
                 '⚖️ Escolha Fora da Lista (Prerrogativa CF/88)'}
              </span>
            </div>
          </div>

          <p 
            style={{
              background: '#180c05',
              border: '1px solid rgba(212, 175, 55, 0.25)'
            }}
            className="text-xs text-amber-200/85 p-3 rounded-lg text-left italic font-serif"
          >
            "{pgr.biografia}"
          </p>

          {/* Mandato Constitucional de 2 Anos (Art. 128, § 1º) */}
          <div 
            style={{
              background: '#180c05',
              border: '1px solid rgba(212, 175, 55, 0.25)'
            }}
            className="w-full p-3 rounded-xl space-y-1.5 text-left text-xs"
          >
            <div className="flex justify-between items-center text-[11px] font-mono">
              <span className="text-amber-300/80 flex items-center gap-1 font-serif">
                <Clock size={12} className="text-amber-400" /> Mandato Bienal Constitucional:
              </span>
              <strong className="text-amber-300 font-bold">{mesesRestantes} meses restantes</strong>
            </div>
            <div className="w-full bg-[#100602] rounded-full h-2 overflow-hidden border border-amber-900/40">
              <div
                className={`h-full transition-all duration-300 ${
                  mesesRestantes <= 3 ? 'bg-rose-500' : 'bg-amber-600'
                }`}
                style={{ width: `${progressoMandato}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-amber-400/70 font-mono">
              <span>Posse: Mês {pgr.mesInicioMandato || 1}</span>
              <span>Mandatos: {pgr.mandatosCumpridos || 1}º Biênio</span>
              <span>Término: Mês {pgr.mandatoTerminoMes}</span>
            </div>
          </div>

          <div className="w-full space-y-2 pt-2 border-t border-amber-900/40 text-xs text-left font-serif">
            <div className="flex justify-between">
              <span className="text-amber-200/80">Autonomia Institucional:</span>
              <strong className="font-mono text-amber-200">{pgr.autonomia}%</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-amber-200/80">Prestígio na Carreira MPF:</span>
              <strong className="font-mono text-amber-300">{pgr.reputacaoMPF || 88}%</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-amber-200/80">Inquéritos com Foro no STF:</span>
              <strong className="font-mono text-amber-300">{pgr.investigacoesAtivas.length}</strong>
            </div>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              sound.playClick();
              if (state.acoesRestantes !== undefined && state.acoesRestantes <= 0) {
                showToast('⚠️ Você já utilizou todas as suas Ações Governamentais neste mês!');
                return;
              }
              setIsAudienceModalOpen(true);
            }}
            style={btnWoodGoldStyle}
            className="w-full py-2.5 rounded-lg text-amber-100 font-serif font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer hover:brightness-115 active:scale-95 transition-all"
          >
            <Sparkles size={14} className="text-amber-300" />
            <span>Audiência Reservada no Planalto</span>
          </button>
        </div>

        {/* Active Investigations & Archived Investigations */}
        <div 
          style={cardStyle}
          className="lg:col-span-2 rounded-xl p-5 space-y-4 flex flex-col justify-between"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-900/40 pb-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="text-amber-400" size={20} />
              <h2 className="font-serif font-bold text-amber-100 text-sm sm:text-base uppercase tracking-wider">
                Inquéritos Penais & Investigações do MPF
              </h2>
            </div>

            {/* Toggle de Sub-Aba: Ativos vs Arquivados */}
            <div 
              style={{
                background: '#160b05',
                border: '1px solid rgba(212, 175, 55, 0.3)'
              }}
              className="flex items-center gap-1.5 p-1 rounded-lg"
            >
              <button
                onClick={() => {
                  sound.playClick();
                  setSubAbaPGR('ativos');
                }}
                style={subAbaPGR === 'ativos' ? btnWoodGoldStyle : {}}
                className={`px-3 py-1.5 rounded-md text-xs font-serif font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  subAbaPGR === 'ativos'
                    ? 'text-amber-100'
                    : 'text-amber-300/70 hover:text-amber-100'
                }`}
              >
                <span>🔍 Ativos ({inqueritosAtivos.length})</span>
              </button>

              <button
                onClick={() => {
                  sound.playClick();
                  setSubAbaPGR('arquivados');
                }}
                style={subAbaPGR === 'arquivados' ? btnWoodGoldStyle : {}}
                className={`px-3 py-1.5 rounded-md text-xs font-serif font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  subAbaPGR === 'arquivados'
                    ? 'text-amber-100'
                    : 'text-amber-300/70 hover:text-amber-100'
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
                <div 
                  style={subCardStyle}
                  className="p-8 rounded-xl text-center space-y-2 my-auto"
                >
                  <CheckCircle className="mx-auto text-amber-400" size={36} />
                  <p className="text-xs text-amber-100 font-serif font-bold">Nenhum inquérito ativo no MPF contra autoridades no momento.</p>
                  <p className="text-[11px] text-amber-300/70 font-serif">O governo e seus aliados desfrutam de estabilidade e segurança jurídica perante a PGR.</p>
                </div>
              ) : (
                <div className="space-y-4 overflow-y-auto max-h-[480px] pr-1 scrollbar-thin">
                  {inqueritosAtivos.map(inq => {
                    const total = inq.duracaoTotalMeses || 1;
                    const restantes = inq.mesesRestantes !== undefined ? inq.mesesRestantes : total;
                    const decorridos = Math.max(0, total - restantes);
                    const progresso = Math.min(100, Math.round((decorridos / total) * 100));

                    return (
                      <div 
                        key={inq.id} 
                        style={subCardStyle}
                        className="p-4 rounded-xl space-y-3"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-amber-900/40 pb-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span 
                              style={{
                                background: '#1d0e06',
                                border: '1px solid #d4af37'
                              }}
                              className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded text-amber-300"
                            >
                              🔍 EM INVESTIGAÇÃO (PGR)
                            </span>
                            <strong className="text-amber-100 text-sm font-serif">
                              {inq.ministroNome} ({inq.ministerioNome})
                            </strong>
                            {inq.partidoSigla && (
                              <span 
                                style={{
                                  background: '#160b05',
                                  border: '1px solid rgba(212, 175, 55, 0.3)'
                                }}
                                className="text-[10px] px-1.5 py-0.2 rounded text-amber-300 font-mono"
                              >
                                {inq.partidoSigla}
                              </span>
                            )}
                          </div>

                          <div className="text-[11px] font-mono text-amber-300/80">
                            <span>Prazo D20: </span>
                            <strong className="text-amber-300">{restantes}m restantes</strong>
                            <span> ({total}m total)</span>
                          </div>
                        </div>

                        <p className="text-xs text-amber-200/80 font-serif">{inq.faseDescricao || inq.titulo}</p>

                        {/* Linha de Progresso Temporal */}
                        <div className="space-y-1">
                          <div className="flex justify-between text-[11px] font-mono text-amber-300/80">
                            <span>Progresso da Apuração ({decorridos}/{total} meses):</span>
                            <strong className="text-amber-300">{progresso}%</strong>
                          </div>
                          <div className="w-full bg-[#100602] rounded-full h-2 overflow-hidden border border-amber-900/40">
                            <div
                              className="h-full bg-amber-500 transition-all duration-300"
                              style={{ width: `${progresso}%` }}
                            />
                          </div>
                        </div>

                        {/* Beneficiários Descobertos */}
                        {inq.nomesDeputadosBeneficiados && inq.nomesDeputadosBeneficiados.length > 0 && (
                          <div className="pt-2 border-t border-amber-900/40">
                            <span className="text-[11px] text-amber-300 font-serif font-bold block mb-1">
                              Deputados Identificados (Rolagem 1d6):
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {inq.nomesDeputadosBeneficiados.map((dep, dIdx) => (
                                <span
                                  key={dIdx}
                                  style={{
                                    background: '#2b1008',
                                    border: '1px solid rgba(212, 175, 55, 0.35)'
                                  }}
                                  className="text-[10px] px-2 py-0.5 rounded text-amber-200 font-mono"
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
                <div 
                  style={subCardStyle}
                  className="p-8 rounded-xl text-center space-y-2 my-auto"
                >
                  <FileText className="mx-auto text-amber-400/50" size={36} />
                  <p className="text-xs text-amber-100 font-serif font-bold">Nenhum inquérito foi arquivado pela PGR até o momento.</p>
                  <p className="text-[11px] text-amber-300/70 font-serif">Inquéritos cujos prazos expiram sem justa causa probatória ou com parecer desfavorável são guardados aqui.</p>
                </div>
              ) : (
                <div className="space-y-3 overflow-y-auto max-h-[480px] pr-1 scrollbar-thin">
                  {inqueritosArquivados.map(inq => (
                    <div 
                      key={inq.id}
                      style={subCardStyle}
                      className="p-4 rounded-xl space-y-2"
                    >
                      <div className="flex items-center justify-between border-b border-amber-900/40 pb-2">
                        <div className="flex items-center gap-2">
                          <span 
                            style={{
                              background: '#1a0d06',
                              border: '1px solid rgba(212, 175, 55, 0.35)'
                            }}
                            className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded text-amber-300"
                          >
                            📁 ARQUIVADO PELA PGR
                          </span>
                          <strong className="text-amber-100 text-sm font-serif">
                            {inq.ministroNome} ({inq.ministerioNome})
                          </strong>
                          {inq.partidoSigla && (
                            <span 
                              style={{
                                background: '#160b05',
                                border: '1px solid rgba(212, 175, 55, 0.3)'
                              }}
                              className="text-[10px] px-1.5 py-0.2 rounded text-amber-300 font-mono"
                            >
                              {inq.partidoSigla}
                            </span>
                          )}
                        </div>

                        <span className="text-[11px] font-mono text-amber-300/70">
                          Mês de Início: {inq.mesInicio}
                        </span>
                      </div>

                      <p className="text-xs text-amber-200/80 font-serif italic">
                        {inq.faseDescricao || 'Inquérito Arquivado pela Procuradoria-Geral por falta de elementos suficientes de justa causa penal.'}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          <div 
            style={{
              background: '#180c05',
              border: '1px solid rgba(212, 175, 55, 0.25)'
            }}
            className="p-3.5 rounded-xl text-xs text-amber-300/80 font-serif flex items-center justify-between gap-4"
          >
            <div>
              <strong className="text-amber-100 block mb-0.5">Rito Constitucional de Inquéritos</strong>
              <span>
                Quando o prazo da investigação (d20) encerra, o inquérito é arquivado pela PGR por falta de justa causa ou transformado em Denúncia Criminal e remetido à aba do STF para julgamento do Plenário.
              </span>
            </div>
            <Scale className="text-amber-400 shrink-0" size={24} />
          </div>
        </div>
      </div>

      {/* Galeria Histórica de PGRs */}
      {pgr.historicoPGRs && pgr.historicoPGRs.length > 0 && (
        <div 
          style={cardStyle}
          className="rounded-xl p-5 space-y-4"
        >
          <div className="flex items-center gap-2 border-b border-amber-900/40 pb-3">
            <History className="text-amber-400" size={20} />
            <h2 className="font-serif font-bold text-amber-100 text-sm sm:text-base uppercase tracking-wider">
              Galeria Histórica de Procuradores-Gerais da República
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {pgr.historicoPGRs.map((hp, idx) => (
              <div 
                key={idx} 
                style={subCardStyle}
                className="p-3.5 rounded-xl flex items-center gap-3"
              >
                <Avatar src={hp.foto} name={hp.nome} className="w-12 h-12 rounded-full border border-amber-700/60" />
                <div className="min-w-0">
                  <h4 className="font-serif font-bold text-amber-100 text-xs truncate">{hp.nome}</h4>
                  <span className="text-[10px] text-amber-300/70 font-mono block">{hp.mandatoPeriodo}</span>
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

      <PGRAudienceModal
        isOpen={isAudienceModalOpen}
        onClose={() => setIsAudienceModalOpen(false)}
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
