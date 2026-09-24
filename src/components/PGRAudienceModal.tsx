import React, { useState } from 'react';
import { GameState, PGRProfile } from '../types';
import { Avatar } from './Avatar';
import { sound } from '../utils/audio';
import { 
  Scale, 
  ShieldCheck, 
  MessageSquare, 
  Sparkles, 
  X, 
  CheckCircle2, 
  AlertTriangle,
  FileCheck,
  TrendingUp,
  Coins,
  ShieldAlert
} from 'lucide-react';

export type PGRAudienceStrategy = 
  | 'pacto_harmonia'
  | 'cautela_inqueritos'
  | 'foco_crime_organizado'
  | 'articulacao_stf'
  | 'recomposicao_orcamentaria';

interface PGRAudienceModalProps {
  isOpen: boolean;
  onClose: () => void;
  state: GameState;
  onUpdateState: (newState: GameState) => void;
  showToast: (msg: string) => void;
}

export const PGRAudienceModal: React.FC<PGRAudienceModalProps> = ({
  isOpen,
  onClose,
  state,
  onUpdateState,
  showToast
}) => {
  const [selectedStrategy, setSelectedStrategy] = useState<PGRAudienceStrategy>('pacto_harmonia');
  const [feedback, setFeedback] = useState<{
    titulo: string;
    mensagem: string;
    detalhes: string[];
  } | null>(null);

  if (!isOpen) return null;

  const pgr = state.pgr;
  const perfil = pgr.perfil;
  const acoesAtuais = state.acoesRestantes ?? 0;

  const getProfileDescription = (p: string) => {
    switch (p) {
      case 'governista':
        return 'Receptivo ao diálogo direto com o Poder Executivo e inclinado à estabilidade do governo.';
      case 'rigoroso':
        return 'Intransigente no combate a ilícitos. Reage mal a tentativas de desacelerar inquéritos.';
      case 'garantista':
        return 'Foco absoluto no devido processo legal, presunção de inocência e combate a abusos de autoridade.';
      case 'operacionista':
        return 'Prioriza grandes operações do MPF e protagonismo institucional no combate à corrupção.';
      case 'institucionalista':
        return 'Atua em estrita observância à autonomia constitucional do MPF e harmonia entre os Poderes.';
      case 'independente':
      default:
        return 'Atuação autônoma e equidistante dos interesses partidários e do Palácio do Planalto.';
    }
  };

  const getReactionPreview = (strat: PGRAudienceStrategy) => {
    switch (strat) {
      case 'pacto_harmonia':
        return {
          titulo: 'Pacto de Harmonia & Estabilidade',
          desc: 'Reafirma o compromisso com a independência dos Poderes e o diálogo republicano.',
          efeito: '+10% Alinhamento, +2% Popularidade do Governo',
          compatibilidade: 'Excelente receptividade em todos os perfis.',
          favoravel: true
        };
      case 'cautela_inqueritos':
        if (perfil === 'rigoroso' || perfil === 'operacionista') {
          return {
            titulo: 'Cautela em Inquéritos Sensíveis',
            desc: 'Pedir desaceleração ou cautela diante do risco de instabilidade política.',
            efeito: 'PGR pode reagir mal (-8% Alinhamento) e aumentar vigilância.',
            compatibilidade: '⚠️ Alto risco com o perfil do PGR!',
            favoravel: false
          };
        }
        return {
          titulo: 'Cautela em Inquéritos Sensíveis',
          desc: 'Alertar para vazamentos seletivos e solicitar rigor probatório antes de denúncias.',
          efeito: 'Reduz o ritmo de apurações ativas (-20% progresso) e +8% Alinhamento.',
          compatibilidade: 'Receptivo para o perfil Garantista / Governista.',
          favoravel: true
        };
      case 'foco_crime_organizado':
        return {
          titulo: 'Direcionamento contra Crime Organizado',
          desc: 'Sugerir priorizar forças de trabalho em grandes facções e lavagem de dinheiro.',
          efeito: '+12% a +15% Alinhamento com PGRs do tipo Rigoroso/Operacionista e +3% Aprovação.',
          compatibilidade: 'Muito apreciado por Procuradores técnicos e combativos.',
          favoravel: true
        };
      case 'articulacao_stf':
        return {
          titulo: 'Articulação em Ações no STF',
          desc: 'Pedir convergência em pareceres e ADIs estratégicas do governo no Supremo.',
          efeito: '+12% Alinhamento do PGR e maior respaldo jurídico no STF.',
          compatibilidade: 'Eficaz com Procuradores Institucionalistas e Governistas.',
          favoravel: true
        };
      case 'recomposicao_orcamentaria':
        return {
          titulo: 'Fortalecimento Orçamentário do MPF',
          desc: 'Oferecer garantias orçamentárias e estruturação da carreira do Ministério Público.',
          efeito: '+20% Alinhamento, +10 Reputação no MPF (Custo: 1 Ação e R$ 1.5 Bi).',
          compatibilidade: 'Apoio corporativo expressivo.',
          favoravel: true
        };
    }
  };

  const handleExecuteAudience = () => {
    sound.playClick();

    if (acoesAtuais <= 0) {
      showToast('⚠️ Você não possui Ações Governamentais suficientes este mês!');
      return;
    }

    let newAlinhamento = pgr.alinhamentoGoverno;
    let newAutonomia = pgr.autonomia;
    let newReputacao = pgr.reputacaoMPF || 80;
    let newPopularidade = state.popularidade;
    let updatedInv = [...pgr.investigacoesAtivas];
    let acoesGastas = 1;

    let resTitulo = '';
    let resMsg = '';
    const detalhes: string[] = [];

    if (selectedStrategy === 'pacto_harmonia') {
      const ganho = perfil === 'governista' ? 14 : perfil === 'institucionalista' ? 12 : 10;
      newAlinhamento = Math.min(100, newAlinhamento + ganho);
      newPopularidade = Math.min(100, newPopularidade + 1.5);
      resTitulo = '🤝 Audiência de Harmonia Concluída!';
      resMsg = `O Presidente recebeu o Procurador-Geral ${pgr.nome} para uma conversa pautada pelo respeito institucional e cooperação entre os Poderes.`;
      detalhes.push(`+${ganho}% de Alinhamento com o PGR (novo total: ${newAlinhamento}%)`);
      detalhes.push('+1.5% de Popularidade por demonstração de estabilidade democrática');
    } else if (selectedStrategy === 'cautela_inqueritos') {
      if (perfil === 'rigoroso' || perfil === 'operacionista') {
        newAlinhamento = Math.max(0, newAlinhamento - 8);
        resTitulo = '⚡ Tensão na Audiência Reservada!';
        resMsg = `O Procurador-Geral ${pgr.nome} demonstrou desconforto ao perceber a tentativa de influenciar a marcha dos inquéritos, reafirmando a independência do MPF.`;
        detalhes.push(`-8% de Alinhamento com o PGR (reduzido para ${newAlinhamento}%)`);
        detalhes.push('Nenhum inquérito foi desacelerado devido à postura rigorosa do PGR.');
      } else {
        const ganho = perfil === 'garantista' ? 12 : 8;
        newAlinhamento = Math.min(100, newAlinhamento + ganho);
        updatedInv = updatedInv.map(inv => {
          if (inv.status === 'investigando' && inv.progresso > 15) {
            return { ...inv, progresso: Math.max(10, inv.progresso - 20) };
          }
          return inv;
        });
        resTitulo = '⚖️ Entendimento Institucional Alcançado!';
        resMsg = `O PGR concordou em orientar os subprocuradores a atuarem com extremo rigor técnico, evitando apressamentos políticos e vazamentos.`;
        detalhes.push(`+${ganho}% de Alinhamento com o PGR (${newAlinhamento}%)`);
        detalhes.push('Ritmo das investigações ativas desacelerado em 20% no MPF.');
      }
    } else if (selectedStrategy === 'foco_crime_organizado') {
      const ganho = (perfil === 'rigoroso' || perfil === 'operacionista') ? 15 : 10;
      newAlinhamento = Math.min(100, newAlinhamento + ganho);
      newReputacao = Math.min(100, newReputacao + 4);
      newPopularidade = Math.min(100, newPopularidade + 2.5);
      resTitulo = '🔍 Pacto de Combate ao Crime Organizado!';
      resMsg = `O Planalto e a PGR alinharam forças para focar a atuação do Ministério Público na desarticulação de redes criminosas e lavagem de dinheiro.`;
      detalhes.push(`+${ganho}% de Alinhamento do PGR (${newAlinhamento}%)`);
      detalhes.push('+2.5% na Aprovação Popular pelo combate ao crime');
      detalhes.push('+4% no Prestígio da Carreira do MPF');
    } else if (selectedStrategy === 'articulacao_stf') {
      const ganho = (perfil === 'institucionalista' || perfil === 'governista') ? 14 : 10;
      newAlinhamento = Math.min(100, newAlinhamento + ganho);
      resTitulo = '📜 Convergência Constitucional no STF!';
      resMsg = `A reunião selou a articulação de pareceres do MPF em consonância com teses econômicas e sociais prioritárias do Executivo perante o Supremo.`;
      detalhes.push(`+${ganho}% de Alinhamento do PGR (${newAlinhamento}%)`);
      detalhes.push('Fortalecimento da sustentação jurídica do Governo em Ações Diretas no STF');
    } else if (selectedStrategy === 'recomposicao_orcamentaria') {
      const ganho = 20;
      newAlinhamento = Math.min(100, newAlinhamento + ganho);
      newReputacao = Math.min(100, newReputacao + 8);
      newAutonomia = Math.min(100, newAutonomia + 4);
      resTitulo = '💰 Fortalecimento Institucional do MPF!';
      resMsg = `O Governo se comprometeu com a recomposição do orçamento da Procuradoria e infraestrutura operacional dos procuradores da República.`;
      detalhes.push(`+${ganho}% de Alinhamento do PGR (${newAlinhamento}%)`);
      detalhes.push('+8% no Prestígio da Carreira no MPF');
      detalhes.push('+4% na Autonomia Institucional');
    }

    sound.playStamp();

    onUpdateState({
      ...state,
      acoesRestantes: Math.max(0, acoesAtuais - acoesGastas),
      popularidade: newPopularidade,
      pgr: {
        ...pgr,
        alinhamentoGoverno: newAlinhamento,
        autonomia: newAutonomia,
        reputacaoMPF: newReputacao,
        investigacoesAtivas: updatedInv
      }
    });

    setFeedback({
      titulo: resTitulo,
      mensagem: resMsg,
      detalhes
    });
  };

  const preview = getReactionPreview(selectedStrategy);

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 animate-fadeIn overflow-y-auto">
      <div 
        style={{
          background: 'linear-gradient(180deg, #2a160b 0%, #1a0c05 60%, #100602 100%)',
          border: '2px solid #d4af37',
          boxShadow: '0 10px 40px rgba(0, 0, 0, 0.95), inset 0 1px 1px rgba(255, 235, 160, 0.3)'
        }}
        className="rounded-2xl w-full max-w-2xl p-5 sm:p-6 space-y-5 relative text-amber-100 my-auto max-h-[92vh] flex flex-col"
      >
        {/* Close Button */}
        <button
          onClick={() => {
            sound.playClick();
            onClose();
          }}
          style={{
            background: 'linear-gradient(180deg, #4e2b16 0%, #291408 100%)',
            border: '1px solid #d4af37'
          }}
          className="absolute top-4 right-4 text-amber-200 hover:text-white p-2 rounded-lg cursor-pointer transition-all hover:brightness-125"
        >
          <X size={18} />
        </button>

        {/* Modal Header */}
        <div className="flex items-start sm:items-center gap-4 border-b border-amber-900/50 pb-4">
          <Avatar 
            src={pgr.foto} 
            name={pgr.nome} 
            className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl text-lg shadow-lg border-2 border-amber-500/80 shrink-0" 
          />

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span 
                style={{
                  background: '#1a0d06',
                  border: '1px solid #d4af37'
                }}
                className="px-2 py-0.5 rounded text-amber-300 font-mono text-[10px] font-bold uppercase tracking-wider"
              >
                Perfil: {pgr.perfil}
              </span>
              <span className="text-[10px] text-amber-300/80 font-mono">
                Mandato Bienal (Art. 128 CF/88)
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-bold font-serif text-amber-100 mt-1">
              Audiência Reservada no Palácio do Planalto
            </h2>
            <p className="text-xs text-amber-200/80 font-serif mt-0.5 line-clamp-2">
              Procurador-Geral {pgr.nome} &bull; {getProfileDescription(pgr.perfil)}
            </p>
          </div>
        </div>

        {/* Current Alignment & Stats */}
        <div 
          style={{
            background: '#180c05',
            border: '1px solid rgba(212, 175, 55, 0.3)'
          }}
          className="p-3 rounded-xl flex flex-wrap items-center justify-between gap-3 text-xs"
        >
          <div className="flex items-center gap-4">
            <div>
              <span className="text-[10px] text-amber-300/70 font-mono block uppercase">Alinhamento Atual:</span>
              <strong className={`font-mono text-sm font-black ${
                pgr.alinhamentoGoverno >= 70 ? 'text-amber-200' :
                pgr.alinhamentoGoverno >= 40 ? 'text-amber-300' : 'text-rose-300'
              }`}>
                {pgr.alinhamentoGoverno}% Governamental
              </strong>
            </div>
            <div className="border-l border-amber-900/50 pl-4">
              <span className="text-[10px] text-amber-300/70 font-mono block uppercase">Inquéritos Ativos:</span>
              <strong className="font-mono text-sm font-black text-amber-200">
                {pgr.investigacoesAtivas.length} caso(s)
              </strong>
            </div>
          </div>

          <div className="flex items-center gap-1 text-[11px] font-mono text-amber-300">
            <Sparkles size={14} className="text-amber-400" />
            <span>Custo: 1 Ação Governamental</span>
          </div>
        </div>

        {/* Main Content Area */}
        {!feedback ? (
          <div className="space-y-4 overflow-y-auto pr-1 scrollbar-thin">
            <h3 className="text-xs font-serif font-bold text-amber-200 uppercase tracking-wider flex items-center gap-2">
              <MessageSquare size={14} className="text-amber-400" />
              Selecione a Pauta da Reunião com o Procurador-Geral:
            </h3>

            <div className="grid grid-cols-1 gap-2.5">
              
              {/* Option 1: Pacto de Estabilidade */}
              <button
                type="button"
                onClick={() => setSelectedStrategy('pacto_harmonia')}
                style={{
                  background: selectedStrategy === 'pacto_harmonia'
                    ? 'linear-gradient(180deg, #4e2b16 0%, #2e180c 100%)'
                    : 'linear-gradient(180deg, #201007 0%, #120703 100%)',
                  border: selectedStrategy === 'pacto_harmonia'
                    ? '1.5px solid #ffd700'
                    : '1px solid rgba(212, 175, 55, 0.25)',
                  boxShadow: selectedStrategy === 'pacto_harmonia'
                    ? 'inset 0 1px 0 rgba(255, 235, 160, 0.3)'
                    : undefined
                }}
                className="p-3 rounded-xl text-left transition-all cursor-pointer hover:brightness-110 flex items-start gap-3"
              >
                <div className="p-2 rounded-lg bg-amber-950/80 border border-amber-600/50 text-amber-300 shrink-0 mt-0.5">
                  <ShieldCheck size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-xs font-serif font-bold text-amber-100 block">
                      📜 Pacto de Harmonia Institucional & Estabilidade
                    </strong>
                    <span className="text-[10px] font-mono text-amber-300 font-bold shrink-0">
                      +10% Alinhamento
                    </span>
                  </div>
                  <p className="text-[11px] text-amber-300/80 font-serif mt-1">
                    Reafirmar a independência dos Poderes, defender o diálogo republicano e fortalecer a previsibilidade política do país.
                  </p>
                </div>
              </button>

              {/* Option 2: Cautela em Inquéritos */}
              <button
                type="button"
                onClick={() => setSelectedStrategy('cautela_inqueritos')}
                style={{
                  background: selectedStrategy === 'cautela_inqueritos'
                    ? 'linear-gradient(180deg, #4e2b16 0%, #2e180c 100%)'
                    : 'linear-gradient(180deg, #201007 0%, #120703 100%)',
                  border: selectedStrategy === 'cautela_inqueritos'
                    ? '1.5px solid #ffd700'
                    : '1px solid rgba(212, 175, 55, 0.25)',
                  boxShadow: selectedStrategy === 'cautela_inqueritos'
                    ? 'inset 0 1px 0 rgba(255, 235, 160, 0.3)'
                    : undefined
                }}
                className="p-3 rounded-xl text-left transition-all cursor-pointer hover:brightness-110 flex items-start gap-3"
              >
                <div className="p-2 rounded-lg bg-amber-950/80 border border-amber-600/50 text-amber-300 shrink-0 mt-0.5">
                  <ShieldAlert size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-xs font-serif font-bold text-amber-100 block">
                      ⚖️ Pedido de Rigor Probatório & Cautela em Inquéritos
                    </strong>
                    <span className="text-[10px] font-mono text-amber-300 font-bold shrink-0">
                      Desacelera Inquéritos (-20%)
                    </span>
                  </div>
                  <p className="text-[11px] text-amber-300/80 font-serif mt-1">
                    Alertar contra vazamentos seletivos e solicitar cautela em denúncias sem justa causa. (Risco de atrito com PGRs rigorosos).
                  </p>
                </div>
              </button>

              {/* Option 3: Foco no Crime Organizado */}
              <button
                type="button"
                onClick={() => setSelectedStrategy('foco_crime_organizado')}
                style={{
                  background: selectedStrategy === 'foco_crime_organizado'
                    ? 'linear-gradient(180deg, #4e2b16 0%, #2e180c 100%)'
                    : 'linear-gradient(180deg, #201007 0%, #120703 100%)',
                  border: selectedStrategy === 'foco_crime_organizado'
                    ? '1.5px solid #ffd700'
                    : '1px solid rgba(212, 175, 55, 0.25)',
                  boxShadow: selectedStrategy === 'foco_crime_organizado'
                    ? 'inset 0 1px 0 rgba(255, 235, 160, 0.3)'
                    : undefined
                }}
                className="p-3 rounded-xl text-left transition-all cursor-pointer hover:brightness-110 flex items-start gap-3"
              >
                <div className="p-2 rounded-lg bg-amber-950/80 border border-amber-600/50 text-amber-300 shrink-0 mt-0.5">
                  <TrendingUp size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-xs font-serif font-bold text-amber-100 block">
                      🔍 Priorização do Combate ao Crime Organizado
                    </strong>
                    <span className="text-[10px] font-mono text-amber-300 font-bold shrink-0">
                      +12% a +15% Alinhamento
                    </span>
                  </div>
                  <p className="text-[11px] text-amber-300/80 font-serif mt-1">
                    Sugerir o direcionamento de forças de trabalho do MPF para facções criminosas e lavagem de dinheiro, elevando a aprovação popular.
                  </p>
                </div>
              </button>

              {/* Option 4: Articulação STF */}
              <button
                type="button"
                onClick={() => setSelectedStrategy('articulacao_stf')}
                style={{
                  background: selectedStrategy === 'articulacao_stf'
                    ? 'linear-gradient(180deg, #4e2b16 0%, #2e180c 100%)'
                    : 'linear-gradient(180deg, #201007 0%, #120703 100%)',
                  border: selectedStrategy === 'articulacao_stf'
                    ? '1.5px solid #ffd700'
                    : '1px solid rgba(212, 175, 55, 0.25)',
                  boxShadow: selectedStrategy === 'articulacao_stf'
                    ? 'inset 0 1px 0 rgba(255, 235, 160, 0.3)'
                    : undefined
                }}
                className="p-3 rounded-xl text-left transition-all cursor-pointer hover:brightness-110 flex items-start gap-3"
              >
                <div className="p-2 rounded-lg bg-amber-950/80 border border-amber-600/50 text-amber-300 shrink-0 mt-0.5">
                  <FileCheck size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-xs font-serif font-bold text-amber-100 block">
                      🏛️ Articulação de Pareceres em Ações no STF
                    </strong>
                    <span className="text-[10px] font-mono text-amber-300 font-bold shrink-0">
                      Apoio Jurídico Constitucional
                    </span>
                  </div>
                  <p className="text-[11px] text-amber-300/80 font-serif mt-1">
                    Buscar convergência em manifestações do PGR no STF em prol da constitucionalidade das medidas econômicas e sociais do Planalto.
                  </p>
                </div>
              </button>

              {/* Option 5: Recomposição Orçamentária */}
              <button
                type="button"
                onClick={() => setSelectedStrategy('recomposicao_orcamentaria')}
                style={{
                  background: selectedStrategy === 'recomposicao_orcamentaria'
                    ? 'linear-gradient(180deg, #4e2b16 0%, #2e180c 100%)'
                    : 'linear-gradient(180deg, #201007 0%, #120703 100%)',
                  border: selectedStrategy === 'recomposicao_orcamentaria'
                    ? '1.5px solid #ffd700'
                    : '1px solid rgba(212, 175, 55, 0.25)',
                  boxShadow: selectedStrategy === 'recomposicao_orcamentaria'
                    ? 'inset 0 1px 0 rgba(255, 235, 160, 0.3)'
                    : undefined
                }}
                className="p-3 rounded-xl text-left transition-all cursor-pointer hover:brightness-110 flex items-start gap-3"
              >
                <div className="p-2 rounded-lg bg-amber-950/80 border border-amber-600/50 text-amber-300 shrink-0 mt-0.5">
                  <Coins size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-xs font-serif font-bold text-amber-100 block">
                      💰 Recomposição Orçamentária da Procuradoria
                    </strong>
                    <span className="text-[10px] font-mono text-amber-300 font-bold shrink-0">
                      +20% Alinhamento
                    </span>
                  </div>
                  <p className="text-[11px] text-amber-300/80 font-serif mt-1">
                    Garantir apoio na proposta orçamentária para estruturação da carreira do MPF e modernização dos órgãos de fiscalização.
                  </p>
                </div>
              </button>

            </div>

            {/* Reaction Preview Box */}
            <div 
              style={{
                background: preview.favoravel ? '#152419' : '#2b1008',
                border: preview.favoravel ? '1px solid rgba(52, 211, 153, 0.4)' : '1px solid rgba(248, 113, 113, 0.4)'
              }}
              className="p-3.5 rounded-xl text-xs space-y-1.5 transition-all"
            >
              <div className="flex items-center justify-between font-serif font-bold">
                <span className={preview.favoravel ? 'text-emerald-300' : 'text-rose-300'}>
                  {preview.titulo}
                </span>
                <span className="text-[10px] font-mono text-amber-300/80">
                  {preview.compatibilidade}
                </span>
              </div>
              <p className="text-[11px] text-amber-100/90 font-serif">
                {preview.desc}
              </p>
              <div className="text-[11px] font-mono font-bold text-amber-300 pt-1 border-t border-amber-900/40">
                Efeito Estimado: {preview.efeito}
              </div>
            </div>

            {/* Action Submit Button */}
            <button
              onClick={handleExecuteAudience}
              disabled={acoesAtuais <= 0}
              style={{
                background: acoesAtuais > 0
                  ? 'linear-gradient(180deg, #5c351b 0%, #3a1d0d 50%, #1f0d04 100%)'
                  : 'linear-gradient(180deg, #2a180f 0%, #150a05 100%)',
                borderLeft: '1.5px solid #d4af37',
                borderRight: '1.5px solid #d4af37',
                borderTop: '2px solid rgba(255, 235, 160, 0.6)',
                borderBottom: '3px solid rgba(0, 0, 0, 0.95)',
                boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.2), 0 4px 12px rgba(0, 0, 0, 0.8)'
              }}
              className={`w-full py-3 rounded-xl font-serif font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all ${
                acoesAtuais > 0
                  ? 'text-amber-100 hover:brightness-115 active:scale-98'
                  : 'text-amber-500/50 cursor-not-allowed opacity-60'
              }`}
            >
              <Sparkles size={16} className="text-amber-300" />
              <span>Realizar Audiência no Palácio do Planalto</span>
            </button>
          </div>
        ) : (
          /* Feedback View */
          <div 
            style={{
              background: '#152419',
              border: '1.5px solid #34d399'
            }}
            className="p-5 rounded-xl space-y-4 text-xs font-serif"
          >
            <div className="flex items-center gap-2 text-emerald-300 text-sm font-bold">
              <CheckCircle2 size={20} />
              <span>{feedback.titulo}</span>
            </div>

            <p className="text-amber-100 leading-relaxed text-xs sm:text-sm">
              {feedback.mensagem}
            </p>

            <div className="space-y-1.5 pt-2 border-t border-emerald-800/50">
              <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase block">
                Resultados da Reunião:
              </span>
              {feedback.detalhes.map((det, idx) => (
                <div key={idx} className="flex items-center gap-2 text-emerald-200 text-xs font-mono">
                  <span>•</span>
                  <span>{det}</span>
                </div>
              ))}
            </div>

            <button
              onClick={() => {
                sound.playClick();
                onClose();
              }}
              style={{
                background: 'linear-gradient(180deg, #103820 0%, #081c10 100%)',
                border: '1px solid #34d399'
              }}
              className="w-full py-2.5 rounded-lg text-emerald-100 font-bold text-xs font-serif uppercase tracking-wider cursor-pointer hover:brightness-115 transition-all shadow-md"
            >
              Concluir & Retornar ao Gabinete
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
