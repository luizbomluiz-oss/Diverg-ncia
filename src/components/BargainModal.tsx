import React, { useState, useMemo } from 'react';
import { PoliticalParty, LawProject, Minister, GameState, BargainAgreement } from '../types';
import { sound } from '../utils/audio';
import confetti from 'canvas-confetti';
import { Avatar } from './Avatar';
import {
  Handshake,
  Users,
  Coins,
  Building2,
  FileEdit,
  Flame,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Sparkles,
  ShieldCheck,
  Award,
  Vote,
  Scale,
  X,
  ChevronRight,
  TrendingUp,
  Briefcase
} from 'lucide-react';

interface BargainModalProps {
  party: PoliticalParty;
  state: GameState;
  preselectedLawId?: string;
  onClose: () => void;
  onSealAgreement: (agreement: BargainAgreement) => void;
}

export const BargainModal: React.FC<BargainModalProps> = ({
  party,
  state,
  preselectedLawId,
  onClose,
  onSealAgreement
}) => {
  // Scope: Specific law or general governability
  const [scopeType, setScopeType] = useState<'lei_especifica' | 'governabilidade_geral'>(
    preselectedLawId ? 'lei_especifica' : 'lei_especifica'
  );
  const [selectedLawId, setSelectedLawId] = useState<string>(
    preselectedLawId || (state.leis.find(l => l.status === 'disponivel')?.id || state.leis[0]?.id || '')
  );

  // Bargain Levers
  const [emendaBi, setEmendaBi] = useState<number>(Math.min(3, Math.max(1, state.economia.orcamentoLivre)));
  const [selectedMinisterioPasta, setSelectedMinisterioPasta] = useState<string>('');
  const [concessaoTexto, setConcessaoTexto] = useState<boolean>(false);
  const [apoioEleitoral, setApoioEleitoral] = useState<boolean>(false);
  const [garantiaVeto, setGarantiaVeto] = useState<boolean>(false);

  // Negotiation Phase
  const [negotiationPhase, setNegotiationPhase] = useState<'deliberating' | 'success' | 'rejected'>('deliberating');
  const [rejectionReason, setRejectionReason] = useState<string>('');

  const selectedLaw = state.leis.find(l => l.id === selectedLawId);

  // Calculate Law Alignment Score with this Party (-100 to +100)
  const lawAlignmentScore = useMemo(() => {
    if (scopeType === 'governabilidade_geral' || !selectedLaw) {
      return 0;
    }

    let score = 0;
    // Ideology match
    if (party.espectro.includes('esquerda')) {
      if (selectedLaw.id === 'aumento_real_salario_minimo' || selectedLaw.id === 'pec_fundeb_professores' || selectedLaw.id === 'isencao_ir_5k') score += 40;
      if (selectedLaw.id === 'marco_fiscal') score -= 15;
    } else if (party.espectro.includes('direita')) {
      if (selectedLaw.id === 'marco_fiscal' || selectedLaw.id === 'reforma_tributaria') score += 30;
      if (selectedLaw.id === 'isencao_ir_5k') score -= 25;
      if (selectedLaw.id === 'aumento_real_salario_minimo') score -= 20;
    } else {
      // Centro
      score += 15;
    }

    // Sector alignments
    if (selectedLaw.impactoGrupos) {
      Object.entries(selectedLaw.impactoGrupos).forEach(([grupo, impacto]) => {
        const partyAffinity = party.alinhamentoSetores[grupo as keyof typeof party.alinhamentoSetores] || 50;
        const weight = (partyAffinity - 50) / 50; // -1 to +1
        score += Number(impacto) * weight * 1.5;
      });
    }

    return Math.max(-80, Math.min(80, Math.round(score)));
  }, [party, selectedLaw, scopeType]);

  // Acceptance Probability Calculation
  const { acceptanceChance, breakdown } = useMemo(() => {
    // Base starting chance from party's position & baseline loyalty
    let base = 0;
    if (party.posicaoAtual === 'base') base = 45;
    else if (party.posicaoAtual === 'centrao') base = 25;
    else base = 10;

    // Party leader humor/opinion modifier
    const humorBonus = Math.round((party.humorPresidente || 0) * 0.25);

    // Law Alignment modifier (only if specific law)
    const lawModifier = scopeType === 'lei_especifica' ? Math.round(lawAlignmentScore * 0.5) : 0;

    // Multiplier from Congress Annual Budget
    const costMultiplier = state.custoBarganhaMultiplicador || 1.0;

    // Emendas bonus (adjusted by costMultiplier: higher budget in Congress = more expensive to sway votes)
    const effectiveEmendaBonusRate = 8 / costMultiplier;
    const emendasBonus = Math.round(emendaBi * effectiveEmendaBonusRate);

    // Ministry concession bonus (+40% or +55% if preferred)
    let ministerioBonus = 0;
    if (selectedMinisterioPasta) {
      const isPreferred = party.exigenciaMinisterio && party.exigenciaMinisterio.toLowerCase().includes(selectedMinisterioPasta.toLowerCase().slice(0, 8));
      ministerioBonus = isPreferred ? 50 : 35;
    }

    // Text Concession bonus
    const concessaoBonus = concessaoTexto ? 22 : 0;

    // Electoral alliance bonus
    const eleitoralBonus = apoioEleitoral ? 14 : 0;

    // Veto guarantee bonus
    const vetoBonus = garantiaVeto ? 10 : 0;

    const total = Math.max(5, Math.min(100, base + humorBonus + lawModifier + emendasBonus + ministerioBonus + concessaoBonus + eleitoralBonus + vetoBonus));

    return {
      acceptanceChance: total,
      breakdown: {
        base,
        humorBonus,
        lawModifier,
        emendasBonus,
        ministerioBonus,
        concessaoBonus,
        eleitoralBonus,
        vetoBonus
      }
    };
  }, [
    party,
    scopeType,
    lawAlignmentScore,
    emendaBi,
    selectedMinisterioPasta,
    concessaoTexto,
    apoioEleitoral,
    garantiaVeto
  ]);

  // Dynamic quote from Party President
  const dynamicQuote = useMemo(() => {
    const leader = party.presidentePartido || party.liderBancada;

    if (acceptanceChance >= 90) {
      return `"${leader}: Negócio fechado, Excelência! Com essa demonstração de respeito à força do ${party.sigla}, nossa bancada fechará questão e votará unida ao lado do Planalto."`;
    }
    if (acceptanceChance >= 70) {
      return `"${leader}: A proposta é bastante razoável. Atende as demandas essenciais das nossas bases. Posso levar à bancada e garanto a maioria esmagadora dos votos."`;
    }
    if (acceptanceChance >= 45) {
      return `"${leader}: Estamos avançando, Presidente. Mas alguns parlamentares da nossa bancada ainda resistem. Se puder reforçar as emendas ou oferecer espaço ministerial, garantimos o quórum."`;
    }
    if (acceptanceChance >= 25) {
      return `"${leader}: É uma oferta modesta para a envergadura do ${party.sigla}. O desgaste de votar essa pauta com o governo é alto demais para as nossas bases eleitorais."`;
    }
    return `"${leader}: Fora de cogitação, Presidente. Esta matéria vai de encontro aos princípios do ${party.sigla}. Sem concessões profundas ou ministérios estruturantes, não há conversa."`;
  }, [party, acceptanceChance]);

  // Handle Action
  const handleProposeDeal = () => {
    sound.playClick();
    
    // Dice roll vs acceptanceChance
    const roll = Math.random() * 100;
    const passed = roll <= acceptanceChance;

    if (passed) {
      sound.playVictory();
      setNegotiationPhase('success');
      try {
        confetti({
          particleCount: 80,
          spread: 60,
          origin: { y: 0.6 }
        });
      } catch {
        // ignore
      }
    } else {
      sound.playDefeat();
      setNegotiationPhase('rejected');
      if (acceptanceChance < 50) {
        setRejectionReason('A bancada avaliou que o custo político da matéria é superior aos incentivos oferecidos.');
      } else {
        setRejectionReason('Faltou pouco: alguns parlamentares dissidentes da bancada exigiram garantias adicionais.');
      }
    }
  };

  const handleConfirmSeal = () => {
    const pact: BargainAgreement = {
      id: `pact_${party.id}_${Date.now()}`,
      partidoId: party.id,
      partidoSigla: party.sigla,
      tipoPauta: scopeType,
      leiId: scopeType === 'lei_especifica' ? selectedLaw?.id : undefined,
      leiTitulo: scopeType === 'lei_especifica' ? selectedLaw?.titulo : 'Pacto de Governabilidade e Base Parlamentar',
      mesFirmado: state.mes,
      duracaoMeses: scopeType === 'lei_especifica' ? 6 : 12,
      emendasBi: emendaBi,
      ministerioCedido: selectedMinisterioPasta ? {
        ministerioId: selectedMinisterioPasta.toLowerCase().replace(/\s+/g, '_'),
        ministerioNome: selectedMinisterioPasta,
        ministroNome: `Indicado do ${party.sigla}`
      } : undefined,
      concessaoTexto,
      apoioEleitoral,
      garantiaVeto,
      votosGarantidos: party.deputados,
      lealdadeBonus: Math.round(acceptanceChance * 0.4),
      custoTotalBi: emendaBi,
      relatoAcordo: `Acordo formalizado com a bancada do ${party.sigla} (${party.deputados} deputados).`
    };

    onSealAgreement(pact);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="bg-[#0c101d] rounded-lg border-2 border-[#d4af37]/30 p-5 sm:p-7 max-w-4xl w-full shadow-2xl space-y-5 my-auto max-h-[92vh] overflow-y-auto">
        {/* Header with Close */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div 
              className="w-12 h-12 rounded-xl flex items-center justify-center font-bold text-white shadow-lg text-lg shrink-0"
              style={{ backgroundColor: party.cor }}
            >
              {party.sigla.slice(0, 3)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="stamp-official">🏛️ REUNIÃO DE PACTUAÇÃO DE BANCADA</span>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <h2 className="text-lg sm:text-xl font-bold font-serif tracking-wider uppercase text-slate-100">
                  Gabinete de Barganha &bull; {party.sigla}
                </h2>
                <span className={`text-[10px] px-2 py-0.5 rounded-sm font-mono font-bold uppercase border tracking-wider ${
                  party.posicaoAtual === 'base' ? 'bg-emerald-950/40 text-emerald-300 border-emerald-800/80' :
                  party.posicaoAtual === 'centrao' ? 'bg-amber-950/40 text-amber-300 border-amber-800/80' :
                  'bg-rose-950/40 text-rose-300 border-rose-800/80'
                }`}>
                  {party.posicaoAtual === 'base' ? 'Base Aliada' : party.posicaoAtual === 'centrao' ? 'Centrão' : 'Oposição'}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Audiência política com a cúpula do {party.nomeCompleto} &bull; {party.deputados} Deputados e {party.senadores} Senadores
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-md bg-[#060911]/80 text-[#d4af37] border border-[#d4af37]/30 hover:bg-[#d4af37]/10 transition cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Party Leader / Cacique Profile */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-8 flex items-start gap-3">
            <Avatar name={party.presidentePartido || party.liderBancada} fallbackIcon="🏛️" className="w-12 h-12 rounded-xl shrink-0" />
            <div className="space-y-1.5 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Presidente Nacional do Partido:</span>
                <strong className="text-sm text-slate-100">{party.presidentePartido || party.liderBancada}</strong>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {party.perfilPresidente || party.descricao}
              </p>
              
              {party.interessesEstrategicos && party.interessesEstrategicos.length > 0 && (
                <div className="pt-1 flex flex-wrap gap-1.5">
                  <span className="text-[10px] text-amber-400 font-semibold block mr-1">Interesses Centrais:</span>
                  {party.interessesEstrategicos.map((item, idx) => (
                    <span key={idx} className="text-[10px] bg-slate-900 px-2 py-0.5 rounded text-slate-300 border border-slate-800">
                      &bull; {item}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="md:col-span-4 bg-slate-900 p-3 rounded-xl border border-slate-800 text-center space-y-1">
            <span className="text-[10px] text-slate-400 block uppercase">Opinião sobre o Presidente</span>
            <div className="flex items-center justify-center gap-2">
              <span className="text-2xl">
                {(party.humorPresidente || 0) >= 20 ? '🤝' : (party.humorPresidente || 0) >= -10 ? '😐' : '⚡'}
              </span>
              <strong className={`font-mono text-base ${
                (party.humorPresidente || 0) >= 20 ? 'text-emerald-400' :
                (party.humorPresidente || 0) >= -10 ? 'text-amber-400' : 'text-rose-400'
              }`}>
                {(party.humorPresidente || 0) >= 0 ? `+${party.humorPresidente || 0}` : party.humorPresidente}%
              </strong>
            </div>
            <span className="text-[10px] text-slate-500 block">
              {(party.humorPresidente || 0) >= 20 ? 'Interlocução Favorável' : (party.humorPresidente || 0) >= -10 ? 'Relação Pragmática' : 'Relação Conflituosa'}
            </span>
          </div>
        </div>

        {negotiationPhase === 'deliberating' && (
          <>
            {/* Step 1: Choice of Negotiation Scope */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <Vote size={15} className="text-indigo-400" />
                  1. Escolha o Objeto da Negociação Política
                </h3>
                <div className="flex gap-2">
                  <button
                    onClick={() => setScopeType('lei_especifica')}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      scopeType === 'lei_especifica' ? 'bg-indigo-600 text-white' : 'bg-slate-950 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Votação de Lei / PEC
                  </button>
                  <button
                    onClick={() => setScopeType('governabilidade_geral')}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      scopeType === 'governabilidade_geral' ? 'bg-indigo-600 text-white' : 'bg-slate-950 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Governabilidade Geral
                  </button>
                </div>
              </div>

              {scopeType === 'lei_especifica' ? (
                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <label className="text-xs text-slate-300 font-medium">Selecione o Projeto de Lei ou PEC:</label>
                    <select
                      value={selectedLawId}
                      onChange={(e) => setSelectedLawId(e.target.value)}
                      className="bg-slate-900 text-slate-100 text-xs px-3 py-1.5 rounded-lg border border-slate-700 cursor-pointer max-w-md focus:border-indigo-500 outline-none"
                    >
                      {(state.leis || []).map(lei => (
                        <option key={lei.id} value={lei.id}>
                          [{lei.tipo}] {lei.titulo} ({lei.status})
                        </option>
                      ))}
                    </select>
                  </div>

                  {selectedLaw && (
                    <div className="pt-2 border-t border-slate-850 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                      <div className="text-slate-300">
                        <span className="text-slate-400 block text-[11px]">{selectedLaw.descricao}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-slate-400 text-[11px]">Afinidade da Pauta com o {party.sigla}:</span>
                        <span className={`px-2 py-0.5 rounded font-mono font-bold ${
                          lawAlignmentScore >= 20 ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' :
                          lawAlignmentScore >= -10 ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                          'bg-rose-950 text-rose-300 border border-rose-800'
                        }`}>
                          {lawAlignmentScore >= 0 ? `+${lawAlignmentScore}%` : `${lawAlignmentScore}%`}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs text-slate-300 space-y-1">
                  <strong className="text-indigo-300 block">Pacto de Estabilidade e Adesão à Base Aliada</strong>
                  <p className="text-slate-400">
                    Trazer formalmente a bancada do {party.sigla} para votar com o Planalto nas matérias ordinárias e blindar o governo contra CPIs e pedidos de impeachment.
                  </p>
                </div>
              )}
            </div>

            {/* Step 2: Bargaining Levers (Moedas de Troca) */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Coins size={15} className="text-amber-400" />
                2. Oferta de Moedas de Barganha & Cargos (Pacote de Negociação)
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* Lever 1: Emendas Orçamentárias */}
                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <Coins size={16} className="text-amber-400" />
                      <span className="text-xs font-bold text-slate-200">Emendas Parlamentares (RP9 / Pix)</span>
                    </div>
                    <span className="font-mono text-xs font-bold text-amber-300 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                      R$ {emendaBi} Bi
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-400">
                    Recursos carimbados do Orçamento Livre destinados às bases eleitorais dos {party.deputados} deputados.
                  </p>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setEmendaBi(prev => Math.max(0, prev - 1));
                      }}
                      className="w-6 h-6 rounded bg-slate-800 hover:bg-slate-750 text-[#d4af37] border border-amber-500/20 font-bold font-mono text-xs flex items-center justify-center shrink-0 cursor-pointer active:scale-95"
                    >-</button>
                    <input 
                      type="range"
                      min={0}
                      max={Math.min(12, Math.max(1, state.economia.orcamentoLivre))}
                      value={emendaBi}
                      onChange={(e) => setEmendaBi(Number(e.target.value))}
                      className="flex-1 accent-[#d4af37] bg-slate-950 h-1 rounded-lg border border-slate-800/80 cursor-pointer"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setEmendaBi(prev => Math.min(Math.min(12, Math.max(1, state.economia.orcamentoLivre)), prev + 1));
                      }}
                      className="w-6 h-6 rounded bg-slate-800 hover:bg-slate-750 text-[#d4af37] border border-amber-500/20 font-bold font-mono text-xs flex items-center justify-center shrink-0 cursor-pointer active:scale-95"
                    >+</button>
                    <span className="text-[10px] text-emerald-400 font-mono shrink-0">
                      +{breakdown.emendasBonus}% aceite
                    </span>
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-500">
                    <span>Custo Político: {(state.custoBarganhaMultiplicador || 1.0).toFixed(2)}x</span>
                    <span>Caixa do Partido: R$ {party.orcamentoPartidario || Math.round(party.deputados * 2.5)} Mi</span>
                  </div>
                </div>

                {/* Lever 2: Ministério / Cargo no 1º Escalão */}
                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <Building2 size={16} className="text-indigo-400" />
                      <span className="text-xs font-bold text-slate-200">Espaço Ministerial (1º Escalão)</span>
                    </div>
                    {party.exigenciaMinisterio && (
                      <span className="text-[9px] text-amber-300 bg-amber-950 px-1.5 py-0.5 rounded border border-amber-800">
                        Cobiçado: {party.exigenciaMinisterio.split('ou')[0]}
                      </span>
                    )}
                  </div>

                  <p className="text-[11px] text-slate-400">
                    Entregar pasta ministerial ao partido. Garante aliança estratégica de longo prazo.
                  </p>

                  <select
                    value={selectedMinisterioPasta}
                    onChange={(e) => setSelectedMinisterioPasta(e.target.value)}
                    className="w-full bg-slate-900 text-slate-100 text-xs px-2.5 py-1.5 rounded-lg border border-slate-700 cursor-pointer focus:border-indigo-500 outline-none"
                  >
                    <option value="">Nenhum ministério oferecido (+0%)</option>
                    <option value="Ministério das Cidades">Ministério das Cidades (+45% aceite)</option>
                    <option value="Ministério da Agricultura">Ministério da Agricultura (+50% aceite)</option>
                    <option value="Ministério dos Transportes">Ministério dos Transportes (+40% aceite)</option>
                    <option value="Ministério de Minas e Energia">Ministério de Minas e Energia (+45% aceite)</option>
                    <option value="Ministério da Integração Nacional">Ministério da Integração Nacional (+45% aceite)</option>
                    <option value="Ministério dos Portos e Aeroportos">Ministério dos Portos e Aeroportos (+40% aceite)</option>
                    <option value="Ministério do Turismo">Ministério do Turismo (+35% aceite)</option>
                    <option value="Ministério da Previdência Social">Ministério da Previdência Social (+40% aceite)</option>
                  </select>
                </div>

                {/* Lever 3: Concessão no Texto da Lei */}
                {scopeType === 'lei_especifica' && (
                  <label className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex items-start gap-2.5 cursor-pointer hover:border-slate-700 transition">
                    <input 
                      type="checkbox"
                      checked={concessaoTexto}
                      onChange={(e) => setConcessaoTexto(e.target.checked)}
                      className="mt-1 accent-indigo-500 w-4 h-4"
                    />
                    <div className="space-y-0.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                          <FileEdit size={14} className="text-cyan-400" />
                          Concessão / Emenda Supressiva no Texto
                        </span>
                        <span className="text-[10px] text-cyan-300 font-mono">+22% aceite</span>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        Aceitar desidratar ou flexibilizar dispositivos da lei para proteger setores representados pelo {party.sigla}.
                      </p>
                    </div>
                  </label>
                )}

                {/* Lever 4: Compromisso Eleitoral */}
                <label className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex items-start gap-2.5 cursor-pointer hover:border-slate-700 transition">
                  <input 
                    type="checkbox"
                    checked={apoioEleitoral}
                    onChange={(e) => setApoioEleitoral(e.target.checked)}
                    className="mt-1 accent-indigo-500 w-4 h-4"
                  />
                  <div className="space-y-0.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                        <Award size={14} className="text-amber-400" />
                        Pacto Eleitoral & Coligação Futura
                      </span>
                      <span className="text-[10px] text-amber-300 font-mono">+14% aceite</span>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Promessa de palanque presidencial conjunto e apoio a candidatos a governador e prefeito do partido.
                    </p>
                  </div>
                </label>

                {/* Lever 5: Garantia de Veto Presidencial */}
                <label className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex items-start gap-2.5 cursor-pointer hover:border-slate-700 transition">
                  <input 
                    type="checkbox"
                    checked={garantiaVeto}
                    onChange={(e) => setGarantiaVeto(e.target.checked)}
                    className="mt-1 accent-indigo-500 w-4 h-4"
                  />
                  <div className="space-y-0.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                        <ShieldCheck size={14} className="text-emerald-400" />
                        Garantia de Veto Presidencial Específico
                      </span>
                      <span className="text-[10px] text-emerald-300 font-mono">+10% aceite</span>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Compromisso de vetar trechos polêmicos da proposição que desagradem a bancada antes da promulgação.
                    </p>
                  </div>
                </label>
              </div>
            </div>

            {/* Negotiation Meter & Dynamic Speech */}
            <div className="bg-slate-950 p-4 rounded-xl border border-indigo-500/30 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-1.5">
                  <TrendingUp size={15} className="text-indigo-400" />
                  Probabilidade de Fechamento do Acordo
                </span>
                <span className={`text-sm font-mono font-black ${
                  acceptanceChance >= 85 ? 'text-emerald-400' :
                  acceptanceChance >= 60 ? 'text-amber-400' : 'text-rose-400'
                }`}>
                  {acceptanceChance}%
                </span>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-slate-900 rounded-full h-3 overflow-hidden p-0.5 border border-slate-800">
                <div 
                  className={`h-full rounded-full transition-all duration-300 ${
                    acceptanceChance >= 85 ? 'bg-emerald-500' :
                    acceptanceChance >= 60 ? 'bg-amber-400' : 'bg-rose-500'
                  }`}
                  style={{ width: `${acceptanceChance}%` }}
                />
              </div>

              {/* Dynamic Speech Bubble */}
              <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 text-xs text-slate-200 italic">
                {dynamicQuote}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-between pt-2">
              <button
                onClick={onClose}
                className="px-4 py-2.5 rounded-sm bg-[#060911]/80 hover:bg-slate-800 text-slate-300 border border-slate-700/60 uppercase tracking-wider text-xs font-semibold cursor-pointer transition-all"
              >
                Encerrar Audiência
              </button>

              <button
                disabled={state.economia.orcamentoLivre < emendaBi}
                onClick={handleProposeDeal}
                className="flex items-center gap-2 px-6 py-2.5 rounded-sm bg-gradient-to-r from-amber-700 via-amber-600 to-amber-700 hover:from-amber-600 hover:to-amber-500 text-slate-950 font-bold uppercase tracking-wider text-xs shadow-lg transition-all cursor-pointer border border-amber-400/40 active:scale-95 disabled:opacity-50"
              >
                <Handshake size={16} />
                <span>Selar Proposta de Barganha ({acceptanceChance}%)</span>
              </button>
            </div>
          </>
        )}

        {/* Success Screen */}
        {negotiationPhase === 'success' && (
          <div className="space-y-4 py-3 text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-950 border border-emerald-500/50 text-emerald-400 flex items-center justify-center mx-auto text-2xl shadow-xl animate-bounce">
              🤝
            </div>
            <div className="space-y-1">
              <h3 className="text-xl font-bold font-cinzel text-emerald-300">
                PACTO PARLAMENTAR FIRMADO COM SUCESSO!
              </h3>
              <p className="text-xs text-slate-300 max-w-md mx-auto">
                A cúpula do <strong>{party.sigla}</strong> aceitou os termos e fechou questão: os <strong>{party.deputados} deputados</strong> e <strong>{party.senadores} senadores</strong> votarão a favor no plenário!
              </p>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs text-left max-w-lg mx-auto space-y-1.5 text-slate-300">
              <div className="flex justify-between">
                <span className="text-slate-400">Emendas Empenhadas:</span>
                <strong className="text-amber-300 font-mono">R$ {emendaBi} Bi</strong>
              </div>
              {selectedMinisterioPasta && (
                <div className="flex justify-between">
                  <span className="text-slate-400">Ministério Concedido:</span>
                  <strong className="text-indigo-300">{selectedMinisterioPasta}</strong>
                </div>
              )}
              {concessaoTexto && (
                <div className="flex justify-between">
                  <span className="text-slate-400">Alteração do Texto:</span>
                  <strong className="text-cyan-300">Emendas Setoriais Acatadas</strong>
                </div>
              )}
              <div className="flex justify-between border-t border-slate-800 pt-1.5">
                <span className="text-slate-400">Bancada Fidelizada:</span>
                <strong className="text-emerald-400 font-mono">+{party.deputados} Votos no Plenário</strong>
              </div>
            </div>

            <button
              onClick={handleConfirmSeal}
              className="px-6 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg transition-all cursor-pointer"
            >
              Concluir Audiência e Retornar ao Congresso
            </button>
          </div>
        )}

        {/* Rejection Screen */}
        {negotiationPhase === 'rejected' && (
          <div className="space-y-4 py-3 text-center">
            <div className="w-16 h-16 rounded-full bg-rose-950 border border-rose-500/50 text-rose-400 flex items-center justify-center mx-auto text-2xl shadow-xl">
              ❌
            </div>
            <div className="space-y-1">
              <h3 className="text-xl font-bold font-cinzel text-rose-300">
                PROPOSTA REJEITADA PELA CÚPULA DO PARTIDO
              </h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                {rejectionReason}
              </p>
            </div>

            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => setNegotiationPhase('deliberating')}
                className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow cursor-pointer transition"
              >
                Melhorar a Oferta de Barganha
              </button>
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
              >
                Encerrar Audiência
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
