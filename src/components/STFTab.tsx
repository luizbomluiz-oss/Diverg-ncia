import React, { useState } from 'react';
import { GameState, STFJustice, Jurist } from '../types';
import { MinisterAudienceModal } from './MinisterAudienceModal';
import { JuristasDatabaseModal } from './JuristasDatabaseModal';
import { STFNominationModal } from './STFNominationModal';
import { PoliticianDossierModal } from './PoliticianDossierModal';
import { TITLE_IDS } from '../types/office';
import { JURISTAS_DATABASE } from '../data/juristasDatabase';
import { retireJusticeVoluntarily, ensureSTFJusticeTraits } from '../utils/stfLogic';
import { Avatar } from './Avatar';
import { DebugBadge } from './DebugBadge';
import { sound } from '../utils/audio';
import { 
  Scale, 
  Gavel, 
  Clock, 
  Dices, 
  MessageSquare, 
  Building2, 
  AlertTriangle, 
  Users, 
  BookOpen, 
  UserPlus, 
  Vote, 
  History,
  Sparkles
} from 'lucide-react';

interface STFTabProps {
  state: GameState;
  onHarmonizeSTF: () => void;
  onUpdateState?: (newState: GameState) => void;
  onJudicializeLaw?: (lawId: string) => void;
  autoOpenNomination?: boolean;
  onCloseAutoOpen?: () => void;
}

export const STFTab: React.FC<STFTabProps> = ({
  state,
  onHarmonizeSTF,
  onUpdateState,
  onJudicializeLaw,
  autoOpenNomination,
  onCloseAutoOpen
}) => {
  const [selectedJusticeForAudience, setSelectedJusticeForAudience] = useState<STFJustice | null>(null);
  const [isJuristasModalOpen, setIsJuristasModalOpen] = useState(false);
  const [isNominationModalOpen, setIsNominationModalOpen] = useState(false);
  const [selectedJuristForNomination, setSelectedJuristForNomination] = useState<Jurist | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [expandedLawId, setExpandedLawId] = useState<string | null>(null);

  const [isDossierOpen, setIsDossierOpen] = useState(false);
  const [dossierPolitician, setDossierPolitician] = useState<any>(null);

  const openDossier = (just: STFJustice) => {
    sound.playClick();
    
    // Garante que o ministro do STF tenha seus traços polidos atualizados
    const currentTraits = ensureSTFJusticeTraits(just, !!just.aposentado);
    
    // Hash do id para gerar um characterId numérico único se ausente e salvar na entidade
    const charId = just.characterId || (Math.abs(String(just.id).split('').reduce((acc, char) => {
      acc = ((acc << 5) - acc) + char.charCodeAt(0);
      return acc & acc;
    }, 0)) % 10000 + 7000);

    if (!just.characterId) just.characterId = charId;
    if (!(just as any).titleId) (just as any).titleId = TITLE_IDS.TITLE_STF_JUSTICE;

    const isPres = just.characterId === 1017 || just.id === state.stf?.ministros[0]?.id || just.nome?.toLowerCase().includes('barroso');
    const finalTitleId = isPres ? TITLE_IDS.TITLE_STF_PRESIDENT : ((just as any).titleId || TITLE_IDS.TITLE_STF_JUSTICE);
    const finalCargo = isPres ? 'Presidente do STF' : (just.aposentado ? `Ministro Aposentado do STF` : `Ministro do STF (Indicado por ${just.indicadoPor})`);
    const finalFuncao = isPres ? 'Presidente da Suprema Corte e do Conselho Nacional de Justiça (CNJ)' : 'Ministro do Supremo Tribunal Federal e Guarda da Constituição';

    setDossierPolitician({
      ...just,
      id: String(just.id),
      characterId: charId,
      nome: just.nome,
      foto: just.foto,
      partido: 'STF',
      cargo: finalCargo,
      funcao: finalFuncao,
      idade: just.idade,
      anoNascimento: (just as any).anoNascimento,
      idadeInicial: (just as any).idadeInicial,
      biografia: just.biografia || `Ministro do Supremo Tribunal Federal de perfil ${just.perfil}.`,
      traits: currentTraits,
      titleId: finalTitleId,
      alinhamento: just.alinhamento,
      lealdade: just.alinhamento,
      perfil: just.perfil,
      indicadoPor: just.indicadoPor,
      aposentado: just.aposentado
    });
    setIsDossierOpen(true);
  };

  React.useEffect(() => {
    if (autoOpenNomination) {
      setIsNominationModalOpen(true);
    }
  }, [autoOpenNomination]);

  const judicializedLaws = (state.leis || []).filter(
    l => l.status === 'judicializada_stf' || (l.judicializada && (l.mesesRestantesSTF || 0) > 0)
  );

  const judgedLaws = (state.leis || []).filter(l => l.plenarioVotacaoSTF !== undefined);

  const eligibleForJudicialization = (state.leis || []).filter(
    l => (l.status === 'vetada' || l.status === 'aprovada' || l.status === 'aguardando_sancao') && !l.judicializada
  );

  const vagasAbertas = state.stf.vagasAbertas ?? Math.max(0, 11 - state.stf.ministros.length);
  const processoEmAndamento = state.stf.processoIndicacao;
  const aposentados = state.stf.ministrosAposentados || [];

  const handleRetireVoluntarily = (just: STFJustice) => {
    sound.playClick();
    const res = retireJusticeVoluntarily(state, just.id);
    if (res.success && onUpdateState) {
      onUpdateState(res.state);
      setFeedbackMessage(res.message);
      setTimeout(() => setFeedbackMessage(null), 5000);
    } else {
      setFeedbackMessage(res.message);
      setTimeout(() => setFeedbackMessage(null), 5000);
    }
  };

  const handleOpenNominationWithJurist = (jurist: Jurist) => {
    setSelectedJuristForNomination(jurist);
    setIsNominationModalOpen(true);
  };

  // Helper styles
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

  return (
    <div className="space-y-6">
      {/* Header Banner */}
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
              <Scale size={22} />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-serif font-black uppercase tracking-wider text-amber-100">
                Supremo Tribunal Federal & Guardião Constitucional
              </h1>
              <p className="text-[11px] font-serif text-amber-300/75 mt-0.5 max-w-2xl">
                Guardião da Constituição de 1988 (Art. 101 e 102). O Presidente indica os Ministros com aprovação por maioria absoluta do Senado Federal (41 votos) após sabatina na CCJ. Aposentadoria compulsória automática aos 75 anos.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap shrink-0">
          {/* Clima Institucional */}
          <div 
            style={subCardStyle}
            className="px-3.5 py-1.5 rounded-lg text-center"
          >
            <span className="text-[10px] text-amber-300/80 block font-serif uppercase tracking-wider">Clima Institucional</span>
            <strong className={`font-mono text-sm font-black ${
              state.stf.climaHarmonia >= 70 ? 'text-amber-200' :
              state.stf.climaHarmonia >= 45 ? 'text-amber-300' : 'text-rose-300'
            }`}>
              {state.stf.climaHarmonia}%
            </strong>
          </div>

          <button
            onClick={() => {
              sound.playClick();
              setIsJuristasModalOpen(true);
            }}
            style={btnWoodGoldStyle}
            className="px-3.5 py-2 rounded-lg text-amber-100 font-serif font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 hover:brightness-115 active:scale-95 transition-all cursor-pointer"
          >
            <BookOpen size={14} className="text-amber-300" />
            <span>Banco de Juristas ({(state.bancoJuristas || JURISTAS_DATABASE).length})</span>
          </button>

          <button
            onClick={() => {
              sound.playClick();
              onHarmonizeSTF();
            }}
            style={btnWoodGoldStyle}
            className="px-3.5 py-2 rounded-lg text-amber-100 font-serif font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 hover:brightness-115 active:scale-95 transition-all cursor-pointer"
          >
            <Sparkles size={14} className="text-amber-300" />
            <span>Jantar Institucional (+15%)</span>
          </button>
        </div>
      </div>

      {/* Mensagem de Feedback */}
      {feedbackMessage && (
        <div 
          style={{
            background: 'linear-gradient(180deg, #3d2212 0%, #201006 100%)',
            border: '1.5px solid #ffd700'
          }}
          className="p-3.5 rounded-xl text-amber-200 text-xs flex items-center gap-3 shadow-md font-serif font-bold"
        >
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
          <span>{feedbackMessage}</span>
        </div>
      )}

      {/* BANNER DE VAGA ABERTA OU PROCESSO DE INDICAÇÃO EM ANDAMENTO */}
      {(vagasAbertas > 0 || processoEmAndamento) && (
        <div 
          style={{
            background: 'linear-gradient(180deg, #3a2012 0%, #201107 50%, #120703 100%)',
            border: '2px solid #ffd700',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.9), inset 0 1px 0 rgba(255, 235, 160, 0.25)'
          }}
          className="rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3.5">
            <div 
              style={{
                background: 'linear-gradient(180deg, #5c351b 0%, #2f1709 100%)',
                border: '1.5px solid #d4af37'
              }}
              className="p-3 rounded-xl text-amber-300 shrink-0"
            >
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span 
                  style={{
                    background: '#1d0e06',
                    border: '1px solid #d4af37'
                  }}
                  className="text-[10px] text-amber-300 font-serif font-black uppercase px-2 py-0.5 rounded"
                >
                  {processoEmAndamento ? 'Rito Constitucional em Andamento' : 'Vaga Aberta no STF'}
                </span>
                <span className="text-[10px] text-amber-300/70 font-mono">Art. 101 da CRFB/88</span>
              </div>
              <h3 className="text-sm sm:text-base font-serif font-black text-amber-100 mt-1">
                {processoEmAndamento
                  ? `Indicação de ${processoEmAndamento.jurista.nome} em tramitação no Senado Federal`
                  : `Há ${vagasAbertas} vaga(s) constitucional(is) aberta(s) no Supremo Tribunal Federal!`}
              </h3>
              <p className="text-xs text-amber-200/80 font-serif mt-0.5">
                {processoEmAndamento
                  ? `Etapa Atual: ${processoEmAndamento.etapaAtual === 'sabatina_ccj' ? 'Sabatina na CCJ' : processoEmAndamento.etapaAtual === 'articulacao_plenario' ? 'Articulação Política' : 'Votação no Plenário'}`
                  : 'O Presidente da República deve indicar um jurista de notável saber jurídico e reputação ilibada para sabatina no Senado.'}
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              sound.playClick();
              setIsNominationModalOpen(true);
            }}
            style={btnWoodGoldStyle}
            className="px-4 py-2.5 rounded-xl text-amber-100 font-serif font-black text-xs uppercase tracking-wider flex items-center gap-2 hover:brightness-115 active:scale-95 transition-all cursor-pointer shrink-0"
          >
            <UserPlus size={15} className="text-amber-300" />
            <span>{processoEmAndamento ? 'Continuar Processo de Indicação' : 'Iniciar Indicação & Sabatina'}</span>
          </button>
        </div>
      )}

      {/* SEÇÃO 1: Fila de Processos Judicializados no STF (Tramitação do D20) */}
      <div 
        style={cardStyle}
        className="rounded-xl p-4 sm:p-5 space-y-4"
      >
        <div className="flex items-center justify-between border-b border-amber-900/40 pb-3">
          <div className="flex items-center gap-2">
            <Dices className="text-amber-400" size={18} />
            <h2 className="font-serif font-bold text-amber-100 text-sm sm:text-base uppercase tracking-wider">
              Ações em Tramitação no STF (Contagem do D20)
            </h2>
          </div>
          <span 
            style={{
              background: '#1d0e06',
              border: '1px solid rgba(212, 175, 55, 0.4)'
            }}
            className="text-amber-200 text-xs px-2.5 py-0.5 rounded-full font-mono font-bold"
          >
            {judicializedLaws.length} Processo(s) Ativo(s)
          </span>
        </div>

        {judicializedLaws.length === 0 ? (
          <div 
            style={subCardStyle}
            className="p-6 rounded-xl text-center space-y-2"
          >
            <Scale className="mx-auto text-amber-400/50" size={30} />
            <p className="text-xs text-amber-200/70 font-serif">
              Nenhuma pauta está judicializada no STF no momento. Você pode judicializar projetos de lei vetados ou aprovados através das opções abaixo.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {judicializedLaws.map(law => {
              const autor = law.autorJudicializacao;
              const isOposicao = autor?.lado === 'oposicao';
              const isBase = autor?.lado === 'base';

              return (
                <div
                  key={law.id}
                  style={subCardStyle}
                  className="p-4 rounded-xl space-y-3 relative overflow-hidden"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-mono text-amber-400 uppercase font-bold">
                          {autor?.tipoAcao || 'ADI'} &bull; Art. 102, I, 'a' CF/88
                        </span>
                        {autor ? (
                          <span 
                            style={{
                              background: isOposicao ? '#2e1014' : '#142614',
                              border: isOposicao ? '1px solid #78262a' : '1px solid #2e592b',
                              color: isOposicao ? '#fca5a5' : '#86efac'
                            }}
                            className="text-[9px] px-1.5 py-0.5 rounded font-bold font-mono"
                          >
                            Autor: {autor.partidoSigla} ({isOposicao ? 'Oposição' : 'Base Aliada'})
                          </span>
                        ) : (
                          <span 
                            style={{
                              background: '#1a2318',
                              border: '1px solid #364e32',
                              color: '#a7f3d0'
                            }}
                            className="text-[9px] px-1.5 py-0.5 rounded font-bold font-mono"
                          >
                            Autor: Advocacia-Geral da União (AGU)
                          </span>
                        )}
                      </div>
                      <h3 className="font-serif font-bold text-amber-100 text-xs sm:text-sm mt-1">{law.titulo}</h3>
                    </div>

                    <div 
                      style={{
                        background: '#160b05',
                        border: '1.5px solid #d4af37'
                      }}
                      className="p-2 rounded-lg text-center shrink-0"
                    >
                      <span className="text-[9px] text-amber-300/80 block font-mono font-bold">DADO D20</span>
                      <strong className="text-amber-300 font-mono text-sm">{law.d20Rolado}</strong>
                    </div>
                  </div>

                  {/* Alerta de Liminar Suspensa */}
                  {law.liminarConcedida && (
                    <div 
                      style={{
                        background: '#2b160b',
                        border: '1px solid #ffd700'
                      }}
                      className="p-2 rounded text-[11px] text-amber-200 font-serif flex items-start gap-1.5"
                    >
                      <Scale size={14} className="text-amber-400 shrink-0 mt-0.5" />
                      <span>
                        <strong>Medida Cautelar Deferida:</strong> Eficácia suspensa monocraticamente pelo Relator até a deliberação do Plenário de 11 Ministros.
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-1 border-t border-amber-900/40 text-xs font-serif">
                    <div className="flex items-center gap-1.5 text-amber-300/80">
                      <Clock size={13} className="text-amber-400" />
                      <span>Tempo Restante:</span>
                    </div>
                    <strong className="font-mono text-amber-300 font-bold">
                      {law.mesesRestantesSTF} mês(es)
                    </strong>
                  </div>

                  <p 
                    style={{
                      background: '#160b05',
                      border: '1px solid rgba(212, 175, 55, 0.2)'
                    }}
                    className="text-[11px] text-amber-200/80 p-2.5 rounded font-serif"
                  >
                    <strong className="text-amber-400 block text-[10px] uppercase font-mono mb-0.5">Tese Constitucional Alegada:</strong>
                    {autor?.motivo || law.motivoVeto || 'Aguardando pauta do Relator para deliberação do Plenário de 11 Ministros.'}
                  </p>

                  <div className="text-[10px] font-mono text-amber-400/80 flex items-center justify-between">
                    <span>
                      {isOposicao
                        ? '⚡ Risco: 6+ votos SIM anulam a lei e impõem revés ao Planalto.'
                        : (isBase
                          ? '🛡️ Defesa: 6+ votos SIM anulam imposição do Congresso.'
                          : '⚖️ Julgamento de constitucionalidade da matéria.')}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Option to Judicialize eligible bills */}
        {eligibleForJudicialization.length > 0 && onJudicializeLaw && (
          <div className="pt-3 border-t border-amber-900/40 space-y-2">
            <span className="text-xs text-amber-300/90 font-serif font-bold block">
              Judicializar Outras Pautas Vetadas/Aprovadas no STF:
            </span>
            <div className="flex flex-wrap gap-2">
              {eligibleForJudicialization.map(law => (
                <button
                  key={law.id}
                  onClick={() => {
                    sound.playClick();
                    onJudicializeLaw(law.id);
                  }}
                  style={btnWoodGoldStyle}
                  className="px-3 py-1.5 rounded-lg text-amber-100 text-xs font-serif font-bold transition-all cursor-pointer flex items-center gap-1.5 hover:brightness-115 active:scale-95"
                >
                  <Scale size={13} className="text-amber-400" />
                  <span>Judicializar "{law.titulo.substring(0, 30)}..."</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* SEÇÃO ESPECIAL: Denúncias Criminais da PGR em Julgamento no STF */}
      {(() => {
        const denunciasSTF = [
          ...(state.inqueritosMPF || []),
          ...(state.historicoInqueritosMPF || [])
        ].filter(inq => 
          inq.status === 'denuncia_enviada_stf' ||
          inq.status === 'julgado_condenado' ||
          inq.status === 'julgado_absolvido'
        ).reduce((acc, current) => {
          const x = acc.find(item => item.id === current.id);
          if (!x) return acc.concat([current]);
          return acc;
        }, [] as typeof state.inqueritosMPF);

        if (!denunciasSTF || denunciasSTF.length === 0) return null;

        return (
          <div 
            style={{
              background: 'linear-gradient(180deg, #30160d 0%, #1c0a05 100%)',
              border: '1.5px solid rgba(212, 175, 55, 0.45)',
              boxShadow: '0 6px 18px rgba(0, 0, 0, 0.8)'
            }}
            className="rounded-xl p-4 sm:p-5 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-amber-900/40 pb-3">
              <div className="flex items-center gap-2">
                <Gavel className="text-amber-400" size={20} />
                <div>
                  <h2 className="font-serif font-bold text-amber-100 text-sm sm:text-base uppercase tracking-wider">
                    Denúncias Criminais da PGR Remetidas ao Plenário do STF
                  </h2>
                  <p className="text-[11px] font-serif text-amber-300/70">
                    Ações penais contra autoridades com foro por prerrogativa de função. Processos remetidos pela PGR após a conclusão dos inquéritos.
                  </p>
                </div>
              </div>
              <span 
                style={{
                  background: '#241006',
                  border: '1px solid rgba(212, 175, 55, 0.4)'
                }}
                className="text-amber-200 text-xs px-2.5 py-0.5 rounded-full font-mono font-bold"
              >
                {denunciasSTF.length} Ação(ões) no STF
              </span>
            </div>

            <div className="space-y-3">
              {denunciasSTF.map(inq => (
                <div 
                  key={inq.id}
                  style={subCardStyle}
                  className="p-4 rounded-xl space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-amber-900/40 pb-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span 
                        style={{
                          background: inq.status === 'julgado_condenado' ? '#330f14' : inq.status === 'julgado_absolvido' ? '#142914' : '#2b160b',
                          border: inq.status === 'julgado_condenado' ? '1px solid #78262a' : inq.status === 'julgado_absolvido' ? '1px solid #2e592b' : '1px solid #d4af37',
                          color: inq.status === 'julgado_condenado' ? '#fca5a5' : inq.status === 'julgado_absolvido' ? '#86efac' : '#ffd700'
                        }}
                        className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded"
                      >
                        {inq.status === 'denuncia_enviada_stf' ? '⚖️ Em Pauta no Plenário' :
                         inq.status === 'julgado_condenado' ? '🚨 Condenado & Cassado' : '⚠️ Absolvido'}
                      </span>
                      <strong className="text-amber-100 text-xs sm:text-sm font-serif">
                        {inq.ministroNome} ({inq.ministerioNome})
                      </strong>
                      {inq.partidoSigla && (
                        <span 
                          style={{
                            background: '#1d0e06',
                            border: '1px solid rgba(212, 175, 55, 0.35)'
                          }}
                          className="text-[10px] px-1.5 py-0.2 rounded text-amber-300 font-mono"
                        >
                          {inq.partidoSigla}
                        </span>
                      )}
                    </div>

                    <span className="text-[11px] font-mono text-amber-300/80">
                      Montante sob Suspeita: <strong className="text-amber-300 font-bold">R$ {inq.valorTotalDesviadoMi} Mi</strong>
                    </span>
                  </div>

                  <p className="text-xs text-amber-200/80 font-serif leading-relaxed">{inq.faseDescricao}</p>

                  {/* Beneficiários Descobertos */}
                  {inq.nomesDeputadosBeneficiados && inq.nomesDeputadosBeneficiados.length > 0 && (
                    <div className="pt-2 border-t border-amber-900/40">
                      <span className="text-[11px] text-amber-300 font-serif font-bold block mb-1">
                        Parlamentares Envolvidos na Denúncia:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {inq.nomesDeputadosBeneficiados.map((dep, dIdx) => (
                          <span
                            key={dIdx}
                            style={{
                              background: '#2b1409',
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

                  {/* Plenário do STF: Votação dos 11 Ministros */}
                  {inq.votosSTF && (
                    <div 
                      style={{
                        background: '#160b05',
                        border: '1px solid rgba(212, 175, 55, 0.3)'
                      }}
                      className="p-3 rounded-lg space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between border-b border-amber-900/40 pb-1.5 font-serif">
                        <span className="font-bold text-amber-200 flex items-center gap-1.5">
                          <Vote size={14} className="text-amber-400" /> Votação do Plenário de 11 Ministros
                        </span>
                        <span className="font-mono font-bold text-amber-300">
                          {inq.votosSTF.condena} Condenações &bull; {inq.votosSTF.absolve} Absolvições
                        </span>
                      </div>
                      
                      <div className="space-y-1 max-h-28 overflow-y-auto pr-1">
                        {inq.votosSTF.detalhes.map((v, vIdx) => (
                          <div key={vIdx} className="flex items-center justify-between text-[11px] font-serif">
                            <span className="text-amber-200/90">{v.ministroNome}:</span>
                            <span className={`font-mono font-bold ${v.voto === 'condena' ? 'text-rose-400' : 'text-emerald-400'}`}>
                              {v.voto === 'condena' ? '🔴 CONDENA' : '🟢 ABSOLVE'}
                            </span>
                          </div>
                        ))}
                      </div>

                      {inq.status === 'julgado_condenado' ? (
                        <div className="text-[11px] text-rose-300 font-serif font-bold pt-1 border-t border-amber-900/40">
                          🚨 VEREDITO DO SUPREMO: Formada maioria de {inq.votosSTF.condena} votos pela condenação (mínimo de 6). Perda sumária do cargo público e cassação de mandatos determinada!
                        </div>
                      ) : inq.status === 'julgado_absolvido' ? (
                        <div className="text-[11px] text-amber-300 font-serif font-bold pt-1 border-t border-amber-900/40">
                          ⚠️ VEREDITO DO SUPREMO: Absolvido por não atingir a maioria de 6 votos ({inq.votosSTF.condena} Condenações x {inq.votosSTF.absolve} Absolvições). Recebem a marca de [Acusado de Roubo].
                        </div>
                      ) : (
                        <div className="text-[11px] text-amber-300/90 font-serif font-bold pt-1 border-t border-amber-900/40">
                          ⚖️ EM JULGAMENTO NO PLENÁRIO: Processo em votação pelos 11 Ministros (Exige maioria de 6 votos para cassação).
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {/* SEÇÃO 2: Os 11 Ministros do STF & Audiências Individuais no Planalto */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif font-bold text-amber-100 text-base uppercase tracking-wider flex items-center gap-2">
              <Users size={18} className="text-amber-400" />
              Plenário do STF: {state.stf.ministros.length}/11 Ministros Ativos
            </h2>
            <p className="text-xs text-amber-200/70 font-serif mt-0.5">
              Cada Ministro vota conforme seu perfil e alinhamento com o Governo. Aposentadoria compulsória aos 75 anos (PEC da Bengala).
            </p>
          </div>

          {vagasAbertas > 0 && (
            <button
              onClick={() => {
                sound.playClick();
                setIsNominationModalOpen(true);
              }}
              style={btnWoodGoldStyle}
              className="px-3.5 py-1.5 rounded-lg text-amber-100 font-serif font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow cursor-pointer transition-all hover:brightness-115 active:scale-95"
            >
              <UserPlus size={14} className="text-amber-300" />
              <span>Preencher {vagasAbertas} Vaga(s)</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {state.stf.ministros.map((just) => {
            const anosAte75 = 75 - just.idade;
            const isQuaseAposentando = anosAte75 <= 5;
            const isElegivelVoluntaria = just.idade >= 65;

            return (
              <div
                key={just.id}
                style={cardStyle}
                className="rounded-xl p-4 space-y-3 hover:border-amber-400 transition-all duration-200 flex flex-col justify-between group"
              >
                <div 
                  onClick={() => openDossier(just)}
                  className="space-y-3 cursor-pointer"
                  title="Clique para abrir o Dossiê do Ministro"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <Avatar src={just.foto} name={just.nome} className="w-12 h-12 rounded-xl border border-amber-700/60 group-hover:scale-105 transition-transform duration-200" />
                      <div>
                        <h3 className="font-serif font-bold text-amber-100 text-xs sm:text-sm flex items-center gap-1 flex-wrap">
                          <span>{just.nome}</span>
                          {state.debugMode && <DebugBadge id={just.characterId || just.id} />}
                        </h3>
                        <span className="text-[10px] text-amber-300/70 block font-mono">
                          {just.idade} anos &bull; Indicado por {just.indicadoPor}
                        </span>
                      </div>
                    </div>

                    <span 
                      style={{
                        background: '#1d0e06',
                        border: '1px solid rgba(212, 175, 55, 0.45)'
                      }}
                      className="text-[10px] uppercase font-mono px-2 py-0.5 rounded font-bold text-amber-300"
                    >
                      {just.perfil}
                    </span>
                  </div>

                  {/* Indicador de Aposentadoria Compulsória aos 75 anos */}
                  <div 
                    style={{
                      background: '#180c05',
                      border: '1px solid rgba(212, 175, 55, 0.25)'
                    }}
                    className="p-2.5 rounded-lg space-y-1"
                  >
                    <div className="flex items-center justify-between text-[11px] font-serif">
                      <span className="text-amber-200/80">Aposentadoria Compulsória:</span>
                      <span className={`font-mono font-bold ${isQuaseAposentando ? 'text-amber-300' : 'text-amber-400/80'}`}>
                        {anosAte75 > 0 ? `Em ${anosAte75} ano(s) (aos 75)` : 'Imediata'}
                      </span>
                    </div>
                    <div className="w-full bg-[#100602] h-1.5 rounded-full overflow-hidden border border-amber-900/40">
                      <div
                        className={`h-full rounded-full transition-all ${just.idade >= 73 ? 'bg-rose-500' : just.idade >= 70 ? 'bg-amber-500' : 'bg-amber-600'}`}
                        style={{ width: `${Math.min(100, ((just.idade - 35) / 40) * 100)}%` }}
                      />
                    </div>
                  </div>

                  <div className="pt-2 border-t border-amber-900/40 flex items-center justify-between text-xs font-serif">
                    <span className="text-amber-200/80">Opinião / Alinhamento:</span>
                    <strong className={`font-mono text-sm font-black ${
                      just.alinhamento >= 70 ? 'text-emerald-300' :
                      just.alinhamento >= 45 ? 'text-amber-300' : 'text-rose-300'
                    }`}>
                      {just.alinhamento}%
                    </strong>
                  </div>
                </div>

                <div className="space-y-2 mt-2">
                  <button
                    onClick={() => {
                      sound.playClick();
                      setSelectedJusticeForAudience(just);
                    }}
                    style={btnWoodGoldStyle}
                    className="w-full py-2 rounded-lg text-amber-100 font-serif font-bold text-xs uppercase tracking-wider shadow cursor-pointer transition-all flex items-center justify-center gap-1.5 hover:brightness-115 active:scale-95"
                  >
                    <MessageSquare size={13} className="text-amber-300" />
                    <span>Agendar Audiência no Planalto</span>
                  </button>

                  {isElegivelVoluntaria && (
                    <button
                      onClick={() => handleRetireVoluntarily(just)}
                      style={{
                        background: '#1b0d06',
                        border: '1px solid rgba(212, 175, 55, 0.3)'
                      }}
                      className="w-full py-1.5 rounded-lg text-amber-300/80 hover:text-amber-100 text-[11px] font-serif transition-colors cursor-pointer flex items-center justify-center gap-1"
                    >
                      <span>Negociar Aposentadoria Voluntária ({just.idade} anos)</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SEÇÃO 3: Galeria de Ministros Aposentados do STF */}
      {aposentados.length > 0 && (
        <div 
          style={cardStyle}
          className="rounded-xl p-4 sm:p-5 space-y-4"
        >
          <div className="flex items-center gap-2 border-b border-amber-900/40 pb-3">
            <History className="text-amber-400" size={18} />
            <div>
              <h2 className="font-serif font-bold text-amber-100 text-sm sm:text-base uppercase tracking-wider">
                Galeria de Ministros Aposentados do STF
              </h2>
              <p className="text-[11px] font-serif text-amber-300/70">
                Histórico de magistrados que cumpriram seu dever constitucional e deixaram o Pleno da Corte.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {aposentados.map((ap, idx) => (
              <div 
                key={idx} 
                onClick={() => openDossier(ap)}
                style={subCardStyle}
                className="p-3.5 rounded-xl flex items-center gap-3 cursor-pointer hover:border-amber-400 transition-all duration-200 group"
                title="Clique para abrir o Dossiê do Ministro Aposentado"
              >
                <Avatar src={ap.foto} name={ap.nome} className="w-10 h-10 rounded-xl opacity-75 grayscale group-hover:scale-105 transition-transform duration-200 border border-amber-900/50" />
                <div className="flex-1 min-w-0">
                  <h4 className="font-serif font-bold text-amber-100 text-xs truncate">{ap.nome}</h4>
                  <span className="text-[10px] text-amber-300/70 block font-mono">
                    Aposentadoria: {ap.dataAposentadoria?.motivo === 'compulsoria_75' ? 'Compulsória (75 anos)' : 'Voluntária'}
                  </span>
                  <span className="text-[10px] text-amber-400/80 font-mono block">
                    Mês {ap.dataAposentadoria?.mes}, Ano {ap.dataAposentadoria?.ano}
                  </span>
                  {ap.retornouAoBanco ? (
                    <span 
                      style={{
                        background: '#162b16',
                        border: '1px solid #365e34',
                        color: '#86efac'
                      }}
                      className="inline-flex items-center gap-1 text-[9px] font-mono font-bold mt-1 px-1.5 py-0.5 rounded"
                    >
                      🔄 No Banco de Juristas (50 anos)
                    </span>
                  ) : (
                    <span 
                      style={{
                        background: '#24140a',
                        border: '1px solid rgba(212, 175, 55, 0.35)',
                        color: '#fde68a'
                      }}
                      className="inline-flex items-center gap-1 text-[9px] font-mono mt-1 px-1.5 py-0.5 rounded"
                    >
                      ⏳ Volta ao Banco no Ano Seguinte
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SEÇÃO 4: Histórico de Sentenças do Plenário do STF (11 Votos) */}
      {judgedLaws.length > 0 && (
        <div 
          style={cardStyle}
          className="rounded-xl p-4 sm:p-5 space-y-4"
        >
          <div className="flex items-center gap-2 border-b border-amber-900/40 pb-3">
            <Gavel className="text-amber-400" size={18} />
            <h2 className="font-serif font-bold text-amber-100 text-sm sm:text-base uppercase tracking-wider">
              Histórico de Sentenças do Plenário (11 Votos)
            </h2>
          </div>

          <div className="space-y-3">
            {judgedLaws.map(law => {
              const res = law.plenarioVotacaoSTF!;
              const autor = law.autorJudicializacao;
              const isOposicao = autor?.lado === 'oposicao';
              const isBase = autor?.lado === 'base';

              let badgeText = '';
              let badgeBg = '#261208';
              let badgeBorder = '1px solid #d4af37';
              let badgeColor = '#ffd700';

              if (isOposicao) {
                if (res.resultado === 'procedente') {
                  badgeText = 'PROCEDENTE (Lei Anulada / Derrota do Planalto)';
                  badgeBg = '#331015';
                  badgeBorder = '1px solid #842e34';
                  badgeColor = '#fca5a5';
                } else {
                  badgeText = 'IMPROCEDENTE (Lei Declarada Constitucional / Vitória do Planalto)';
                  badgeBg = '#162e18';
                  badgeBorder = '1px solid #36633b';
                  badgeColor = '#86efac';
                }
              } else if (isBase) {
                if (res.resultado === 'procedente') {
                  badgeText = 'PROCEDENTE (Promulgação do Congresso Anulada / Vitória do Planalto)';
                  badgeBg = '#162e18';
                  badgeBorder = '1px solid #36633b';
                  badgeColor = '#86efac';
                } else {
                  badgeText = 'IMPROCEDENTE (Lei do Congresso Mantida / Derrota do Planalto)';
                  badgeBg = '#331015';
                  badgeBorder = '1px solid #842e34';
                  badgeColor = '#fca5a5';
                }
              } else {
                if (res.resultado === 'procedente') {
                  badgeText = 'PROCEDENTE (Vitória do Planalto)';
                  badgeBg = '#162e18';
                  badgeBorder = '1px solid #36633b';
                  badgeColor = '#86efac';
                } else {
                  badgeText = 'IMPROCEDENTE (Mantido Congresso)';
                  badgeBg = '#331015';
                  badgeBorder = '1px solid #842e34';
                  badgeColor = '#fca5a5';
                }
              }

              const isExpanded = expandedLawId === law.id;

              return (
                <div 
                  key={law.id} 
                  style={subCardStyle}
                  className="p-4 rounded-xl space-y-3 text-xs transition-all"
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
                        <span className="text-[10px] font-mono text-amber-400 font-bold uppercase">
                          {autor?.tipoAcao || 'ADI'}
                        </span>
                        {autor && (
                          <span 
                            style={{
                              background: '#1d0e06',
                              border: '1px solid rgba(212, 175, 55, 0.3)'
                            }}
                            className="text-[9px] font-mono px-1.5 py-0.5 rounded text-amber-200"
                          >
                            Autor: {autor.partidoSigla} ({isOposicao ? 'Oposição' : 'Base'})
                          </span>
                        )}
                      </div>
                      <strong className="text-amber-100 font-serif font-bold text-sm">{law.titulo}</strong>
                    </div>
                    <span 
                      style={{
                        background: badgeBg,
                        border: badgeBorder,
                        color: badgeColor
                      }}
                      className="px-2 py-0.5 rounded font-mono font-bold text-[10px] sm:text-[11px]"
                    >
                      {badgeText}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 text-amber-300/75 font-mono flex-wrap border-t border-amber-900/40 pt-2">
                    <span>Placar Final: <strong className="text-amber-100">{res.placarSim} SIM</strong> x <strong className="text-amber-100">{res.placarNao} NÃO</strong> &bull; Julgado no Mês {res.mesJulgamento}, Ano {res.anoJulgamento}</span>

                    <button
                      onClick={() => {
                        sound.playClick();
                        setExpandedLawId(isExpanded ? null : law.id);
                      }}
                      className="text-amber-400 hover:text-amber-300 font-bold font-serif text-xs underline cursor-pointer flex items-center gap-1"
                    >
                      <Vote size={13} />
                      <span>{isExpanded ? 'Ocultar Votos dos 11 Ministros' : 'Ver Acórdão & Votos dos 11 Ministros'}</span>
                    </button>
                  </div>

                  {/* Detalhes dos 11 Votos do Plenário */}
                  {isExpanded && res.detalhesVotos && (
                    <div 
                      style={{
                        background: '#160b05',
                        border: '1px solid rgba(212, 175, 55, 0.3)'
                      }}
                      className="pt-2 space-y-2 p-3 rounded-lg mt-2 font-serif"
                    >
                      <div className="flex items-center justify-between border-b border-amber-900/40 pb-1.5 text-[11px] text-amber-300/80 font-bold">
                        <span>Fundamentação Constitucional & Voto Individual (3 Pilares: Aprovação, Relação e Ideologia)</span>
                        <span className="font-mono">{res.detalhesVotos.length} Ministros</span>
                      </div>

                      <div className="space-y-2 max-h-64 overflow-y-auto pr-1 scrollbar-thin">
                        {res.detalhesVotos.map((v, vIdx) => {
                          const isSim = v.voto === 'sim';
                          return (
                            <div 
                              key={vIdx} 
                              style={{
                                background: '#201007',
                                border: '1px solid rgba(212, 175, 55, 0.25)'
                              }}
                              className="p-2.5 rounded space-y-1"
                            >
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="font-serif font-bold text-amber-100">{v.ministroNome}</span>
                                <span 
                                  style={{
                                    background: isSim ? '#1b2e1b' : '#331215',
                                    border: isSim ? '1px solid #36633b' : '1px solid #842e34',
                                    color: isSim ? '#86efac' : '#fca5a5'
                                  }}
                                  className="font-mono font-bold px-1.5 py-0.5 rounded text-[10px]"
                                >
                                  {isSim ? '🟢 Voto SIM (Procedência)' : '🔴 Voto NÃO (Improcedência)'}
                                </span>
                              </div>
                              <p className="text-[11px] text-amber-200/80 leading-relaxed font-serif">
                                {v.justificativa}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Modal de Audiência com Ministro */}
      {selectedJusticeForAudience && (
        <MinisterAudienceModal
          just={selectedJusticeForAudience}
          state={state}
          onClose={() => setSelectedJusticeForAudience(null)}
          onUpdateState={(newState) => {
            if (onUpdateState) {
              onUpdateState(newState);
            }
          }}
        />
      )}

      {/* Modal do Banco de Juristas */}
      <JuristasDatabaseModal
        isOpen={isJuristasModalOpen}
        onClose={() => setIsJuristasModalOpen(false)}
        onSelectForSTF={handleOpenNominationWithJurist}
        vagasSTF={vagasAbertas}
        juristasList={state.bancoJuristas || JURISTAS_DATABASE}
      />

      {/* Modal de Indicação e Sabatina do STF */}
      <STFNominationModal
        isOpen={isNominationModalOpen}
        onClose={() => {
          setIsNominationModalOpen(false);
          setSelectedJuristForNomination(null);
          if (onCloseAutoOpen) onCloseAutoOpen();
        }}
        state={state}
        onUpdateState={(newState) => {
          if (onUpdateState) {
            onUpdateState(newState);
          }
        }}
        preSelectedJurist={selectedJuristForNomination}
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
