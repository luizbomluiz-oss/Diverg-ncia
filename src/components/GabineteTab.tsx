import React, { useState } from 'react';
import { GameState, MonthlyDecision, LawProject } from '../types';
import { sound } from '../utils/audio';
import { Avatar } from './Avatar';
import { MandateStatisticsModal } from './MandateStatisticsModal';
import { 
  FileText, 
  AlertCircle, 
  CheckCircle2, 
  Flame, 
  Award, 
  Clock, 
  ShieldAlert,
  ArrowRight,
  Stamp,
  PenTool,
  Scale,
  Download,
  Share2,
  BarChart2
} from 'lucide-react';

interface GabineteTabProps {
  state: GameState;
  onApplyDecision: (decisionId: string, optionId: string) => void;
  onOpenVotingModal: (lawId: string) => void;
  onOpenSancaoModal: (lawId: string) => void;
}

export const GabineteTab: React.FC<GabineteTabProps> = ({
  state,
  onApplyDecision,
  onOpenVotingModal,
  onOpenSancaoModal
}) => {
  const [showStatsModal, setShowStatsModal] = useState(false);

  const handleExportFoto = async () => {
    const fotoUrl = state.presidente.foto;
    if (!fotoUrl) {
      alert('Nenhuma foto customizada definida para este mandato.');
      return;
    }
    try {
      const response = await fetch(fotoUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const isSvg = fotoUrl.includes('/svg') || blob.type.includes('svg');
      a.download = `foto-oficial-${state.presidente.nome.toLowerCase().replace(/\s+/g, '-')}.${isSvg ? 'svg' : 'png'}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      window.open(fotoUrl, '_blank');
    }
  };

  return (
    <div className="space-y-6">
      {/* Presidential Overview Banner */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/40 rounded-xl p-5 border border-slate-800 shadow-md">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative group shrink-0">
              <Avatar 
                src={state.presidente.foto} 
                name={`${state.presidente.nome} ${state.presidente.sobrenome}`} 
                fallbackIcon="🏛️" 
                className="w-16 h-16 rounded-2xl border-2 border-amber-500/50 shadow-lg text-3xl shrink-0" 
              />
              {state.presidente.foto && (
                <button
                  type="button"
                  onClick={handleExportFoto}
                  className="absolute -bottom-1 -right-1 p-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-full shadow border border-amber-300 transition-all cursor-pointer hover:scale-110 active:scale-95"
                  title="Exportar Foto Oficial do Mandato"
                >
                  <Download size={12} />
                </button>
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold font-cinzel text-slate-100">
                  Gabinete d{state.presidente.genero === 'feminino' ? 'a Presidenta' : 'o Presidente'} {state.presidente.nome} {state.presidente.sobrenome}
                </h1>
                <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  3º Andar - Planalto
                </span>
              </div>
              <p className="text-sm text-slate-400 mt-0.5">
                {state.presidente.idade ? `${state.presidente.idade} anos • ` : ''}"{state.presidente.slogan}" &bull; Partido: <span className="text-slate-300 font-medium">{state.presidente.partido}</span> &bull; <span className="text-emerald-400">{state.presidente.reputacao}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => {
                sound.playClick();
                setShowStatsModal(true);
              }}
              className="px-3.5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow transition-all cursor-pointer active:scale-95"
              title="Ver Balanço do Mandato, Gráficos e Exportar Card"
            >
              <BarChart2 size={15} />
              <span>📊 Balanço & Exportar Card</span>
            </button>
            <div className="bg-slate-950/70 px-3 py-2 rounded-lg border border-slate-800 text-center">
              <span className="text-[11px] text-slate-400 block">Orçamento Livre</span>
              <strong className="text-amber-400 font-mono text-base">R$ {state.economia.orcamentoLivre} Bi</strong>
            </div>
            <div className="bg-slate-950/70 px-3 py-2 rounded-lg border border-slate-800 text-center">
              <span className="text-[11px] text-slate-400 block">Dívida / PIB</span>
              <strong className="text-slate-200 font-mono text-base">{state.economia.dividaPib}%</strong>
            </div>
            <div className="bg-slate-950/70 px-3 py-2 rounded-lg border border-slate-800 text-center">
              <span className="text-[11px] text-slate-400 block">Despachos Pendentes</span>
              <strong className="text-rose-400 font-mono text-base">{state.decisoesPendentes.length}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Urgent Dispatches / Crises (Left) & Laws / Quick Acts (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Monthly Decisions to Dispatch */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="text-amber-400" size={18} />
              <h2 className="font-bold text-slate-100 text-base">
                Mesa de Despachos & Crises Mensais
              </h2>
            </div>
            <span className="text-xs text-slate-400">
              {state.decisoesPendentes.length === 0 ? 'Nenhum despacho pendente este mês' : `${state.decisoesPendentes.length} pendente(s)`}
            </span>
          </div>

          {state.decisoesPendentes.length === 0 ? (
            <div className="bg-slate-900/60 rounded-xl p-8 border border-slate-800 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 flex items-center justify-center mx-auto text-xl">
                <CheckCircle2 size={24} />
              </div>
              <h3 className="font-bold text-slate-200 text-base">Todos os despachos do mês foram assinados!</h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Você já tomou as decisões executivas deste mês. Você pode pautar novas leis no Congresso ou clicar em <strong>"Avançar Mês"</strong> no topo para conferir a repercussão econômica e social.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {state.decisoesPendentes.map((decisao) => (
                <div 
                  key={decisao.id}
                  className="bg-slate-900 rounded-xl border border-amber-500/30 overflow-hidden shadow-lg hover:border-amber-500/60 transition-all"
                >
                  {/* Card Header */}
                  <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      {decisao.urgencia === 'alta' ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase bg-rose-950 text-rose-300 border border-rose-800 flex items-center gap-1">
                          <Flame size={12} /> Crise Urgente
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-blue-950 text-blue-300 border border-blue-800">
                          {decisao.categoria}
                        </span>
                      )}
                      <span className="text-xs text-slate-400">Origem: {decisao.origem}</span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-4 sm:p-5 space-y-3">
                    <div>
                      <h3 className="text-base sm:text-lg font-bold text-slate-100">
                        {decisao.titulo}
                      </h3>
                      <p className="text-xs text-amber-400/90 font-medium mt-0.5">
                        {decisao.subtitulo}
                      </p>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed bg-slate-950/50 p-3 rounded-lg border border-slate-800/80">
                      {decisao.descricao}
                    </p>

                    {/* Decision Options */}
                    <div className="space-y-2.5 pt-2">
                      <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                        Selecione a Determinação Presidencial:
                      </span>

                      {decisao.opcoes.map((opcao) => (
                        <div
                          key={opcao.id}
                          onClick={() => {
                            sound.playStamp();
                            onApplyDecision(decisao.id, opcao.id);
                          }}
                          className="group relative p-3 rounded-lg bg-slate-950/80 hover:bg-slate-800/90 border border-slate-800 hover:border-amber-500/70 cursor-pointer transition-all active:scale-[0.99]"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <Stamp size={14} className="text-slate-500 group-hover:text-amber-400 transition-colors" />
                                <span className="font-semibold text-xs sm:text-sm text-slate-200 group-hover:text-amber-200">
                                  {opcao.texto}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-400 pl-5">
                                {opcao.efeitoDescricao}
                              </p>
                            </div>
                            <button className="px-2.5 py-1 rounded bg-amber-500/10 group-hover:bg-amber-500 text-amber-300 group-hover:text-slate-950 text-[11px] font-bold border border-amber-500/40 transition-all shrink-0">
                              Assinar Decreto
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* History of recent presidential decisions */}
          {state.decisoesTomadas.length > 0 && (
            <div className="bg-slate-900 rounded-xl p-4 border border-slate-800 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Clock size={14} /> Atos e Decretos Recentes
              </h3>
              <div className="divide-y divide-slate-800">
                {state.decisoesTomadas.slice(-4).reverse().map((t, idx) => (
                  <div key={idx} className="py-2 flex items-center justify-between gap-3 text-xs">
                    <div>
                      <strong className="text-slate-200">{t.titulo}</strong>
                      <p className="text-[11px] text-emerald-400/90">{t.opcaoEscolhida}</p>
                    </div>
                    <span className="text-[10px] font-mono text-slate-500 shrink-0">
                      Mês {t.mes} (Ano {t.ano})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right 1 Col: Key Bills, Sanctions & Executive Priorities */}
        <div className="space-y-4">
          {/* Plano de Governo: 3 Promessas Ativas */}
          {state.promessas && state.promessas.length > 0 && (
            <div className="bg-slate-900 rounded-xl p-4 border border-slate-800 shadow-md space-y-3.5">
              <div className="flex items-center gap-2 text-emerald-400">
                <Award size={18} />
                <h3 className="font-bold text-xs uppercase tracking-wide text-slate-100">
                  Plano de Governo (Promessas Ativas)
                </h3>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                As suas ações de governo impactam diretamente o andamento dessas metas. Cumpri-las até o final do mandato (Mês 48) trará aprovação histórica!
              </p>

              <div className="space-y-3">
                {state.promessas.map((p) => {
                  let currentVal = 0;
                  let targetVal = p.alvo;
                  let progress = 0;
                  let displayValue = '';
                  let ongoingEffect = '';

                  if (p.tipo === 'pib') {
                    currentVal = state.economia.pibGrowth;
                    progress = currentVal / targetVal;
                    displayValue = `${currentVal.toFixed(1)}% / ${targetVal.toFixed(1)}%`;
                    ongoingEffect = '+0.05% PIB mensal, -1.0 Classe A/B mensal';
                  } else if (p.tipo === 'desemprego') {
                    currentVal = state.economia.unemployment;
                    // Lower is better. Baseline: 20%
                    progress = (20 - currentVal) / (20 - targetVal);
                    displayValue = `${currentVal.toFixed(1)}% (Meta: < ${targetVal.toFixed(1)}%)`;
                    ongoingEffect = '-0.05% Desemprego mensal, +0.04% Inflação mensal';
                  } else if (p.tipo === 'inflacao') {
                    currentVal = state.economia.inflation;
                    // Lower is better. Baseline: 15%
                    progress = (15 - currentVal) / (15 - targetVal);
                    displayValue = `${currentVal.toFixed(1)}% (Meta: < ${targetVal.toFixed(1)}%)`;
                    ongoingEffect = '-0.06% Inflação mensal, -1.2 Lealdade Partidária';
                  } else if (p.tipo === 'superavit') {
                    currentVal = state.economia.superavitDeficit;
                    progress = currentVal / targetVal;
                    displayValue = `R$ ${currentVal.toFixed(1)} Bi / R$ ${targetVal.toFixed(1)} Bi`;
                    ongoingEffect = '+1.5 Mercado mensal, -1.0 Classe D/E mensal';
                  } else if (p.tipo === 'popularidade') {
                    currentVal = state.popularidade.geral;
                    progress = currentVal / targetVal;
                    displayValue = `${currentVal}% / ${targetVal}%`;
                    ongoingEffect = '+1.0 Classes C/D/E mensal, -1.5 Lealdade Partidária';
                  } else if (p.tipo === 'orcamento_livre') {
                    currentVal = state.economia.orcamentoLivre;
                    progress = currentVal / targetVal;
                    displayValue = `R$ ${currentVal.toFixed(1)} Bi / R$ ${targetVal.toFixed(1)} Bi`;
                    ongoingEffect = '+1.5 Classe D/E mensal, -1.0 Mercado, -1.0 Classe A/B';
                  } else if (p.tipo === 'governabilidade') {
                    currentVal = state.congresso.governabilidade;
                    progress = currentVal / targetVal;
                    displayValue = `${currentVal}% / ${targetVal}%`;
                    ongoingEffect = '+1.5 Lealdade Partidária mensal, -1.2 Popularidade';
                  }

                  const isMet = progress >= 1;
                  const progressPct = Math.max(0, Math.min(100, Math.round(progress * 100)));

                  return (
                    <div key={p.id} className="p-3 bg-slate-950/65 rounded-lg border border-slate-800/80 space-y-2">
                      <div className="flex items-center justify-between">
                        <strong className="text-xs text-slate-200">{p.titulo}</strong>
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                          isMet ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800' : 'bg-slate-800 text-slate-400'
                        }`}>
                          {isMet ? 'Meta Atingida!' : 'Em Progresso'}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400">{p.descricao}</p>
                      
                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px]">
                          <span className="text-slate-500 font-mono">Progresso</span>
                          <span className="font-mono font-bold text-slate-300">{displayValue}</span>
                        </div>
                        <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                          <div 
                            className={`h-full transition-all duration-500 ${isMet ? 'bg-emerald-500' : 'bg-sky-500'}`} 
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                      </div>

                      <div className="text-[9px] bg-slate-900/40 p-1.5 rounded text-amber-400/90 font-mono leading-tight border border-slate-800/30">
                        ⚡ Efeito Ativo: {ongoingEffect}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Autógrafos de Lei Aguardando Sanção do Presidente */}
          {state.leis.some(l => l.status === 'aguardando_sancao') && (
            <div className="bg-gradient-to-br from-amber-950/80 via-slate-900 to-amber-950/80 rounded-xl p-4 border-2 border-amber-500/60 shadow-lg space-y-3">
              <div className="flex items-center gap-2 text-amber-300">
                <PenTool size={18} />
                <h3 className="font-bold text-sm font-cinzel">
                  Autógrafos para Sanção Presidencial
                </h3>
              </div>
              <p className="text-[11px] text-amber-200/80">
                O Congresso remeteu autógrafos de lei aprovados para a sua deliberação de sanção ou veto (Art. 66 CF/88).
              </p>

              <div className="space-y-2">
                {state.leis.filter(l => l.status === 'aguardando_sancao').map(lei => (
                  <div key={lei.id} className="bg-slate-950 p-3 rounded-lg border border-amber-500/40 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold font-mono px-1.5 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800">
                        {lei.tipo} Aprovado
                      </span>
                      <span className="text-[11px] text-emerald-400 font-mono font-bold">
                        {lei.votosRegistradosSim || lei.votosNecessariosCamara} Votos
                      </span>
                    </div>
                    <strong className="text-xs text-slate-100 block">{lei.titulo}</strong>
                    <button
                      onClick={() => {
                        sound.playClick();
                        onOpenSancaoModal(lei.id);
                      }}
                      className="w-full py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs shadow flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95"
                    >
                      <PenTool size={13} />
                      <span>Despacho: Sancionar / Vetar</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="text-emerald-400" size={18} />
              <h2 className="font-bold text-slate-100 text-base">
                Pautas no Congresso
              </h2>
            </div>
            <span className="text-xs text-slate-400">Tramitação</span>
          </div>

          <div className="space-y-3">
            {state.leis.map((lei) => (
              <div 
                key={lei.id}
                className="bg-slate-900 rounded-xl p-3.5 border border-slate-800 hover:border-slate-700 transition-all space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className={`text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded font-mono ${
                      lei.tipo === 'PEC' ? 'bg-purple-950 text-purple-300 border border-purple-800' :
                      lei.tipo === 'MP' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                      'bg-blue-950 text-blue-300 border border-blue-800'
                    }`}>
                      {lei.tipo}
                    </span>
                    <h4 className="font-bold text-slate-200 text-xs sm:text-sm mt-1">
                      {lei.titulo}
                    </h4>
                  </div>

                  <span className={`text-[10px] px-2 py-0.5 rounded font-semibold shrink-0 ${
                    lei.status === 'aprovada' ? 'bg-emerald-950 text-emerald-300 border border-emerald-700' :
                    lei.status === 'aguardando_sancao' ? 'bg-amber-950 text-amber-300 border border-amber-700 animate-pulse' :
                    lei.status === 'vetada' ? 'bg-amber-950 text-amber-300 border border-amber-700' :
                    lei.status === 'rejeitada' ? 'bg-rose-950 text-rose-300 border border-rose-700' :
                    lei.status === 'aguardando_pauta' ? 'bg-cyan-950 text-cyan-300 border border-cyan-700' :
                    lei.status === 'em_comissao' ? 'bg-slate-800 text-slate-400' :
                    'bg-indigo-950 text-indigo-300 border border-indigo-800'
                  }`}>
                    {lei.status === 'aprovada' ? 'Sancionada' : 
                     lei.status === 'aguardando_sancao' ? 'Aguardando Sanção' :
                     lei.status === 'vetada' ? 'Vetada' :
                     lei.status === 'rejeitada' ? 'Rejeitada' : 
                     lei.status === 'aguardando_pauta' ? 'Fila do Plenário' :
                     lei.status === 'em_comissao' ? `Em Comissão (${lei.comissaoAtual || 'CCJC'})` : 'Pauta do Mês'}
                  </span>
                </div>

                <p className="text-[11px] text-slate-400 line-clamp-2">
                  {lei.descricao}
                </p>

                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-800/80">
                  <span>Exige: <strong className="text-slate-200 font-mono">{lei.votosNecessariosCamara} votos</strong></span>
                  {(lei.status === 'pronta_votacao' || lei.status === 'disponivel') ? (
                    <button
                      onClick={() => {
                        sound.playGavel();
                        onOpenVotingModal(lei.id);
                      }}
                      className="flex items-center gap-1 px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow transition-all cursor-pointer"
                    >
                      <span>Votar no Plenário</span>
                      <ArrowRight size={12} />
                    </button>
                  ) : lei.status === 'aguardando_sancao' ? (
                    <button
                      onClick={() => {
                        sound.playClick();
                        onOpenSancaoModal(lei.id);
                      }}
                      className="flex items-center gap-1 px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs shadow transition-all cursor-pointer"
                    >
                      <PenTool size={12} />
                      <span>Despachar</span>
                    </button>
                  ) : lei.status === 'aguardando_pauta' ? (
                    <span className="text-[11px] text-cyan-400 italic">
                      Apto para a Ordem do Dia
                    </span>
                  ) : (
                    <span className="text-[11px] text-slate-500 italic">
                      {lei.status === 'em_comissao' ? `Em debate na ${lei.comissaoAtual || 'CCJC'}` : 'Votação concluída'}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {showStatsModal && (
        <MandateStatisticsModal
          state={state}
          onClose={() => setShowStatsModal(false)}
        />
      )}
    </div>
  );
};
