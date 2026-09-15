import React, { useState, useMemo, useEffect } from 'react';
import { GameState, AnnualBudgetPlan, PoliticaSalarioMinimo, PoliticalParty } from '../types';
import { sound } from '../utils/audio';
import confetti from 'canvas-confetti';
import {
  calculateBudgetFinancials,
  submitBudgetToCongress,
  sancionarOrcamentoIntegral,
  vetarOrcamentoParcialOuTotal
} from '../utils/annualBudgetLogic';
import {
  Landmark,
  DollarSign,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  FileText,
  Users,
  Building2,
  Shield,
  Heart,
  GraduationCap,
  Sparkles,
  Scale,
  Percent,
  Coins,
  ChevronRight,
  Vote,
  Briefcase,
  X,
  HelpCircle
} from 'lucide-react';

interface AnnualBudgetModalProps {
  state: GameState;
  onClose: () => void;
  onUpdateState: (newState: GameState) => void;
  onToast: (msg: string) => void;
}

export const AnnualBudgetModal: React.FC<AnnualBudgetModalProps> = ({
  state,
  onClose,
  onUpdateState,
  onToast
}) => {
  const currentAno = state.ano || 1;
  const currentPlan = state.planoOrcamentarioAnual;

  // Local draft inputs for the Executive Proposal
  const impostoUnicoAtivo = currentPlan?.impostoUnicoAtivo ?? state.impostoUnicoAtivo ?? false;

  const [aliquotaImposto, setAliquotaImposto] = useState<number>(
    currentPlan?.aliquotaImposto || state.aliquotaImposto || 33.0
  );
  const [impostoConsumo, setImpostoConsumo] = useState<number>(
    currentPlan?.impostoConsumo || state.impostoConsumo || 15.0
  );
  const [impostoIndustria, setImpostoIndustria] = useState<number>(
    currentPlan?.impostoIndustria || state.impostoIndustria || 10.0
  );
  const [impostoRenda, setImpostoRenda] = useState<number>(
    currentPlan?.impostoRenda || state.impostoRenda || 8.0
  );

  // Sync separated taxes to overall aliquotaImposto if traditional system is active
  useEffect(() => {
    if (!impostoUnicoAtivo) {
      setAliquotaImposto(Number((impostoConsumo + impostoIndustria + impostoRenda).toFixed(1)));
    }
  }, [impostoConsumo, impostoIndustria, impostoRenda, impostoUnicoAtivo]);

  // Sync separated taxes if single tax (IVA) is active
  useEffect(() => {
    if (impostoUnicoAtivo) {
      const consumptionPart = Number((aliquotaImposto * 0.6).toFixed(1));
      const incomePart = Number((aliquotaImposto * 0.4).toFixed(1));
      setImpostoConsumo(consumptionPart);
      setImpostoIndustria(0.0);
      setImpostoRenda(incomePart);
    }
  }, [aliquotaImposto, impostoUnicoAtivo]);

  const [emendasParlamentaresBi, setEmendasParlamentaresBi] = useState<number>(
    currentPlan?.emendasParlamentaresBi || state.congresso.emendasOrcamentoTotal || 42.0
  );
  const [pctEmendasObrigatorias, setPctEmendasObrigatorias] = useState<number>(
    currentPlan?.pctEmendasObrigatorias || 70
  );
  const [saudeBi, setSaudeBi] = useState<number>(currentPlan?.saudeBi || 55.0);
  const [educacaoBi, setEducacaoBi] = useState<number>(currentPlan?.educacaoBi || 45.0);
  const [segurancaBi, setSegurancaBi] = useState<number>(currentPlan?.segurancaBi || 35.0);
  const [infraestruturaBi, setInfraestruturaBi] = useState<number>(
    currentPlan?.infraestruturaBi || state.investimentoInfra || 30.0
  );
  const [subsidiosIncentivosBi, setSubsidiosIncentivosBi] = useState<number>(
    currentPlan?.subsidiosIncentivosBi || 25.0
  );
  const [salarioMinimoProposto, setSalarioMinimoProposto] = useState<number>(
    currentPlan?.salarioMinimoProposto || state.economia.salarioMinimo || 1518
  );
  const [politicaSalarioMinimo, setPoliticaSalarioMinimo] = useState<PoliticaSalarioMinimo>(
    currentPlan?.politicaSalarioMinimo || state.economia.politicaSalarioMinimo || 'inflacao_pib'
  );

  // Individual Ministry Allocations in LOA
  const [orcamentoMinisterios, setOrcamentoMinisterios] = useState<Record<string, number>>(() => {
    if (currentPlan?.orcamentoMinisterios && Object.keys(currentPlan.orcamentoMinisterios).length > 0) {
      return { ...currentPlan.orcamentoMinisterios };
    }
    const map: Record<string, number> = {};
    (state.ministros || []).forEach(m => {
      const key = m.pasta || m.id;
      if (key) map[key] = m.orcamentoMinisterioMi || 5000;
    });
    return map;
  });

  // Veto options state
  const [vetouAumentoEmendas, setVetouAumentoEmendas] = useState<boolean>(true);
  const [vetouCortesSociais, setVetouCortesSociais] = useState<boolean>(true);
  const [vetouSubsidios, setVetouSubsidios] = useState<boolean>(false);
  const [vetouTotalmente, setVetouTotalmente] = useState<boolean>(false);

  // Active step navigation: 'elaboracao' | 'tramitacao' | 'sancao_veto' | 'apreciacao_vetos' | 'conclusao'
  const [activeStep, setActiveStep] = useState<
    'elaboracao' | 'tramitacao' | 'sancao_veto' | 'apreciacao_vetos' | 'conclusao'
  >(() => {
    if (!currentPlan || currentPlan.status === 'proposta_executivo') return 'elaboracao';
    if (currentPlan.status === 'aguardando_sancao') return 'sancao_veto';
    if (currentPlan.status === 'apreciacao_vetos') return 'apreciacao_vetos';
    if (currentPlan.status === 'promulgado') return 'conclusao';
    return 'elaboracao';
  });

  // Total efetivamente distribuído entre os ministérios
  const somaMinisteriosMi = useMemo(() => {
    return Object.values(orcamentoMinisterios).reduce((acc: number, v: number) => acc + (v || 0), 0);
  }, [orcamentoMinisterios]);

  const somaMinisteriosBi = Number((somaMinisteriosMi / 1000).toFixed(1));

  // Handler for updating ministry budget and syncing service domain variables
  const handleUpdateMinisterioBudget = (key: string, pastaName: string, valueMi: number) => {
    setOrcamentoMinisterios(prev => ({
      ...prev,
      [key]: valueMi
    }));

    const pastaLower = (pastaName || key).toLowerCase();
    const biVal = Number((valueMi / 1000).toFixed(1));

    if (pastaLower.includes('saúde') || pastaLower.includes('saude')) {
      setSaudeBi(biVal);
    } else if (pastaLower.includes('educação') || pastaLower.includes('educacao') || pastaLower.includes('mec')) {
      setEducacaoBi(biVal);
    } else if (pastaLower.includes('justiça') || pastaLower.includes('segurança') || pastaLower.includes('defesa')) {
      setSegurancaBi(biVal);
    } else if (pastaLower.includes('infraestrutura') || pastaLower.includes('cidades') || pastaLower.includes('transportes')) {
      setInfraestruturaBi(biVal);
    } else if (pastaLower.includes('agricultura') || pastaLower.includes('fazenda') || pastaLower.includes('desenvolvimento') || pastaLower.includes('agro')) {
      setSubsidiosIncentivosBi(biVal);
    }
  };

  // Helper function to map ministries to their service domain details
  const getMinistryServiceInfo = (pastaName: string) => {
    const p = (pastaName || '').toLowerCase();
    if (p.includes('saúde') || p.includes('saude')) {
      return {
        icon: <Heart size={16} className="text-rose-400" />,
        tag: 'Saúde Pública & SUS',
        desc: 'Financiamento de leitos, postos de saúde, hospitais federais e medicamentos.',
        accent: 'accent-rose-500',
        badgeBg: 'bg-rose-950/60 text-rose-300 border-rose-800/50'
      };
    }
    if (p.includes('educação') || p.includes('educacao') || p.includes('mec')) {
      return {
        icon: <GraduationCap size={16} className="text-emerald-400" />,
        tag: 'Educação & Universidades',
        desc: 'FUNDEB, bolsas de pesquisa, creches e universidades federais.',
        accent: 'accent-emerald-500',
        badgeBg: 'bg-emerald-950/60 text-emerald-300 border-emerald-800/50'
      };
    }
    if (p.includes('justiça') || p.includes('segurança') || p.includes('defesa')) {
      return {
        icon: <Shield size={16} className="text-blue-400" />,
        tag: 'Segurança Pública & Polícia Federal',
        desc: 'Forças policiais, inteligência federal, presídios e controle de fronteiras.',
        accent: 'accent-blue-500',
        badgeBg: 'bg-blue-950/60 text-blue-300 border-blue-800/50'
      };
    }
    if (p.includes('infraestrutura') || p.includes('cidades') || p.includes('transportes')) {
      return {
        icon: <Building2 size={16} className="text-amber-400" />,
        tag: 'Infraestrutura, Rodovias & Obras (PAC)',
        desc: 'Rodovias, ferrovias, portos, saneamento básico e mobilidade urbana.',
        accent: 'accent-amber-500',
        badgeBg: 'bg-amber-950/60 text-amber-300 border-amber-800/50'
      };
    }
    if (p.includes('agricultura') || p.includes('agro') || p.includes('pecuária')) {
      return {
        icon: <Coins size={16} className="text-violet-400" />,
        tag: 'Plano Safra & Subsídios Agrícolas',
        desc: 'Crédito subsidiado para o agronegócio e incentivos à produção.',
        accent: 'accent-violet-500',
        badgeBg: 'bg-violet-950/60 text-violet-300 border-violet-800/50'
      };
    }
    if (p.includes('fazenda') || p.includes('economia')) {
      return {
        icon: <DollarSign size={16} className="text-teal-400" />,
        tag: 'Gestão Fiscal & Incentivos Industriais',
        desc: 'Arrecadação tributária, política fiscal e incentivos à manufatura.',
        accent: 'accent-teal-500',
        badgeBg: 'bg-teal-950/60 text-teal-300 border-teal-800/50'
      };
    }
    if (p.includes('meio ambiente') || p.includes('clima')) {
      return {
        icon: <Sparkles size={16} className="text-emerald-300" />,
        tag: 'Preservação & Fiscalização (IBAMA)',
        desc: 'Combate ao desmatamento, fiscalização ambiental e projetos de bioeconomia.',
        accent: 'accent-emerald-400',
        badgeBg: 'bg-emerald-950/60 text-emerald-300 border-emerald-800/50'
      };
    }
    if (p.includes('minas') || p.includes('energia')) {
      return {
        icon: <TrendingUp size={16} className="text-yellow-400" />,
        tag: 'Energia, Mineração & Matriz Elétrica',
        desc: 'Expansão de linhas de transmissão, petróleo (Pré-Sal) e transição energética.',
        accent: 'accent-yellow-500',
        badgeBg: 'bg-yellow-950/60 text-yellow-300 border-yellow-800/50'
      };
    }
    if (p.includes('relações') || p.includes('itamaraty')) {
      return {
        icon: <Users size={16} className="text-cyan-400" />,
        tag: 'Diplomacia & Política Externa',
        desc: 'Rede de embaixadas, comércio exterior e acordos internacionais.',
        accent: 'accent-cyan-500',
        badgeBg: 'bg-cyan-950/60 text-cyan-300 border-cyan-800/50'
      };
    }
    return {
      icon: <Briefcase size={16} className="text-indigo-400" />,
      tag: 'Gestão Pública & Programas Federais',
      desc: 'Custeio das atividades ministeriais, articulação e diretrizes.',
      accent: 'accent-indigo-500',
      badgeBg: 'bg-indigo-950/60 text-indigo-300 border-indigo-800/50'
    };
  };

  // Calculate live financials for Executive draft
  const liveFinancials = useMemo(() => {
    return calculateBudgetFinancials(
      {
        aliquotaImposto,
        emendasParlamentaresBi,
        saudeBi,
        educacaoBi,
        segurancaBi,
        infraestruturaBi,
        subsidiosIncentivosBi,
        salarioMinimoProposto,
        orcamentoMinisterios
      },
      state
    );
  }, [
    aliquotaImposto,
    emendasParlamentaresBi,
    saudeBi,
    educacaoBi,
    segurancaBi,
    infraestruturaBi,
    subsidiosIncentivosBi,
    salarioMinimoProposto,
    orcamentoMinisterios,
    state
  ]);

  // Handle Submission to Congress
  const handleSubmitToCongress = () => {
    sound.playClick();
    const result = submitBudgetToCongress(state, {
      aliquotaImposto,
      impostoConsumo,
      impostoIndustria,
      impostoRenda,
      impostoUnicoAtivo,
      emendasParlamentaresBi,
      pctEmendasObrigatorias,
      pctEmendasDiscricionarias: 100 - pctEmendasObrigatorias,
      saudeBi,
      educacaoBi,
      segurancaBi,
      infraestruturaBi,
      subsidiosIncentivosBi,
      salarioMinimoProposto,
      politicaSalarioMinimo,
      orcamentoMinisterios
    });

    onUpdateState(result.state);
    onToast(result.message);
    setActiveStep('tramitacao');
  };

  // Handle Full Sanction
  const handleSancionarIntegral = () => {
    sound.playClick();
    const result = sancionarOrcamentoIntegral(state);
    onUpdateState(result.state);
    onToast(result.message);
    confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
    setActiveStep('conclusao');
  };

  // Handle Veto Submission
  const handleSubmeterVetos = () => {
    sound.playClick();
    const result = vetarOrcamentoParcialOuTotal(state, {
      vetouAumentoEmendas,
      vetouCortesSociais,
      vetouSubsidios,
      vetouTotalmente
    });
    onUpdateState(result.state);
    onToast(result.message);
    setActiveStep('apreciacao_vetos');
  };

  const plan = state.planoOrcamentarioAnual;
  const mods = plan?.modificacoesCongresso;
  const votacao = plan?.votacaoCongresso;
  const apreciacao = plan?.apreciacaoVetos;
  const orcamentoFinal = plan?.orcamentoFinal;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-amber-500/40 rounded-2xl w-full max-w-5xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-slate-900 via-amber-950/30 to-slate-900 border-b border-amber-500/30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#060911] border border-[#d4af37]/50 rounded-md text-[#d4af37]">
              <Landmark size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="stamp-official">🏛️ EXERCÍCIO ORÇAMENTÁRIO OFICIAL</span>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <h2 className="text-lg sm:text-xl font-bold font-serif tracking-wider uppercase text-slate-100">
                  Plano Orçamentário Anual (PLOA / LOA)
                </h2>
                <span className="badge-executive">
                  Exercício Ano {currentAno}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Diretrizes Fiscais, Gastos Públicos, Emendas Parlamentares e Repasses Partidários (Art. 165 CF/88)
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Workflow Progress Breadcrumb */}
        <div className="bg-slate-950 px-4 py-2.5 border-b border-slate-800 flex items-center justify-between text-xs overflow-x-auto no-scrollbar gap-2">
          <div
            className={`flex items-center gap-1.5 whitespace-nowrap font-semibold ${
              activeStep === 'elaboracao' ? 'text-amber-400' : 'text-slate-400'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-[10px]">
              1
            </span>
            <span>Proposta do Executivo</span>
          </div>
          <ChevronRight size={14} className="text-slate-600 shrink-0" />

          <div
            className={`flex items-center gap-1.5 whitespace-nowrap font-semibold ${
              activeStep === 'tramitacao' ? 'text-amber-400' : 'text-slate-400'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-[10px]">
              2
            </span>
            <span>Tramitação CMO & Congresso</span>
          </div>
          <ChevronRight size={14} className="text-slate-600 shrink-0" />

          <div
            className={`flex items-center gap-1.5 whitespace-nowrap font-semibold ${
              activeStep === 'sancao_veto' || activeStep === 'apreciacao_vetos' ? 'text-amber-400' : 'text-slate-400'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-[10px]">
              3
            </span>
            <span>Sanção, Vetos & Sessão</span>
          </div>
          <ChevronRight size={14} className="text-slate-600 shrink-0" />

          <div
            className={`flex items-center gap-1.5 whitespace-nowrap font-semibold ${
              activeStep === 'conclusao' ? 'text-emerald-400' : 'text-slate-400'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-[10px]">
              4
            </span>
            <span>Promulgação & Fundos Partidários</span>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* STEP 1: ELABORAÇÃO DA PROPOSTA PELO EXECUTIVO */}
          {activeStep === 'elaboracao' && (
            <div className="space-y-6">
              {/* Intro Banner */}
              <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-start gap-3">
                <Sparkles size={20} className="text-amber-400 shrink-0 mt-0.5" />
                <div className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  <strong className="text-amber-300">Mensagem Orçamentária Presidencial:</strong> No início de cada ano
                  de mandato, o Presidente da República define a proposta de alocação de recursos federais. O texto
                  será submetido à Comissão Mista de Orçamento (CMO) e ao Plenário do Congresso Nacional para votação,
                  onde deputados e senadores poderão propor emendas e remanejamentos.
                </div>
              </div>

              {/* Real-time Fiscal Impact Display */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-950 p-4 rounded-xl border border-slate-800">
                <div>
                  <div className="text-[11px] text-slate-400 font-medium">Receita Estimada (União)</div>
                  <div className="text-base sm:text-lg font-black text-emerald-400">
                    R$ {liveFinancials.receitaTotalEstimadaBi} Bi
                  </div>
                  <div className="text-[10px] text-slate-400">Carga Tributária: {aliquotaImposto.toFixed(1)}% PIB</div>
                </div>

                <div>
                  <div className="text-[11px] text-slate-400 font-medium">Despesas Obrigatórias</div>
                  <div className="text-base sm:text-lg font-black text-slate-200">
                    R$ {liveFinancials.despesasObrigatoriasBi} Bi
                  </div>
                  <div className="text-[10px] text-slate-400">Previdência, Folha e Dívida</div>
                </div>

                <div>
                  <div className="text-[11px] text-slate-400 font-medium">Gastos Discricionários</div>
                  <div className="text-base sm:text-lg font-black text-amber-300">
                    R$ {liveFinancials.despesasDiscricionariasBi} Bi
                  </div>
                  <div className="text-[10px] text-slate-400">Saúde, Infra, Emendas, etc.</div>
                </div>

                <div>
                  <div className="text-[11px] text-slate-400 font-medium">Resultado Primário Projetado</div>
                  <div
                    className={`text-base sm:text-lg font-black ${
                      liveFinancials.resultadoPrimarioProjetadoBi >= 0 ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {liveFinancials.resultadoPrimarioProjetadoBi >= 0 ? '+' : ''}
                    R$ {liveFinancials.resultadoPrimarioProjetadoBi} Bi
                  </div>
                  <div
                    className={`text-[10px] font-bold ${
                      liveFinancials.resultadoPrimarioProjetadoBi >= 0 ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {liveFinancials.statusFiscal}
                  </div>
                </div>
              </div>

              {/* Budget Sliders Configuration Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* 1. Alíquota de Impostos (Completamente Separada / Micro-Impostos) */}
                <div className="col-span-1 md:col-span-2 p-4 bg-slate-950/70 border border-slate-800 rounded-xl space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-800 pb-3 gap-2">
                    <div>
                      <span className="font-extrabold text-slate-100 flex items-center gap-2 text-sm sm:text-base">
                        <Percent size={18} className="text-sky-400 animate-pulse" />
                        {impostoUnicoAtivo ? 'Carga Tributária Única (IVA Dual)' : 'Estrutura Tributária (Micro-Impostos)'}
                      </span>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {impostoUnicoAtivo 
                          ? 'Unificação concluída via PEC. O sistema tributário é simplificado e eficiente.' 
                          : 'Ajuste os tributos de forma separada antes de aprovar a PEC de Unificação.'}
                      </p>
                    </div>
                    <div className="bg-sky-950/50 border border-sky-800/60 px-3 py-1.5 rounded-lg flex items-center gap-2 self-start sm:self-center">
                      <span className="text-[10px] uppercase tracking-wider text-sky-400 font-bold">Carga Total:</span>
                      <span className="font-mono font-black text-sky-300 text-base">{aliquotaImposto.toFixed(1)}% <span className="text-xs text-sky-400/80">PIB</span></span>
                    </div>
                  </div>

                  {impostoUnicoAtivo ? (
                    <div className="space-y-4">
                      <div className="p-3 bg-emerald-950/30 border border-emerald-900/40 rounded-lg">
                        <div className="text-xs font-extrabold text-emerald-400 flex items-center gap-2">
                          <span>🎉 PEC da Reforma Tributária Promulgada</span>
                          <span className="bg-emerald-500/20 text-emerald-300 text-[9px] px-1.5 py-0.5 rounded uppercase tracking-wider font-mono">Alíquota Zero Ativa</span>
                        </div>
                        <p className="text-[11px] text-emerald-300/80 mt-1">
                          A Cesta Básica Nacional está com isenção total! Alimentos básicos, transporte público urbano e medicamentos contínuos estão totalmente isentos de impostos federais, aliviando o custo de vida das Classes D e E.
                        </p>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs sm:text-sm">
                          <span className="font-bold text-slate-300">Alíquota Geral do IVA Dual (% do PIB)</span>
                          <span className="font-mono font-black text-sky-400">{aliquotaImposto.toFixed(1)}%</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              sound.playClick();
                              setAliquotaImposto(prev => Math.max(10, Number((prev - 0.5).toFixed(1))));
                            }}
                            className="w-7 h-7 rounded bg-slate-800 hover:bg-slate-750 text-[#d4af37] border border-amber-500/30 font-bold font-mono text-sm flex items-center justify-center shrink-0 cursor-pointer active:scale-95"
                          >-</button>
                          <input
                            type="range"
                            min="10"
                            max="50"
                            step="0.5"
                            value={aliquotaImposto}
                            onChange={e => setAliquotaImposto(Number(e.target.value))}
                            className="flex-1 accent-[#d4af37] bg-slate-950 h-1 rounded-lg border border-slate-800/80 cursor-pointer"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              sound.playClick();
                              setAliquotaImposto(prev => Math.min(50, Number((prev + 0.5).toFixed(1))));
                            }}
                            className="w-7 h-7 rounded bg-slate-800 hover:bg-slate-750 text-[#d4af37] border border-amber-500/30 font-bold font-mono text-sm flex items-center justify-center shrink-0 cursor-pointer active:scale-95"
                          >+</button>
                        </div>
                        <div className="grid grid-cols-2 text-[10px] text-slate-400 pt-1">
                          <span>Imposto sobre Consumo (IVA): {impostoConsumo.toFixed(1)}%</span>
                          <span>Imposto sobre Renda (Progressivo): {impostoRenda.toFixed(1)}%</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
                      {/* Sliders para impostos individuais */}
                      <div className="p-3 bg-slate-900/40 border border-slate-800/80 rounded-lg space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-extrabold text-indigo-300">1. Sobre Consumo</span>
                          <span className="font-mono font-black text-indigo-400">{impostoConsumo.toFixed(1)}%</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              sound.playClick();
                              setImpostoConsumo(prev => Math.max(2, Number((prev - 0.5).toFixed(1))));
                            }}
                            className="w-6 h-6 rounded bg-slate-800 hover:bg-slate-750 text-[#d4af37] border border-amber-500/20 font-bold font-mono text-xs flex items-center justify-center shrink-0 cursor-pointer active:scale-95"
                          >-</button>
                          <input
                            type="range"
                            min="2"
                            max="40"
                            step="0.5"
                            value={impostoConsumo}
                            onChange={e => setImpostoConsumo(Number(e.target.value))}
                            className="flex-1 accent-[#d4af37] bg-slate-950 h-1 rounded-lg border border-slate-800/80 cursor-pointer"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              sound.playClick();
                              setImpostoConsumo(prev => Math.min(40, Number((prev + 0.5).toFixed(1))));
                            }}
                            className="w-6 h-6 rounded bg-slate-800 hover:bg-slate-750 text-[#d4af37] border border-amber-500/20 font-bold font-mono text-xs flex items-center justify-center shrink-0 cursor-pointer active:scale-95"
                          >+</button>
                        </div>
                        <p className="text-[10px] text-slate-400 leading-relaxed">
                          Pesa severamente sobre o custo de vida e cesta básica das <span className="text-indigo-300 font-bold">Classes D/E</span>, alimentando a inflação.
                        </p>
                      </div>

                      <div className="p-3 bg-slate-900/40 border border-slate-800/80 rounded-lg space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-extrabold text-teal-300">2. Sobre Indústria</span>
                          <span className="font-mono font-black text-teal-400">{impostoIndustria.toFixed(1)}%</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              sound.playClick();
                              setImpostoIndustria(prev => Math.max(1, Number((prev - 0.5).toFixed(1))));
                            }}
                            className="w-6 h-6 rounded bg-slate-800 hover:bg-slate-750 text-[#d4af37] border border-amber-500/20 font-bold font-mono text-xs flex items-center justify-center shrink-0 cursor-pointer active:scale-95"
                          >-</button>
                          <input
                            type="range"
                            min="1"
                            max="35"
                            step="0.5"
                            value={impostoIndustria}
                            onChange={e => setImpostoIndustria(Number(e.target.value))}
                            className="flex-1 accent-[#d4af37] bg-slate-950 h-1 rounded-lg border border-slate-800/80 cursor-pointer"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              sound.playClick();
                              setImpostoIndustria(prev => Math.min(35, Number((prev + 0.5).toFixed(1))));
                            }}
                            className="w-6 h-6 rounded bg-slate-800 hover:bg-slate-750 text-[#d4af37] border border-amber-500/20 font-bold font-mono text-xs flex items-center justify-center shrink-0 cursor-pointer active:scale-95"
                          >+</button>
                        </div>
                        <p className="text-[10px] text-slate-400 leading-relaxed">
                          Adiciona fricção e <span className="text-teal-300 font-bold">drag produtivo</span> em cascata em todos os 60 setores econômicos da União.
                        </p>
                      </div>

                      <div className="p-3 bg-slate-900/40 border border-slate-800/80 rounded-lg space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-extrabold text-amber-300">3. Sobre Renda/Lucros</span>
                          <span className="font-mono font-black text-amber-400">{impostoRenda.toFixed(1)}%</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              sound.playClick();
                              setImpostoRenda(prev => Math.max(1, Number((prev - 0.5).toFixed(1))));
                            }}
                            className="w-6 h-6 rounded bg-slate-800 hover:bg-slate-750 text-[#d4af37] border border-amber-500/20 font-bold font-mono text-xs flex items-center justify-center shrink-0 cursor-pointer active:scale-95"
                          >-</button>
                          <input
                            type="range"
                            min="1"
                            max="35"
                            step="0.5"
                            value={impostoRenda}
                            onChange={e => setImpostoRenda(Number(e.target.value))}
                            className="flex-1 accent-[#d4af37] bg-slate-950 h-1 rounded-lg border border-slate-800/80 cursor-pointer"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              sound.playClick();
                              setImpostoRenda(prev => Math.min(35, Number((prev + 0.5).toFixed(1))));
                            }}
                            className="w-6 h-6 rounded bg-slate-800 hover:bg-slate-750 text-[#d4af37] border border-amber-500/20 font-bold font-mono text-xs flex items-center justify-center shrink-0 cursor-pointer active:scale-95"
                          >+</button>
                        </div>
                        <p className="text-[10px] text-slate-400 leading-relaxed">
                          Progressivo. Reduz a satisfação das <span className="text-amber-300 font-bold">Classes A/B</span>, mas redistribui a pressão fiscal.
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* 2. Emendas Parlamentares Propostas */}
                <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-xl space-y-2">
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <span className="font-bold text-slate-200 flex items-center gap-2">
                      <Coins size={16} className="text-amber-400" />
                      Teto de Emendas Parlamentares
                    </span>
                    <span className="font-mono font-black text-amber-300 text-base">
                      R$ {emendasParlamentaresBi.toFixed(1)} Bi
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setEmendasParlamentaresBi(prev => Math.max(10, prev - 1));
                      }}
                      className="w-7 h-7 rounded bg-slate-800 hover:bg-slate-750 text-[#d4af37] border border-amber-500/30 font-bold font-mono text-sm flex items-center justify-center shrink-0 cursor-pointer active:scale-95"
                    >-</button>
                    <input
                      type="range"
                      min="10"
                      max="150"
                      step="1"
                      value={emendasParlamentaresBi}
                      onChange={e => setEmendasParlamentaresBi(Number(e.target.value))}
                      className="flex-1 accent-[#d4af37] bg-slate-950 h-1 rounded-lg border border-slate-800/80 cursor-pointer"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setEmendasParlamentaresBi(prev => Math.min(150, prev + 1));
                      }}
                      className="w-7 h-7 rounded bg-slate-800 hover:bg-slate-750 text-[#d4af37] border border-amber-500/30 font-bold font-mono text-sm flex items-center justify-center shrink-0 cursor-pointer active:scale-95"
                    >+</button>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Mais emendas facilitam alianças no Congresso, porém abastecem os caixas partidários tornando leis
                    futuras mais caras.
                  </p>

                  {/* Divisão Emendas Obrigatórias vs De % (Discricionárias) */}
                  <div className="pt-3 border-t border-slate-800 space-y-2 mt-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-300">Divisão: Obrigatórias (Impositivas) vs De % (Discricionárias)</span>
                      <span className="font-mono text-amber-300 font-bold">{pctEmendasObrigatorias}% / {100 - pctEmendasObrigatorias}%</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] text-slate-400 whitespace-nowrap shrink-0">Impositivas ({ (emendasParlamentaresBi * pctEmendasObrigatorias / 100).toFixed(1) } Bi)</span>
                      <button
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          setPctEmendasObrigatorias(prev => Math.max(50, prev - 5));
                        }}
                        className="w-5 h-5 rounded bg-slate-800 hover:bg-slate-750 text-[#d4af37] border border-amber-500/10 font-bold font-mono text-xs flex items-center justify-center shrink-0 cursor-pointer active:scale-95"
                      >-</button>
                      <input
                        type="range"
                        min="50"
                        max="100"
                        step="5"
                        value={pctEmendasObrigatorias}
                        onChange={e => setPctEmendasObrigatorias(Number(e.target.value))}
                        className="flex-1 accent-[#d4af37] bg-slate-950 h-1 rounded-lg border border-slate-800/80 cursor-pointer"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          setPctEmendasObrigatorias(prev => Math.min(100, prev + 5));
                        }}
                        className="w-5 h-5 rounded bg-slate-800 hover:bg-slate-750 text-[#d4af37] border border-amber-500/10 font-bold font-mono text-xs flex items-center justify-center shrink-0 cursor-pointer active:scale-95"
                      >+</button>
                      <span className="text-[10px] text-slate-400 whitespace-nowrap shrink-0">De % ({ (emendasParlamentaresBi * (100 - pctEmendasObrigatorias) / 100).toFixed(1) } Bi)</span>
                    </div>
                    <p className="text-[10px] text-slate-400">
                      Emendas obrigatórias asseguram previsibilidade e lealdade das bancadas; emendas de % conferem poder direto de barganha ao Planalto na liberação mensal.
                    </p>
                  </div>
                </div>

                {/* 3. Salário Mínimo e Diretriz */}
                <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-xl space-y-2">
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <span className="font-bold text-slate-200 flex items-center gap-2">
                      <Users size={16} className="text-teal-400" />
                      Salário Mínimo Nacional Proposto
                    </span>
                    <span className="font-mono font-black text-teal-300 text-base">
                      R$ {salarioMinimoProposto.toLocaleString('pt-BR')}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setSalarioMinimoProposto(prev => Math.max(1200, prev - 10));
                      }}
                      className="w-7 h-7 rounded bg-slate-800 hover:bg-slate-750 text-[#d4af37] border border-amber-500/30 font-bold font-mono text-sm flex items-center justify-center shrink-0 cursor-pointer active:scale-95"
                    >-</button>
                    <input
                      type="range"
                      min="1200"
                      max="5000"
                      step="10"
                      value={salarioMinimoProposto}
                      onChange={e => setSalarioMinimoProposto(Number(e.target.value))}
                      className="flex-1 accent-[#d4af37] bg-slate-950 h-1 rounded-lg border border-slate-800/80 cursor-pointer"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setSalarioMinimoProposto(prev => Math.min(5000, prev + 10));
                      }}
                      className="w-7 h-7 rounded bg-slate-800 hover:bg-slate-750 text-[#d4af37] border border-amber-500/30 font-bold font-mono text-sm flex items-center justify-center shrink-0 cursor-pointer active:scale-95"
                    >+</button>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 pt-1 text-[11px]">
                    <button
                      type="button"
                      onClick={() => {
                        setPoliticaSalarioMinimo('inflacao_pib');
                        setSalarioMinimoProposto(1518);
                      }}
                      className={`p-1.5 rounded-lg border text-left cursor-pointer ${
                        politicaSalarioMinimo === 'inflacao_pib'
                          ? 'border-teal-500 bg-teal-500/20 text-teal-300'
                          : 'border-slate-800 bg-slate-900 text-slate-400'
                      }`}
                    >
                      Valorização Real (INPC + PIB)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPoliticaSalarioMinimo('aumento_real_forte');
                        setSalarioMinimoProposto(1620);
                      }}
                      className={`p-1.5 rounded-lg border text-left cursor-pointer ${
                        politicaSalarioMinimo === 'aumento_real_forte'
                          ? 'border-teal-500 bg-teal-500/20 text-teal-300'
                          : 'border-slate-800 bg-slate-900 text-slate-400'
                      }`}
                    >
                      Aumento Real Agressivo (+3.5%)
                    </button>
                  </div>
                </div>

                {/* 4. Dotação Orçamentária e Serviços das Pastas Ministeriais (LOA) */}
                <div className="p-4 bg-slate-950/80 border border-indigo-500/30 rounded-xl space-y-4 md:col-span-2">
                  <div className="flex flex-wrap items-center justify-between border-b border-slate-800 pb-2.5 gap-2 border-b border-slate-800 pb-2.5 gap-2">
                    <div className="flex items-center gap-2">
                      <Briefcase size={18} className="text-indigo-400" />
                      <span className="font-bold text-slate-100 text-sm">
                        Orçamento e Serviços das Pastas Ministeriais (LOA)
                      </span>
                    </div>
                    <span className="text-xs text-indigo-300 font-mono font-bold bg-indigo-950/60 px-2.5 py-1 rounded-md border border-indigo-800/50">
                      Gastos Diretos por Ministério
                    </span>
                  </div>

                  {/* Summary Widget for Discretionary Budget */}
                  <div className="p-3.5 bg-slate-900/80 border border-indigo-500/30 rounded-xl space-y-2">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <div>
                        <div className="text-slate-400">Total Alocado nos Ministérios:</div>
                        <div className="font-mono font-bold text-indigo-300 text-sm sm:text-base">
                          R$ {(somaMinisteriosMi / 1000).toFixed(1)} Bi{' '}
                          <span className="text-[11px] font-normal text-slate-400">
                            ({somaMinisteriosMi.toLocaleString('pt-BR')} Mi)
                          </span>
                        </div>
                      </div>
                      <div>
                        <div className="text-slate-400">Teto de Emendas Parlamentares:</div>
                        <div className="font-mono font-bold text-amber-300 text-sm sm:text-base">
                          R$ {emendasParlamentaresBi.toFixed(1)} Bi
                        </div>
                      </div>
                      <div>
                        <div className="text-slate-400">Total Despesas Discricionárias:</div>
                        <div className="font-mono font-bold text-emerald-400 text-sm sm:text-base">
                          R$ {((somaMinisteriosMi / 1000) + emendasParlamentaresBi).toFixed(1)} Bi
                        </div>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-400">
                    Os serviços públicos federais (Saúde/SUS, Educação, Segurança, Infraestrutura, etc.) estão vinculados diretamente ao orçamento de cada ministério. Defina o valor anual repassado na LOA.
                  </p>

                  {/* Alerta Global de Ciúme Orçamentário */}
                  {(() => {
                    const fachadaMins = (state.ministros || []).filter(m => {
                      const key = m.pasta || m.id;
                      const val = orcamentoMinisterios[key] ?? (m.orcamentoMinisterioMi || 5000);
                      const pSigla = m.partidoSigla || (m.partidoId ? m.partidoId.toUpperCase() : null);
                      return !!pSigla && val < 3000;
                    });
                    const uniqueParties = [...new Set(fachadaMins.map(m => m.partidoSigla || m.partidoId))];

                    if (uniqueParties.length === 0) return null;

                    return (
                      <div className="flex items-start gap-2.5 text-xs text-rose-300 bg-rose-950/70 p-3 rounded-xl border border-rose-800/60 shadow-inner">
                        <AlertTriangle size={18} className="shrink-0 text-rose-400 mt-0.5 animate-pulse" />
                        <div className="space-y-0.5">
                          <strong className="text-rose-200 block font-bold">⚡ Alerta de Ciúme Orçamentário nos Partidos:</strong>
                          <span>
                            Os partidos <strong>{uniqueParties.join(', ')}</strong> possuem ministérios com orçamentos insignificantes (&lt; R$ 3,0 Bi). Entregar "pastas de fachada" causará revolta na bancada, reduzindo o apoio dos deputados no Congresso!
                          </span>
                        </div>
                      </div>
                    );
                  })()}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
                    {(state.ministros || []).map(m => {
                      const key = m.pasta || m.id;
                      const val = orcamentoMinisterios[key] ?? (m.orcamentoMinisterioMi || 5000);
                      const biVal = (val / 1000).toFixed(1);
                      const service = getMinistryServiceInfo(m.pasta);
                      const partidoSigla = m.partidoSigla || (m.partidoId ? m.partidoId.toUpperCase() : null);
                      const isFachada = !!partidoSigla && val < 3000;

                      return (
                        <div
                          key={key}
                          className={`p-3.5 rounded-xl space-y-2.5 transition-all ${
                            isFachada
                              ? 'bg-rose-950/30 border border-rose-800/60 shadow-lg'
                              : 'bg-slate-900/70 border border-slate-800'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2 border-b border-slate-800/80 pb-2">
                            <div className="space-y-1 min-w-0">
                              <div className="flex items-center gap-2">
                                {service.icon}
                                <span className="font-bold text-slate-100 text-xs sm:text-sm truncate" title={m.pasta}>
                                  {m.pasta}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${service.badgeBg}`}>
                                  {service.tag}
                                </span>
                                {partidoSigla && (
                                  <span className="text-[10px] font-bold bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded border border-amber-500/30">
                                    {partidoSigla}
                                  </span>
                                )}
                                {isFachada && (
                                  <span className="text-[10px] font-bold bg-rose-950 text-rose-300 px-1.5 py-0.5 rounded border border-rose-700/80 animate-pulse flex items-center gap-1">
                                    <AlertTriangle size={11} />
                                    Pasta de Fachada
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <div className={`font-mono font-black text-sm sm:text-base ${isFachada ? 'text-rose-300' : 'text-indigo-300'}`}>
                                R$ {val.toLocaleString('pt-BR')} Mi
                              </div>
                              <div className="text-[11px] font-mono font-bold text-slate-400">
                                (R$ {biVal} Bi)
                              </div>
                            </div>
                          </div>

                          <p className="text-[11px] text-slate-400 leading-snug">
                            {service.desc}
                          </p>

                          <div className="flex items-center justify-between text-[11px] bg-slate-950/50 p-2 rounded-lg border border-slate-800/60 mt-1">
                            <span className="text-slate-400">⚡ Teto de Desempenho:</span>
                            <strong className={`font-mono ${Math.min(100, Math.round((val / 10000) * 100)) >= 100 ? 'text-emerald-400 font-bold' : Math.min(100, Math.round((val / 10000) * 100)) >= 50 ? 'text-amber-400' : 'text-rose-400'}`}>
                              {Math.min(100, Math.round((val / 10000) * 100))}% de capacidade
                            </strong>
                          </div>

                          {isFachada && (
                            <div className="text-[11px] text-rose-300 bg-rose-950/50 p-2 rounded-lg border border-rose-800/50 font-medium leading-tight">
                              ⚡ <strong>Ciúme Orçamentário:</strong> O {partidoSigla} considera este valor irrisório. A bancada encarará como "pasta de fachada" e retirará o apoio ao governo!
                            </div>
                          )}

                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  sound.playClick();
                                  handleUpdateMinisterioBudget(key, m.pasta, Math.max(500, val - 250));
                                }}
                                className="w-6 h-6 rounded bg-slate-800 hover:bg-slate-750 text-[#d4af37] border border-amber-500/20 font-bold font-mono text-xs flex items-center justify-center shrink-0 cursor-pointer active:scale-95"
                              >-</button>
                              <input
                                type="range"
                                min="500"
                                max="60000"
                                step="250"
                                value={val}
                                onChange={e => handleUpdateMinisterioBudget(key, m.pasta, Number(e.target.value))}
                                className="flex-1 accent-[#d4af37] bg-slate-950 h-1 rounded-lg border border-slate-800/80 cursor-pointer"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  sound.playClick();
                                  handleUpdateMinisterioBudget(key, m.pasta, Math.min(60000, val + 250));
                                }}
                                className="w-6 h-6 rounded bg-slate-800 hover:bg-slate-750 text-[#d4af37] border border-amber-500/20 font-bold font-mono text-xs flex items-center justify-center shrink-0 cursor-pointer active:scale-95"
                              >+</button>
                            </div>
                            <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                              <span>Titular: {m.nome || 'A Definir'}</span>
                              <span>Min: R$ 500 Mi | Máx: R$ 60 Bi</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div className="pt-2 flex justify-end">
                <button
                  onClick={handleSubmitToCongress}
                  className="px-6 py-3.5 bg-gradient-to-r from-amber-700 via-amber-600 to-amber-700 hover:from-amber-600 hover:to-amber-500 text-slate-950 font-bold uppercase tracking-wider text-xs sm:text-sm rounded-sm border border-amber-400/40 shadow-lg flex items-center gap-2 cursor-pointer transition-all active:scale-95"
                >
                  <Landmark size={20} />
                  <span>Enviar PLOA para a Comissão Mista de Orçamento (CMO)</span>
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: TRAMITAÇÃO NA CMO & CONGRESSO */}
          {activeStep === 'tramitacao' && plan && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-4">
                <div className="flex items-center gap-2 text-amber-400 font-bold text-sm sm:text-base border-b border-slate-800 pb-3">
                  <FileText size={20} />
                  <span>Parecer do Relator-Geral na Comissão Mista de Orçamento (CMO)</span>
                </div>

                <div className="text-xs sm:text-sm text-slate-300 leading-relaxed bg-slate-900/80 p-4 rounded-lg border border-slate-800">
                  <div className="font-bold text-amber-300 mb-1">
                    Relator: {mods?.relatorGeralNome} ({mods?.relatorGeralPartido})
                  </div>
                  <p className="italic">{mods?.parecerRelator}</p>
                </div>

                {/* Summary of Congressional Modifications */}
                <div className="space-y-2">
                  <div className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                    Alterações Feitas pelos Parlamentares no Texto Presidencial:
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                      <div className="text-[11px] text-slate-400">Emendas Parlamentares</div>
                      <div className="text-sm font-bold text-amber-400">
                        + R$ {mods?.emendasAdicionaisBi} Bi (Total: R${' '}
                        {(plan.emendasParlamentaresBi + (mods?.emendasAdicionaisBi || 0)).toFixed(1)} Bi)
                      </div>
                      <div className="text-[10px] text-slate-400">Acréscimo de comissão e bancada</div>
                    </div>

                    <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                      <div className="text-[11px] text-slate-400">Ajuste na Infraestrutura</div>
                      <div
                        className={`text-sm font-bold ${
                          (mods?.infraAjusteBi || 0) < 0 ? 'text-rose-400' : 'text-slate-300'
                        }`}
                      >
                        {(mods?.infraAjusteBi || 0) > 0 ? '+' : ''} R$ {mods?.infraAjusteBi} Bi
                      </div>
                      <div className="text-[10px] text-slate-400">Remanejamento para emendas</div>
                    </div>

                    <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                      <div className="text-[11px] text-slate-400">Subsídios Setoriais</div>
                      <div className="text-sm font-bold text-emerald-400">
                        + R$ {mods?.subsidiosAjusteBi || 0} Bi (Agro & Indústria)
                      </div>
                      <div className="text-[10px] text-slate-400">Pressão de frentes parlamentares</div>
                    </div>
                  </div>
                </div>

                {/* Congress Plenary Roll Call */}
                {votacao && (
                  <div className="p-4 bg-slate-900/90 border border-amber-500/30 rounded-xl space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs sm:text-sm font-bold text-slate-200 flex items-center gap-2">
                        <Vote size={18} className="text-amber-400" />
                        Resultado da Votação em Sessão Conjunta do Congresso Nacional
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                        APROVADO COM SUBSTITUTIVO
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 flex justify-between items-center">
                        <span className="text-slate-400">Câmara dos Deputados:</span>
                        <span className="font-bold text-slate-200">
                          <strong className="text-emerald-400">{votacao.simDeputados} Sim</strong> vs{' '}
                          <strong className="text-rose-400">{votacao.naoDeputados} Não</strong>
                        </span>
                      </div>
                      <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 flex justify-between items-center">
                        <span className="text-slate-400">Senado Federal:</span>
                        <span className="font-bold text-slate-200">
                          <strong className="text-emerald-400">{votacao.simSenadores} Sim</strong> vs{' '}
                          <strong className="text-rose-400">{votacao.naoSenadores} Não</strong>
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Next Step Action */}
              <div className="pt-2 flex justify-between items-center">
                <button
                  onClick={() => setActiveStep('elaboracao')}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Voltar e Revisar Proposta
                </button>

                <button
                  onClick={() => setActiveStep('sancao_veto')}
                  className="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl shadow-lg flex items-center gap-2 cursor-pointer transition-all text-sm"
                >
                  <FileText size={18} />
                  <span>Analisar Autógrafo no Palácio do Planalto (Sanção / Veto)</span>
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: SANÇÃO OU VETOS PRESIDENCIAIS */}
          {activeStep === 'sancao_veto' && plan && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-4">
                <div className="flex items-center gap-2 text-amber-400 font-bold text-sm sm:text-base border-b border-slate-800 pb-3">
                  <Scale size={20} />
                  <span>Despacho Presidencial: Autógrafo da Lei Orçamentária Anual</span>
                </div>

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  O texto final aprovado pelo Congresso chegou à sua mesa. O Presidente tem a prerrogativa constitucional
                  de <strong>Sancionar integralmente</strong>, aplicar <strong>Vetos Parciais</strong> (vetando emendas
                  excessivas ou cortes feitos pelos relatores) ou aplicar <strong>Veto Total</strong>.
                </p>

                {/* Decision Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  {/* Option 1: Sancionar Integralmente */}
                  <div className="p-5 bg-gradient-to-b from-emerald-950/20 to-slate-950 border border-emerald-500/30 rounded-xl flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex items-center gap-2 text-emerald-400 font-bold text-base mb-2">
                        <CheckCircle2 size={20} />
                        Sanção Integral (Promulgação Direta)
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        Aceita todas as modificações do Congresso Nacional. O Palácio do Planalto preserva excelente
                        relação com os líderes da Câmara e Centrão (+6 na relação política), mas assume o custo das
                        emendas ampliadas.
                      </p>
                    </div>

                    <button
                      onClick={handleSancionarIntegral}
                      className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-lg text-sm flex items-center justify-center gap-2 cursor-pointer shadow-md transition-all"
                    >
                      <CheckCircle2 size={18} />
                      Sancionar e Promulgar LOA
                    </button>
                  </div>

                  {/* Option 2: Vetos Parciais */}
                  <div className="p-5 bg-gradient-to-b from-amber-950/20 to-slate-950 border border-amber-500/30 rounded-xl space-y-4">
                    <div className="flex items-center gap-2 text-amber-400 font-bold text-base">
                      <XCircle size={20} />
                      Vetos Parciais a Dispositivos
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Selecione quais acréscimos ou cortes feitos pelo Congresso você deseja vetar por interesse público
                      ou responsabilidade fiscal:
                    </p>

                    <div className="space-y-2.5 text-xs text-slate-200">
                      <label className="flex items-center gap-2.5 p-2.5 bg-slate-900 rounded-lg border border-slate-800 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={vetouAumentoEmendas}
                          onChange={e => setVetouAumentoEmendas(e.target.checked)}
                          className="w-4 h-4 accent-amber-500"
                        />
                        <span>
                          <strong>Vetar inchaço de Emendas Parlamentares</strong> (-R${' '}
                          {mods?.emendasAdicionaisBi || 0} Bi)
                        </span>
                      </label>

                      <label className="flex items-center gap-2.5 p-2.5 bg-slate-900 rounded-lg border border-slate-800 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={vetouCortesSociais}
                          onChange={e => setVetouCortesSociais(e.target.checked)}
                          className="w-4 h-4 accent-amber-500"
                        />
                        <span>
                          <strong>Vetar cortes na Saúde, Educação e Infraestrutura</strong>
                        </span>
                      </label>

                      <label className="flex items-center gap-2.5 p-2.5 bg-slate-900 rounded-lg border border-slate-800 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={vetouSubsidios}
                          onChange={e => setVetouSubsidios(e.target.checked)}
                          className="w-4 h-4 accent-amber-500"
                        />
                        <span>
                          <strong>Vetar ampliação de subsídios fiscais adicionais</strong>
                        </span>
                      </label>
                    </div>

                    <button
                      onClick={handleSubmeterVetos}
                      className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-lg text-sm flex items-center justify-center gap-2 cursor-pointer shadow-md transition-all"
                    >
                      <XCircle size={18} />
                      Vetar e Encaminhar para Sessão de Vetos
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: APRECIAÇÃO DE VETOS NO CONGRESSO */}
          {activeStep === 'apreciacao_vetos' && apreciacao && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2 text-amber-400 font-bold text-base">
                    <Vote size={20} />
                    <span>Sessão Conjunta do Congresso Nacional: Apreciação dos Vetos</span>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-black border ${
                      apreciacao.vetosMantidos
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                        : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                    }`}
                  >
                    {apreciacao.vetosMantidos ? 'VETOS MANTIDOS' : 'VETOS DERRUBADOS'}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed bg-slate-900 p-4 rounded-xl border border-slate-800">
                  {apreciacao.relatoSessao}
                </p>

                {/* Roll call counts */}
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 flex justify-between items-center">
                    <span className="text-slate-400">Votação na Câmara:</span>
                    <span className="font-bold text-slate-200">
                      <span className="text-rose-400">{apreciacao.votosDerrubadaDeputados} Pela Derrubada</span> vs{' '}
                      <span className="text-emerald-400">{apreciacao.votosManutencaoDeputados} Pela Manutenção</span>
                    </span>
                  </div>

                  <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 flex justify-between items-center">
                    <span className="text-slate-400">Votação no Senado:</span>
                    <span className="font-bold text-slate-200">
                      <span className="text-rose-400">{apreciacao.votosDerrubadaSenadores} Pela Derrubada</span> vs{' '}
                      <span className="text-emerald-400">{apreciacao.votosManutencaoSenadores} Pela Manutenção</span>
                    </span>
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    onClick={() => setActiveStep('conclusao')}
                    className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-xl shadow-lg flex items-center gap-2 cursor-pointer transition-all text-sm"
                  >
                    <CheckCircle2 size={18} />
                    <span>Concluir Promulgação & Repasse de Fundos Partidários</span>
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: CONCLUSÃO & DISTRIBUIÇÃO DO CAIXA DOS PARTIDOS */}
          {activeStep === 'conclusao' && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-4">
                <div className="flex items-center gap-2 text-emerald-400 font-bold text-base border-b border-slate-800 pb-3">
                  <CheckCircle2 size={20} />
                  <span>Lei Orçamentária Anual (LOA - Ano {currentAno}) Promulgada no Diário Oficial</span>
                </div>

                {/* Final Enacted Highlights */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                    <div className="text-[11px] text-slate-400">Carga Tributária</div>
                    <div className="text-base font-black text-sky-400">{state.aliquotaImposto.toFixed(1)}% PIB</div>
                  </div>

                  <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                    <div className="text-[11px] text-slate-400">Emendas Parlamentares</div>
                    <div className="text-base font-black text-amber-400">
                      R$ {state.congresso.emendasOrcamentoTotal.toFixed(1)} Bi
                    </div>
                  </div>

                  <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                    <div className="text-[11px] text-slate-400">Infraestrutura & Obras</div>
                    <div className="text-base font-black text-emerald-400">
                      R$ {state.investimentoInfra.toFixed(1)} Bi/ano
                    </div>
                  </div>

                  <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                    <div className="text-[11px] text-slate-400">Salário Mínimo Nacional</div>
                    <div className="text-base font-black text-teal-400">
                      R$ {(state.economia.salarioMinimo || 1518).toLocaleString('pt-BR')}
                    </div>
                  </div>
                </div>

                {/* Cost per Vote Indicator */}
                <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl space-y-2">
                  <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-amber-300">
                    <span className="flex items-center gap-2">
                      <Coins size={16} />
                      Índice de Custo Parlamentar no Congresso
                    </span>
                    <span className="text-amber-400 font-mono">
                      Multiplicador: {(state.custoBarganhaMultiplicador || 1.0).toFixed(2)}x
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Com o volume total de <strong>R$ {state.congresso.emendasOrcamentoTotal} Bi</strong> em emendas
                    fixado, os partidos e parlamentares receberam seus fundos anuais. Quanto mais recursos no Congresso,
                    mais caro se torna negociar apoios pontuais e mais recursos as bancadas terão para disputar ou barrar
                    projetos de lei de seu interesse!
                  </p>
                </div>

                {/* Party Fund Allocation Table */}
                <div className="space-y-2">
                  <div className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
                    <span>Orçamento & Caixa Anual Distribuído às Bancadas Partidárias:</span>
                    <span className="text-slate-400 text-[11px]">Proporcional às bancadas da Câmara</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 max-h-48 overflow-y-auto pr-1">
                    {(state.partidos || []).map(party => (
                      <div
                        key={party.id}
                        className="p-2.5 bg-slate-900 border border-slate-800 rounded-lg flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className="w-3 h-3 rounded-full shrink-0"
                            style={{ backgroundColor: party.cor }}
                          />
                          <div>
                            <span className="font-bold text-slate-200">{party.sigla}</span>
                            <span className="text-[10px] text-slate-400 ml-1.5">({party.deputados} dep.)</span>
                          </div>
                        </div>
                        <div className="font-mono font-black text-amber-300">
                          R$ {party.orcamentoPartidario || 0} Mi
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  onClick={onClose}
                  className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-xl shadow-lg flex items-center gap-2 cursor-pointer transition-all text-sm sm:text-base"
                >
                  <CheckCircle2 size={18} />
                  <span>Iniciar Ano de Governo com o Novo Orçamento</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
