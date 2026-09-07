import React, { useState } from 'react';
import { GameState, PoliticaSalarioMinimo } from '../types';
import { applyMinimumWageAction, calculateSocialClassesForSM } from '../utils/economySimulation';
import { sound } from '../utils/audio';
import { SocialPyramidChart } from './SocialPyramidChart';
import { 
  Users, GraduationCap, HeartPulse, Bus, Shield, Droplet,
  DollarSign, AlertTriangle, CheckCircle2,
  Briefcase, Landmark, Sparkles, Scale,
  Calculator, Sliders, ArrowUpRight, TrendingUp, Baby
} from 'lucide-react';

interface SocialTabProps {
  state: GameState;
  onUpdateState: (nextState: GameState) => void;
  onNavigateToTab?: (tab: 'gabinete' | 'congresso' | 'economia' | 'social' | 'ministerios' | 'opiniao' | 'federacao' | 'stf', targetSegmentId?: string) => void;
  onGovernmentActionOnSegment?: (
    segmentId: string, 
    actionType: 'incentivo_fiscal' | 'credito_bndes' | 'subvencao' | 'investimento_estruturante' | 'importar_insumos',
    valorSubvencaoBi?: number
  ) => void;
}

export const SocialTab: React.FC<SocialTabProps> = ({ 
  state, 
  onUpdateState,
  onNavigateToTab,
  onGovernmentActionOnSegment
}) => {
  const economia = state.economia;
  const populacao = economia.populacaoMilhoes || 215.0;
  const idh = economia.idh || 0.760;
  const expectativaVida = economia.expectativaVidaAnos || 76.5;
  const poderCompra = economia.poderCompraIndice || 100.0;
  const ensinoSuperior = economia.ensinoSuperiorPct || 21.0;
  const qualificacaoTecnica = economia.qualificacaoTecnicaPct || 32.0;
  const desemprego = economia.unemployment || 7.6;
  const salarioMinimo = economia.salarioMinimo || 1518;
  const politicaAtiva = economia.politicaSalarioMinimo || 'inflacao_pib';
  const custoPrevidencia = economia.custoPrevidenciaAnualBi || Number((Math.max(0, salarioMinimo - 1412) * 0.38).toFixed(1));
  const pressaoFolha = economia.pressaoFolhaEmpresasPct || Number(((salarioMinimo / 1412 - 1) * 12).toFixed(1));

  // Sync / calculate dynamic classes based on current Minimum Wage
  const classes = calculateSocialClassesForSM(salarioMinimo, economia.classesSociais);

  // Local state for Minimum Wage adjustment inputs
  const [novoValorSM, setNovoValorSM] = useState<number>(salarioMinimo);
  const [politicaSelecionada, setPoliticaSelecionada] = useState<PoliticaSalarioMinimo>(politicaAtiva);
  const [feedbackMsg, setFeedbackMsg] = useState<{ tipo: 'sucesso' | 'erro'; texto: string } | null>(null);

  const faixas = economia.faixasEtarias || { criancasMilhoes: 54.0, ativasMilhoes: 128.0, idososMilhoes: 33.0 };
  const idadeApos = economia.idadeAposentadoria || 65;
  const taxaNat = economia.taxaNatalidadePerMil || 13.5;
  const polNat = economia.politicaNatalidade || 'neutra';
  const custoPrev = economia.custoPrevidenciaAnualBi || custoPrevidencia;

  const handleUpdateAposentadoria = (novaIdade: number) => {
    sound.playClick();
    const next = JSON.parse(JSON.stringify(state)) as GameState;
    next.economia.idadeAposentadoria = novaIdade;
    onUpdateState(next);
  };

  const handleUpdatePoliticaNat = (pol: 'neutra' | 'incentivo' | 'planejamento') => {
    sound.playClick();
    const next = JSON.parse(JSON.stringify(state)) as GameState;
    next.economia.politicaNatalidade = pol;
    onUpdateState(next);
  };

  // Find public service coverage segments
  const segments = state.economiaSegmentos || [];
  const saudeSeg = segments.find(s => s.id === 't06');
  const educacaoSeg = segments.find(s => s.id === 't07');
  const transporteSeg = segments.find(s => s.id === 't04');
  const segurancaSeg = segments.find(s => s.id === 't13');
  const saneamentoSeg = segments.find(s => s.id === 't11');

  const saudeCov = saudeSeg?.coberturaGarantidaUniaoPct || 100;
  const educacaoCov = educacaoSeg?.coberturaGarantidaUniaoPct || 100;
  const transporteCov = transporteSeg?.coberturaGarantidaUniaoPct || 100;
  const segurancaCov = segurancaSeg?.coberturaGarantidaUniaoPct || 100;
  const saneamentoCov = saneamentoSeg?.coberturaGarantidaUniaoPct || 100;

  // Handle Presidential Decree on Minimum Wage Value
  const handleDecretarSalarioMinimo = () => {
    if (novoValorSM === salarioMinimo) {
      setFeedbackMsg({ tipo: 'erro', texto: 'O valor selecionado é idêntico ao Salário Mínimo vigente.' });
      return;
    }

    const { state: nextState, success, message } = applyMinimumWageAction(
      state,
      'alterar_valor',
      novoValorSM
    );

    if (success) {
      sound.playStamp();
      setFeedbackMsg({ tipo: 'sucesso', texto: message });
      onUpdateState(nextState);
    } else {
      sound.playCrisis();
      setFeedbackMsg({ tipo: 'erro', texto: message });
    }
  };

  // Handle Presidential Policy Directive change
  const handleMudarPolitica = (novaPol: PoliticaSalarioMinimo) => {
    setPoliticaSelecionada(novaPol);
    if (novaPol === politicaAtiva) return;

    const { state: nextState, success, message } = applyMinimumWageAction(
      state,
      'alterar_politica',
      novaPol
    );

    if (success) {
      sound.playStamp();
      setFeedbackMsg({ tipo: 'sucesso', texto: message });
      onUpdateState(nextState);
    } else {
      sound.playCrisis();
      setFeedbackMsg({ tipo: 'erro', texto: message });
    }
  };

  // Quick increments for SM
  const handleQuickAdd = (valor: number) => {
    setNovoValorSM(prev => Math.min(3000, Math.max(1200, prev + valor)));
  };

  // Simulating future impact before signing
  const diffSimuladaPct = Number(((novoValorSM / salarioMinimo - 1) * 100).toFixed(1));
  const custoPrevidenciaSimulado = Number((Math.max(0, novoValorSM - 1412) * 0.38).toFixed(1));
  const diffCustoPrev = Number((custoPrevidenciaSimulado - custoPrevidencia).toFixed(1));

  return (
    <div className="space-y-6">
      {/* Title & Overview Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/60 to-slate-900 p-6 rounded-2xl border border-indigo-900/40 space-y-2">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest flex items-center gap-1.5">
              <Users size={16} /> Ministério do Desenvolvimento Social, Trabalho & Previdência
            </span>
            <h1 className="text-2xl font-extrabold text-slate-100 mt-1">
              Política de Salário Mínimo & Classes Sociais
            </h1>
            <p className="text-sm text-slate-400">
              Fixação do Salário Mínimo Nacional, estratificação da pirâmide social em 5 classes e serviços públicos essenciais da União.
            </p>
          </div>
          <div className="flex items-center gap-3 bg-slate-950/80 px-4 py-2.5 rounded-xl border border-slate-800 font-mono text-sm">
            <span className="text-slate-400">IDH Nacional:</span>
            <span className="text-lg font-bold text-indigo-300">{idh.toFixed(3)}</span>
            <span className="text-xs px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 font-sans font-semibold">
              {idh >= 0.800 ? 'Muito Alto' : idh >= 0.750 ? 'Alto' : 'Médio'}
            </span>
          </div>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedbackMsg && (
        <div className={`p-4 rounded-xl text-xs sm:text-sm font-medium border flex items-center justify-between gap-3 ${
          feedbackMsg.tipo === 'sucesso' 
            ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-300' 
            : 'bg-rose-950/70 border-rose-500/50 text-rose-300'
        }`}>
          <div className="flex items-center gap-2">
            {feedbackMsg.tipo === 'sucesso' ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
            <span>{feedbackMsg.texto}</span>
          </div>
          <button 
            onClick={() => setFeedbackMsg(null)}
            className="text-xs opacity-70 hover:opacity-100 font-mono cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Top Macro Social Indicators */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Minimum Wage Headline Card */}
        <div className="bg-slate-900 rounded-xl p-4 border border-amber-500/40 space-y-1 hover:border-amber-500/70 transition-colors shadow-lg shadow-amber-950/20">
          <div className="flex items-center justify-between">
            <span className="text-xs text-amber-400 font-bold uppercase tracking-wider">Salário Mínimo Nacional</span>
            <span className="p-1.5 rounded-lg bg-amber-950/80 text-amber-300">
              <DollarSign size={16} />
            </span>
          </div>
          <div className="text-2xl font-black font-mono text-amber-300">
            R$ {salarioMinimo.toLocaleString('pt-BR')},00
          </div>
          <p className="text-[11px] text-slate-400">
            Reajuste Acumulado: <strong className="text-emerald-400 font-mono">+{economia.reajusteSalarioMinimoPct || 6.8}%</strong>
          </p>
        </div>

        {/* Population & Life Expectancy Card */}
        <div className="bg-slate-900 rounded-xl p-4 border border-slate-800 space-y-1 hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-semibold uppercase">População Total</span>
            <span className="p-1.5 rounded-lg bg-indigo-950/60 text-indigo-400">
              <Users size={16} />
            </span>
          </div>
          <div className="text-2xl font-bold font-mono text-slate-100">
            {populacao.toFixed(1)} Mi
          </div>
          <p className="text-[11px] text-slate-400">
            Expectativa de Vida: <strong className="text-emerald-300 font-mono">{expectativaVida.toFixed(1)} anos</strong>
          </p>
        </div>

        {/* Purchasing Power & Employment Card */}
        <div className="bg-slate-900 rounded-xl p-4 border border-slate-800 space-y-1 hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-semibold uppercase">Poder de Compra Real</span>
            <span className="p-1.5 rounded-lg bg-emerald-950/60 text-emerald-400">
              <Briefcase size={16} />
            </span>
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-400">
            {poderCompra.toFixed(0)} pts
          </div>
          <p className="text-[11px] text-slate-400">
            Corrosão Inflacionária: <strong className="text-rose-400 font-mono">+{(((state.economia.indicePrecosAcumulado || 1.0) - 1.0) * 100).toFixed(1)}%</strong> | Desemprego: <strong className="text-amber-300 font-mono">{desemprego.toFixed(1)}%</strong>
          </p>
        </div>

        {/* Education & Graduates Card */}
        <div className="bg-slate-900 rounded-xl p-4 border border-slate-800 space-y-1 hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-semibold uppercase">Escolaridade & Técnicos</span>
            <span className="p-1.5 rounded-lg bg-sky-950/60 text-sky-400">
              <GraduationCap size={16} />
            </span>
          </div>
          <div className="text-2xl font-bold font-mono text-sky-300">
            {ensinoSuperior.toFixed(1)}% <span className="text-xs text-slate-400 font-normal font-sans">Superior</span>
          </div>
          <p className="text-[11px] text-slate-400">
            Técnica: <strong className="text-indigo-300 font-mono">{qualificacaoTecnica.toFixed(0)}%</strong> | {economia.apagaoMaoDeObraQualificada ? (
              <span className="text-rose-400 font-bold">⚠️ Apagão</span>
            ) : (
              <span className="text-emerald-400 font-semibold">✓ Atende</span>
            )}
          </p>
        </div>
      </div>

      {/* Dynamic Social Mobility Pyramid & Commodity Basket Engine */}
      <SocialPyramidChart 
        state={state} 
        onNavigateToTab={onNavigateToTab}
        onGovernmentActionOnSegment={onGovernmentActionOnSegment}
      />

      {/* Demographic Curve, Age Brackets & Previdência Management */}
      <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-violet-500/10 text-violet-400 border border-violet-500/20">
              <Users size={20} />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
                Curva Demográfica, Faixas Etárias & Previdência Social
              </h2>
              <p className="text-xs text-slate-400">
                Gerencie a transição demográfica, políticas de natalidade e a idade de aposentadoria para equilibrar o INSS e a força de trabalho.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800 text-slate-300">
              Déficit Previdenciário: <strong className="text-rose-400">R$ {custoPrev.toFixed(1)} Bi/ano</strong>
            </span>
          </div>
        </div>

        {/* Age Brackets breakdown cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-sky-400 flex items-center gap-1.5">
                <Baby size={16} /> Crianças e Jovens (0 a 17 anos)
              </span>
              <span className="text-xs font-mono font-bold text-sky-300">
                {faixas.criancasMilhoes.toFixed(1)} Mi ({((faixas.criancasMilhoes / populacao) * 100).toFixed(1)}%)
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Estudantes da rede pública. Geram demanda educacional e formam a futura mão de obra qualificada ao atingirem 18 anos.
            </p>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                <Briefcase size={16} /> População Ativa (18 a {idadeApos} anos)
              </span>
              <span className="text-xs font-mono font-bold text-emerald-300">
                {faixas.ativasMilhoes.toFixed(1)} Mi ({((faixas.ativasMilhoes / populacao) * 100).toFixed(1)}%)
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Força de trabalho oficial. Movimentam o setor produtivo, geram impostos e sustentam a Previdência Social.
            </p>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                <HeartPulse size={16} /> Idosos Aposentados ({idadeApos}+ anos)
              </span>
              <span className="text-xs font-mono font-bold text-amber-300">
                {faixas.idososMilhoes.toFixed(1)} Mi ({((faixas.idososMilhoes / populacao) * 100).toFixed(1)}%)
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Inativos beneficiários do INSS. Exigem forte aporte de saúde pública (SUS) e previdência.
            </p>
          </div>
        </div>

        {/* Policy controls: Retirement Age & Birth Rate Policy */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-slate-800">
          <div className="space-y-3">
            <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
              <span>Idade Mínima de Aposentadoria (Reforma da Previdência)</span>
              <span className="text-emerald-400 font-mono font-bold text-sm">{idadeApos} anos</span>
            </label>
            <p className="text-[11px] text-slate-400">
              Aumentar a idade de aposentadoria transfere cidadãos para a População Ativa, reduzindo o déficit do INSS e impulsionando o PIB, mas gera rejeição política.
            </p>
            <div className="flex items-center gap-2">
              {[60, 62, 65, 67, 70].map(idade => (
                <button
                  key={idade}
                  onClick={() => handleUpdateAposentadoria(idade)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all ${
                    idadeApos === idade 
                      ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/30' 
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {idade} anos
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
              <span>Política Demográfica & Taxa de Natalidade</span>
              <span className="text-indigo-400 font-mono text-xs">{taxaNat.toFixed(1)} Nasc./mil hab.</span>
            </label>
            <p className="text-[11px] text-slate-400">
              Controla o fluxo de renovação geracional e a transição demográfica do país.
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => handleUpdatePoliticaNat('neutra')}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                  polNat === 'neutra'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                Transição Natural
              </button>
              <button
                onClick={() => handleUpdatePoliticaNat('incentivo')}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                  polNat === 'incentivo'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                Incentivo à Família (-R$ 15Bi/ano)
              </button>
              <button
                onClick={() => handleUpdatePoliticaNat('planejamento')}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                  polNat === 'planejamento'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                Planejamento Familiar
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Minimum Wage Management & Presidential Action Box */}
      <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Scale size={20} />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
                Painel da Política de Salário Mínimo do Brasil
              </h2>
              <p className="text-xs text-slate-400">
                O valor do Salário Mínimo é a âncora oficial que define os pisos salariais, benefícios previdenciários e as 5 classes econômicas.
              </p>
            </div>
          </div>
          <div 
            className="text-xs bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800 font-mono"
            title={
              state.detalhesRolagemAcoes
                ? `Rolagem: ${state.detalhesRolagemAcoes.tipo} -> [${
                    state.detalhesRolagemAcoes.tipo === '1d6+1d12'
                      ? `${state.detalhesRolagemAcoes.d6_1} e ${state.detalhesRolagemAcoes.d12}`
                      : `${state.detalhesRolagemAcoes.d6_1} e ${state.detalhesRolagemAcoes.d6_2}`
                  }] = ${state.detalhesRolagemAcoes.total}`
                : ''
            }
          >
            Ações Restantes do Mês: <strong className="text-amber-400">{state.acoesRestantes}</strong> / {state.acoesMaximasTurno}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Direct Wage Adjustment */}
          <div className="lg:col-span-7 space-y-4 bg-slate-950/70 p-5 rounded-xl border border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Sliders size={15} className="text-amber-400" /> Decretar Novo Salário Mínimo (Medida Provisória)
              </span>
              <span className="text-xs font-mono text-amber-300 font-bold">
                R$ {novoValorSM.toLocaleString('pt-BR')},00
              </span>
            </div>

            {/* Slider */}
            <div className="space-y-2">
              <input
                type="range"
                min="1200"
                max="2500"
                step="10"
                value={novoValorSM}
                onChange={(e) => setNovoValorSM(Number(e.target.value))}
                className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>R$ 1.200 (Mínimo)</span>
                <span>R$ 1.518 (Atual)</span>
                <span>R$ 2.000</span>
                <span>R$ 2.500 (Máximo)</span>
              </div>
            </div>

            {/* Quick Adjustment Buttons */}
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleQuickAdd(50)}
                className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 font-mono border border-slate-700 cursor-pointer"
              >
                + R$ 50
              </button>
              <button
                type="button"
                onClick={() => handleQuickAdd(100)}
                className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 font-mono border border-slate-700 cursor-pointer"
              >
                + R$ 100
              </button>
              <button
                type="button"
                onClick={() => setNovoValorSM(Math.round(salarioMinimo * 1.05))}
                className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 font-mono border border-slate-700 cursor-pointer"
              >
                +5% (Inflação)
              </button>
              <button
                type="button"
                onClick={() => setNovoValorSM(Math.round(salarioMinimo * 1.08))}
                className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 font-mono border border-slate-700 cursor-pointer"
              >
                +8% (Aumento Real)
              </button>
              <button
                type="button"
                onClick={() => setNovoValorSM(1518)}
                className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-xs text-slate-400 font-mono border border-slate-800 cursor-pointer"
              >
                Reset (R$ 1.518)
              </button>
            </div>

            {/* Projected Impact Preview */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2 border-t border-slate-900">
              <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 text-center">
                <span className="text-[10px] text-slate-400 block">Variação Imediata</span>
                <strong className={`font-mono text-xs ${diffSimuladaPct >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {diffSimuladaPct >= 0 ? '+' : ''}{diffSimuladaPct}%
                </strong>
              </div>
              <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 text-center">
                <span className="text-[10px] text-slate-400 block">Custo Previdenciário</span>
                <strong className="font-mono text-xs text-amber-300">
                  R$ {custoPrevidenciaSimulado} Bi/ano
                </strong>
              </div>
              <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 text-center">
                <span className="text-[10px] text-slate-400 block">Impacto Orçamentário</span>
                <strong className={`font-mono text-xs ${diffCustoPrev > 0 ? 'text-rose-300' : 'text-emerald-300'}`}>
                  {diffCustoPrev > 0 ? `+R$ ${diffCustoPrev} Bi` : `R$ ${diffCustoPrev} Bi`}
                </strong>
              </div>
            </div>

            {/* Presidential Decree Button */}
            <button
              onClick={handleDecretarSalarioMinimo}
              disabled={state.acoesRestantes <= 0 || novoValorSM === salarioMinimo}
              className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
                state.acoesRestantes > 0 && novoValorSM !== salarioMinimo
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-md shadow-amber-950/40'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
              }`}
            >
              <Sparkles size={16} />
              Publicar Decreto de Novo Salário Mínimo (1 Ação Presidencial)
            </button>
          </div>

          {/* Right Column: Official Valuation Policy Formula */}
          <div className="lg:col-span-5 space-y-3 bg-slate-950/70 p-5 rounded-xl border border-slate-800">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Landmark size={15} className="text-indigo-400" /> Diretriz Oficial de Reajuste
            </span>

            <div className="space-y-2">
              {/* Option 1: INPC + PIB */}
              <button
                type="button"
                onClick={() => handleMudarPolitica('inflacao_pib')}
                className={`w-full p-2.5 rounded-lg text-left text-xs transition-all border cursor-pointer ${
                  politicaAtiva === 'inflacao_pib'
                    ? 'bg-indigo-950/80 border-indigo-500 text-indigo-200'
                    : 'bg-slate-900 hover:bg-slate-850 border-slate-800 text-slate-300'
                }`}
              >
                <div className="flex items-center justify-between font-bold">
                  <span>⚖️ Valorização Real (INPC + PIB)</span>
                  {politicaAtiva === 'inflacao_pib' && <span className="text-[10px] bg-indigo-500 text-slate-950 px-1.5 py-0.2 rounded font-black">ATIVA</span>}
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Repõe a inflação passada e agrega o crescimento real do PIB. Equilíbrio entre poder de compra e sustentabilidade.
                </p>
              </button>

              {/* Option 2: Aumento Real Forte */}
              <button
                type="button"
                onClick={() => handleMudarPolitica('aumento_real_forte')}
                className={`w-full p-2.5 rounded-lg text-left text-xs transition-all border cursor-pointer ${
                  politicaAtiva === 'aumento_real_forte'
                    ? 'bg-amber-950/80 border-amber-500 text-amber-200'
                    : 'bg-slate-900 hover:bg-slate-850 border-slate-800 text-slate-300'
                }`}
              >
                <div className="flex items-center justify-between font-bold">
                  <span>🚀 Aumento Real Agressivo (+3.5% acima do PIB)</span>
                  {politicaAtiva === 'aumento_real_forte' && <span className="text-[10px] bg-amber-500 text-slate-950 px-1.5 py-0.2 rounded font-black">ATIVA</span>}
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Ganhos expressivos para as Classes D e E e sindicatos, elevando o consumo no comércio, mas pressiona custos empresariais e da Previdência.
                </p>
              </button>

              {/* Option 3: Apenas Inflação */}
              <button
                type="button"
                onClick={() => handleMudarPolitica('apenas_inflacao')}
                className={`w-full p-2.5 rounded-lg text-left text-xs transition-all border cursor-pointer ${
                  politicaAtiva === 'apenas_inflacao'
                    ? 'bg-sky-950/80 border-sky-500 text-sky-200'
                    : 'bg-slate-900 hover:bg-slate-850 border-slate-800 text-slate-300'
                }`}
              >
                <div className="flex items-center justify-between font-bold">
                  <span>🛡️ Apenas Correção da Inflação (INPC)</span>
                  {politicaAtiva === 'apenas_inflacao' && <span className="text-[10px] bg-sky-500 text-slate-950 px-1.5 py-0.2 rounded font-black">ATIVA</span>}
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Protege o poder de compra sem expansão fiscal. Agrada o mercado financeiro e controla gastos do INSS.
                </p>
              </button>

              {/* Option 4: Congelamento Nominal */}
              <button
                type="button"
                onClick={() => handleMudarPolitica('congelado')}
                className={`w-full p-2.5 rounded-lg text-left text-xs transition-all border cursor-pointer ${
                  politicaAtiva === 'congelado'
                    ? 'bg-rose-950/80 border-rose-500 text-rose-200'
                    : 'bg-slate-900 hover:bg-slate-850 border-slate-800 text-slate-300'
                }`}
              >
                <div className="flex items-center justify-between font-bold">
                  <span>⚠️ Congelamento Nominal</span>
                  {politicaAtiva === 'congelado' && <span className="text-[10px] bg-rose-500 text-slate-950 px-1.5 py-0.2 rounded font-black">ATIVA</span>}
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Sem reajuste monetário para conter o déficit fiscal emergencial. Gera forte desgaste com trabalhadores e centrais sindicais.
                </p>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 5 Social Classes Breakdown Section Rigorously Defined by SM */}
      <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Users size={20} className="text-amber-400" />
            <div>
              <h2 className="text-base font-bold text-slate-100">
                Estrutura das 5 Classes Sociais (Definidas por Faixas de Salário Mínimo)
              </h2>
              <p className="text-xs text-slate-400">
                Estratificação oficial da pirâmide de renda no Brasil com base no Salário Mínimo de R$ {salarioMinimo.toLocaleString('pt-BR')},00.
              </p>
            </div>
          </div>
          <div className="text-xs text-slate-400 font-mono">
            População Total: <strong className="text-slate-200">{populacao.toFixed(1)} Mi Cidadãos</strong>
          </div>
        </div>

        {/* 5 Classes Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3.5">
          {/* Classe E */}
          <div className="bg-slate-950 p-4 rounded-xl border border-rose-900/40 space-y-2.5 hover:border-rose-700/80 transition-colors shadow-sm">
            <div className="flex items-center justify-between">
              <span className="font-bold text-rose-400 text-sm">{classes.classeE.nome}</span>
              <span className="text-xs font-mono font-bold text-slate-200">{classes.classeE.populacaoMilhoes.toFixed(1)}M</span>
            </div>
            
            {/* Faixa SM Badge */}
            <div className="px-2 py-1 rounded bg-rose-950/70 border border-rose-900/60 text-[11px] font-mono text-rose-300 font-bold">
              {classes.classeE.faixaSalariosMinimos}
            </div>

            <div className="text-xs text-slate-300">
              Renda Familiar: <strong className="text-rose-200">Até R$ {(salarioMinimo || 1518).toLocaleString('pt-BR')}</strong>
            </div>

            <div className="text-xs text-slate-400">
              Renda Média: <strong className="text-slate-200">R$ {(classes.classeE?.rendaMediaMensal ?? 1184).toLocaleString('pt-BR')}/mês</strong>
            </div>

            <div className="text-xs text-slate-400">
              Cesta Consumo: <strong className="text-amber-300">R$ {(classes.classeE?.custoCestaConsumoAtual || 0).toLocaleString('pt-BR')}</strong>
            </div>

            <div className="text-xs text-slate-400">
              Poupança Total: <strong className="text-slate-200">R$ {(classes.classeE?.poupancaAcumuladaBi ?? 8.5).toFixed(1)} Bi</strong>
            </div>

            <div className="pt-2 border-t border-slate-900 text-[11px] text-slate-400">
              Desemprego: <strong className="text-rose-400 font-mono">{classes.classeE?.taxaDesempregoPct ?? 14.2}%</strong>
            </div>

            <div className="text-[11px] text-slate-400">
              Saldo Familiar: <strong className={`font-mono ${(classes.classeE?.saldoMensalFamiliar || 0) >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {(classes.classeE?.saldoMensalFamiliar || 0) >= 0 ? '+' : ''}R$ {classes.classeE?.saldoMensalFamiliar || 0}
              </strong>
            </div>

            <div className="text-[11px] text-slate-400">
              Escolaridade: <span className="text-rose-300 font-semibold">Ensino Fundamental</span>
            </div>

            <div className="text-[10px] text-slate-500 italic pt-1 border-t border-slate-900">
              Aprovação Governo: <strong className="text-slate-300">{state.popularidade?.classes?.classe_de || 50}%</strong>
            </div>
          </div>

          {/* Classe D */}
          <div className="bg-slate-950 p-4 rounded-xl border border-amber-900/40 space-y-2.5 hover:border-amber-700/80 transition-colors shadow-sm">
            <div className="flex items-center justify-between">
              <span className="font-bold text-amber-400 text-sm">{classes.classeD.nome}</span>
              <span className="text-xs font-mono font-bold text-slate-200">{(classes.classeD?.populacaoMilhoes ?? 68.0).toFixed(1)}M</span>
            </div>

            {/* Faixa SM Badge */}
            <div className="px-2 py-1 rounded bg-amber-950/70 border border-amber-900/60 text-[11px] font-mono text-amber-300 font-bold">
              {classes.classeD.faixaSalariosMinimos}
            </div>

            <div className="text-xs text-slate-300">
              Renda Familiar: <strong className="text-amber-200">R$ {(salarioMinimo || 1518).toLocaleString('pt-BR')} a R$ {((salarioMinimo || 1518) * 2).toLocaleString('pt-BR')}</strong>
            </div>

            <div className="text-xs text-slate-400">
              Renda Média: <strong className="text-slate-200">R$ {(classes.classeD?.rendaMediaMensal ?? 2277).toLocaleString('pt-BR')}/mês</strong>
            </div>

            <div className="text-xs text-slate-400">
              Cesta Consumo: <strong className="text-amber-300">R$ {(classes.classeD?.custoCestaConsumoAtual || 0).toLocaleString('pt-BR')}</strong>
            </div>

            <div className="text-xs text-slate-400">
              Poupança Total: <strong className="text-slate-200">R$ {(classes.classeD?.poupancaAcumuladaBi ?? 42.0).toFixed(1)} Bi</strong>
            </div>

            <div className="pt-2 border-t border-slate-900 text-[11px] text-slate-400">
              Desemprego: <strong className="text-amber-400 font-mono">{classes.classeD?.taxaDesempregoPct ?? 9.5}%</strong>
            </div>

            <div className="text-[11px] text-slate-400">
              Saldo Familiar: <strong className={`font-mono ${(classes.classeD?.saldoMensalFamiliar || 0) >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {(classes.classeD?.saldoMensalFamiliar || 0) >= 0 ? '+' : ''}R$ {classes.classeD?.saldoMensalFamiliar || 0}
              </strong>
            </div>

            <div className="text-[11px] text-slate-400">
              Escolaridade: <span className="text-amber-300 font-semibold">Ensino Médio Incompleto</span>
            </div>

            <div className="text-[10px] text-slate-500 italic pt-1 border-t border-slate-900">
              Aprovação Governo: <strong className="text-slate-300">{state.popularidade?.classes?.classe_de || 50}%</strong>
            </div>
          </div>

          {/* Classe C */}
          <div className="bg-slate-950 p-4 rounded-xl border border-sky-900/40 space-y-2.5 hover:border-sky-700/80 transition-colors shadow-sm">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sky-400 text-sm">{classes.classeC.nome}</span>
              <span className="text-xs font-mono font-bold text-slate-200">{(classes.classeC?.populacaoMilhoes ?? 75.0).toFixed(1)}M</span>
            </div>

            {/* Faixa SM Badge */}
            <div className="px-2 py-1 rounded bg-sky-950/70 border border-sky-900/60 text-[11px] font-mono text-sky-300 font-bold">
              {classes.classeC.faixaSalariosMinimos}
            </div>

            <div className="text-xs text-slate-300">
              Renda Familiar: <strong className="text-sky-200">R$ {((salarioMinimo || 1518) * 2).toLocaleString('pt-BR')} a R$ {((salarioMinimo || 1518) * 5).toLocaleString('pt-BR')}</strong>
            </div>

            <div className="text-xs text-slate-400">
              Renda Média: <strong className="text-slate-200">R$ {(classes.classeC?.rendaMediaMensal ?? 5313).toLocaleString('pt-BR')}/mês</strong>
            </div>

            <div className="text-xs text-slate-400">
              Cesta Consumo: <strong className="text-amber-300">R$ {(classes.classeC?.custoCestaConsumoAtual || 0).toLocaleString('pt-BR')}</strong>
            </div>

            <div className="text-xs text-slate-400">
              Poupança Total: <strong className="text-slate-200">R$ {(classes.classeC?.poupancaAcumuladaBi ?? 185.0).toFixed(1)} Bi</strong>
            </div>

            <div className="pt-2 border-t border-slate-900 text-[11px] text-slate-400">
              Desemprego: <strong className="text-sky-400 font-mono">{classes.classeC?.taxaDesempregoPct ?? 6.2}%</strong>
            </div>

            <div className="text-[11px] text-slate-400">
              Saldo Familiar: <strong className={`font-mono ${(classes.classeC?.saldoMensalFamiliar || 0) >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {(classes.classeC?.saldoMensalFamiliar || 0) >= 0 ? '+' : ''}R$ {classes.classeC?.saldoMensalFamiliar || 0}
              </strong>
            </div>

            <div className="text-[11px] text-slate-400">
              Escolaridade: <span className="text-sky-300 font-semibold">Formação Técnica</span>
            </div>

            <div className="text-[10px] text-slate-500 italic pt-1 border-t border-slate-900">
              Aprovação Governo: <strong className="text-slate-300">{state.popularidade?.classes?.classe_c || 50}%</strong>
            </div>
          </div>

          {/* Classe B */}
          <div className="bg-slate-950 p-4 rounded-xl border border-emerald-900/40 space-y-2.5 hover:border-emerald-700/80 transition-colors shadow-sm">
            <div className="flex items-center justify-between">
              <span className="font-bold text-emerald-400 text-sm">{classes.classeB.nome}</span>
              <span className="text-xs font-mono font-bold text-slate-200">{(classes.classeB?.populacaoMilhoes ?? 30.0).toFixed(1)}M</span>
            </div>

            {/* Faixa SM Badge */}
            <div className="px-2 py-1 rounded bg-emerald-950/70 border border-emerald-900/60 text-[11px] font-mono text-emerald-300 font-bold">
              {classes.classeB.faixaSalariosMinimos}
            </div>

            <div className="text-xs text-slate-300">
              Renda Familiar: <strong className="text-emerald-200">R$ {((salarioMinimo || 1518) * 5).toLocaleString('pt-BR')} a R$ {((salarioMinimo || 1518) * 10).toLocaleString('pt-BR')}</strong>
            </div>

            <div className="text-xs text-slate-400">
              Renda Média: <strong className="text-slate-200">R$ {(classes.classeB?.rendaMediaMensal ?? 11385).toLocaleString('pt-BR')}/mês</strong>
            </div>

            <div className="text-xs text-slate-400">
              Cesta Consumo: <strong className="text-amber-300">R$ {(classes.classeB?.custoCestaConsumoAtual || 0).toLocaleString('pt-BR')}</strong>
            </div>

            <div className="text-xs text-slate-400">
              Poupança Total: <strong className="text-slate-200">R$ {(classes.classeB?.poupancaAcumuladaBi ?? 340.0).toFixed(1)} Bi</strong>
            </div>

            <div className="pt-2 border-t border-slate-900 text-[11px] text-slate-400">
              Desemprego: <strong className="text-emerald-400 font-mono">{classes.classeB?.taxaDesempregoPct ?? 3.8}%</strong>
            </div>

            <div className="text-[11px] text-slate-400">
              Saldo Familiar: <strong className={`font-mono ${(classes.classeB?.saldoMensalFamiliar || 0) >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {(classes.classeB?.saldoMensalFamiliar || 0) >= 0 ? '+' : ''}R$ {classes.classeB?.saldoMensalFamiliar || 0}
              </strong>
            </div>

            <div className="text-[11px] text-slate-400">
              Escolaridade: <span className="text-emerald-300 font-bold">🎓 Ensino Superior</span>
            </div>

            <div className="text-[10px] text-slate-500 italic pt-1 border-t border-slate-900">
              Aprovação Governo: <strong className="text-slate-300">{state.popularidade?.classes?.classe_ab || 50}%</strong>
            </div>
          </div>

          {/* Classe A */}
          <div className="bg-slate-950 p-4 rounded-xl border border-purple-900/40 space-y-2.5 hover:border-purple-700/80 transition-colors shadow-sm">
            <div className="flex items-center justify-between">
              <span className="font-bold text-purple-400 text-sm">{classes.classeA.nome}</span>
              <span className="text-xs font-mono font-bold text-slate-200">{(classes.classeA?.populacaoMilhoes ?? 12.0).toFixed(1)}M</span>
            </div>

            {/* Faixa SM Badge */}
            <div className="px-2 py-1 rounded bg-purple-950/70 border border-purple-900/60 text-[11px] font-mono text-purple-300 font-bold">
              {classes.classeA.faixaSalariosMinimos}
            </div>

            <div className="text-xs text-slate-300">
              Renda Familiar: <strong className="text-purple-200">Acima de R$ {((salarioMinimo || 1518) * 10).toLocaleString('pt-BR')}</strong>
            </div>

            <div className="text-xs text-slate-400">
              Renda Média: <strong className="text-slate-200">R$ {(classes.classeA?.rendaMediaMensal ?? 27324).toLocaleString('pt-BR')}/mês</strong>
            </div>

            <div className="text-xs text-slate-400">
              Cesta Consumo: <strong className="text-amber-300">R$ {(classes.classeA?.custoCestaConsumoAtual || 0).toLocaleString('pt-BR')}</strong>
            </div>

            <div className="text-xs text-slate-400">
              Poupança Total: <strong className="text-slate-200">R$ {(classes.classeA?.poupancaAcumuladaBi ?? 620.0).toFixed(1)} Bi</strong>
            </div>

            <div className="pt-2 border-t border-slate-900 text-[11px] text-slate-400">
              Desemprego: <strong className="text-purple-400 font-mono">{classes.classeA?.taxaDesempregoPct ?? 2.1}%</strong>
            </div>

            <div className="text-[11px] text-slate-400">
              Saldo Familiar: <strong className={`font-mono ${(classes.classeA.saldoMensalFamiliar || 0) >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {(classes.classeA.saldoMensalFamiliar || 0) >= 0 ? '+' : ''}R$ {classes.classeA.saldoMensalFamiliar || 0}
              </strong>
            </div>

            <div className="text-[11px] text-slate-400">
              Escolaridade: <span className="text-purple-300 font-bold">🎓 Superior + Capital</span>
            </div>

            <div className="text-[10px] text-slate-500 italic pt-1 border-t border-slate-900">
              Aprovação Governo: <strong className="text-slate-300">{state.popularidade?.classes?.classe_ab || 50}%</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Public Services Impact & Funding Section */}
      <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Landmark size={20} className="text-indigo-400" />
            <div>
              <h2 className="text-base font-bold text-slate-100">
                Serviços Públicos Essenciais da União
              </h2>
              <p className="text-xs text-slate-400">
                Garantia de saúde, educação, transporte e segurança fornecidos pelo Estado para sustentar a população.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* SUS & Health */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-rose-400 flex items-center gap-1.5">
                <HeartPulse size={16} /> Saúde Pública & SUS (t06)
              </span>
              <span className="text-xs font-bold font-mono text-emerald-400">{saudeCov}% Cobertura</span>
            </div>
            <p className="text-xs text-slate-400">
              Garante leitos, cirurgias e medicamentos gratuitos. Eleva a expectativa de vida e a longevidade ativa.
            </p>
            <div className="pt-2 border-t border-slate-900 flex justify-between text-[11px] text-slate-400">
              <span>Custo Anual da União:</span>
              <strong className="text-slate-200 font-mono">R$ {saudeSeg?.custoManutencaoUniaoBi || 45} Bi</strong>
            </div>
          </div>

          {/* Education */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-indigo-400 flex items-center gap-1.5">
                <GraduationCap size={16} /> Educação & Universidades (t07)
              </span>
              <span className="text-xs font-bold font-mono text-emerald-400">{educacaoCov}% Cobertura</span>
            </div>
            <p className="text-xs text-slate-400">
              Fornece ensino técnico e superior público. Indispensável para formar diplomatas, engenheiros e programadores.
            </p>
            <div className="pt-2 border-t border-slate-900 flex justify-between text-[11px] text-slate-400">
              <span>Custo Anual da União:</span>
              <strong className="text-slate-200 font-mono">R$ {educacaoSeg?.custoManutencaoUniaoBi || 38} Bi</strong>
            </div>
          </div>

          {/* Public Transit */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                <Bus size={16} /> Transporte Urbano & Metrôs (t04)
              </span>
              <span className="text-xs font-bold font-mono text-emerald-400">{transporteCov}% Cobertura</span>
            </div>
            <p className="text-xs text-slate-400">
              Transporta a mão de obra das classes vulneráveis e trabalhadoras da periferia aos centros produtivos.
            </p>
            <div className="pt-2 border-t border-slate-900 flex justify-between text-[11px] text-slate-400">
              <span>Custo Anual da União:</span>
              <strong className="text-slate-200 font-mono">R$ {transporteSeg?.custoManutencaoUniaoBi || 28} Bi</strong>
            </div>
          </div>

          {/* Security */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-sky-400 flex items-center gap-1.5">
                <Shield size={16} /> Segurança Pública (t13)
              </span>
              <span className="text-xs font-bold font-mono text-emerald-400">{segurancaCov}% Cobertura</span>
            </div>
            <p className="text-xs text-slate-400">
              Protege o patrimônio privado e comercial, incentivando investimentos e abertura de novos negócios.
            </p>
            <div className="pt-2 border-t border-slate-900 flex justify-between text-[11px] text-slate-400">
              <span>Custo Anual da União:</span>
              <strong className="text-slate-200 font-mono">R$ {segurancaSeg?.custoManutencaoUniaoBi || 32} Bi</strong>
            </div>
          </div>

          {/* Sanitation */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                <Droplet size={16} /> Saneamento & Água (t11)
              </span>
              <span className="text-xs font-bold font-mono text-emerald-400">{saneamentoCov}% Cobertura</span>
            </div>
            <p className="text-xs text-slate-400">
              Previne endemias e reduz mortalidade infantil, diminuindo a sobrecarga das emergências dos hospitais.
            </p>
            <div className="pt-2 border-t border-slate-900 flex justify-between text-[11px] text-slate-400">
              <span>Custo Anual da União:</span>
              <strong className="text-slate-200 font-mono">R$ {saneamentoSeg?.custoManutencaoUniaoBi || 22} Bi</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
