import React, { useState } from 'react';
import { GameState, LawProject, LegislativeType, ComissaoPermanente } from '../types';
import { sound } from '../utils/audio';
import { X, Sparkles, Scale, Plus, CheckCircle2, Zap, Layers, Check, Trash2, Info } from 'lucide-react';
import { COMISSOES_PERMANENTES } from '../data/commissions';

interface DebugLawEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  state: GameState;
  onUpdateState: (updater: (prev: GameState) => GameState) => void;
  onShowToast: (msg: string) => void;
}

const PRESET_LEWS_TEMPLATES: Partial<LawProject>[] = [
  {
    titulo: 'PEC da Segurança Integrada e Inteligência Nacional',
    tipo: 'PEC',
    descricao: 'Cria o Sistema Único de Segurança Pública (SUSP) com repasse federal vinculado e unificação de inteligência policial contra o crime organizado.',
    impactoFiscal: -12.0,
    impactoPIB: 0.6,
    impactoPopularidade: 16.0,
    impactoIDH: 0.012,
    impactoCriminalidade: -18.0,
    impactoMercado: 4.0,
    impactoAgro: 2.0,
    impactoEvangelicos: 8.0,
    dificuldadeAprovacao: 60,
    autor: 'Ministério da Justiça e Segurança Pública',
    origem: 'executivo'
  },
  {
    titulo: 'PL de Estímulo Fiscal à Inteligência Artificial e Tech',
    tipo: 'PL',
    descricao: 'Concede isenção de 50% no IRPJ por 5 anos para empresas que investirem em P&D de semicondutores, IA e transição digital verde.',
    impactoFiscal: -18.5,
    impactoPIB: 1.5,
    impactoPopularidade: 8.0,
    impactoIDH: 0.015,
    impactoMercado: 18.0,
    impactoInfraestrutura: 12.0,
    impactoEducacao: 10.0,
    dificuldadeAprovacao: 45,
    autor: 'Ministério do Desenvolvimento, Indústria e Comércio',
    origem: 'executivo'
  },
  {
    titulo: 'PLP do Fundo Soberano de Infraestrutura Regional',
    tipo: 'PLP',
    descricao: 'Destina 20% dos dividendos de estatais federais para investimentos diretos em ferrovias, portos e saneamento básico nas regiões Norte e Nordeste.',
    impactoFiscal: -15.0,
    impactoPIB: 1.2,
    impactoPopularidade: 14.0,
    impactoIDH: 0.020,
    impactoInfraestrutura: 25.0,
    impactoSaude: 8.0,
    impactoClasses: { classe_de: 18, classe_c: 12, classe_ab: -4 },
    dificuldadeAprovacao: 52,
    autor: 'Frente Parlamentar de Infraestrutura',
    origem: 'centrao'
  }
];

export const DebugLawEditorModal: React.FC<DebugLawEditorModalProps> = ({
  isOpen,
  onClose,
  state,
  onUpdateState,
  onShowToast
}) => {
  const [titulo, setTitulo] = useState('Nova Lei de Iniciativa Presidencial');
  const [tipo, setTipo] = useState<LegislativeType>('PL');
  const [descricao, setDescricao] = useState('Descreva aqui o conteúdo, objetivos e justificativa da nova proposição legislativa.');
  const [autor, setAutor] = useState('Poder Executivo / Palácio do Planalto');
  const [origem, setOrigem] = useState<'executivo' | 'base' | 'centrao' | 'oposicao'>('executivo');
  const [dificuldade, setDificuldade] = useState(50);

  // Impact Metrics
  const [impactoFiscal, setImpactoFiscal] = useState(-5.0);
  const [impactoPIB, setImpactoPIB] = useState(0.5);
  const [impactoPopularidade, setImpactoPopularidade] = useState(10.0);
  const [impactoIDH, setImpactoIDH] = useState(0.010);
  const [impactoSaude, setImpactoSaude] = useState(5);
  const [impactoEducacao, setImpactoEducacao] = useState(5);
  const [impactoCriminalidade, setImpactoCriminalidade] = useState(-5);
  const [impactoMeioAmbiente, setImpactoMeioAmbiente] = useState(5);
  const [impactoInfraestrutura, setImpactoInfraestrutura] = useState(5);
  const [impactoMercado, setImpactoMercado] = useState(2);
  const [impactoAgro, setImpactoAgro] = useState(0);
  const [impactoEvangelicos, setImpactoEvangelicos] = useState(0);

  // Class Impacts
  const [classeAB, setClasseAB] = useState(0);
  const [classeC, setClasseC] = useState(10);
  const [classeDE, setClasseDE] = useState(15);

  // Committees Tramitation
  const [comissoesTramitacao, setComissoesTramitacao] = useState<string[]>(['CCJC', 'CFT', 'CDE']);
  const [hoveredComissao, setHoveredComissao] = useState<ComissaoPermanente | null>(null);
  const [lawToDelete, setLawToDelete] = useState<{ id: string; title: string } | null>(null);

  if (!isOpen) return null;

  const handleApplyPreset = (preset: Partial<LawProject>) => {
    sound.playClick();
    if (preset.titulo) setTitulo(preset.titulo);
    if (preset.tipo) setTipo(preset.tipo);
    if (preset.descricao) setDescricao(preset.descricao);
    if (preset.impactoFiscal !== undefined) setImpactoFiscal(preset.impactoFiscal);
    if (preset.impactoPIB !== undefined) setImpactoPIB(preset.impactoPIB);
    if (preset.impactoPopularidade !== undefined) setImpactoPopularidade(preset.impactoPopularidade);
    if (preset.impactoIDH !== undefined) setImpactoIDH(preset.impactoIDH);
    if (preset.impactoCriminalidade !== undefined) setImpactoCriminalidade(preset.impactoCriminalidade);
    if (preset.impactoMercado !== undefined) setImpactoMercado(preset.impactoMercado);
    if (preset.impactoAgro !== undefined) setImpactoAgro(preset.impactoAgro);
    if (preset.impactoEvangelicos !== undefined) setImpactoEvangelicos(preset.impactoEvangelicos);
    if (preset.dificuldadeAprovacao !== undefined) setDificuldade(preset.dificuldadeAprovacao);
    if (preset.autor) setAutor(preset.autor);
    if (preset.origem) setOrigem(preset.origem);
    if (preset.comissoesTramitacao) setComissoesTramitacao(preset.comissoesTramitacao);
    onShowToast('Preset de lei carregado com sucesso!');
  };

  const buildLawObject = (statusInicial: LawProject['status']): LawProject => {
    const votosCamara = tipo === 'PEC' ? 308 : 257;
    const votosSenado = tipo === 'PEC' ? 49 : 41;
    const rito = tipo === 'PEC' ? 'dois_turnos' : 'turno_unico';

    return {
      id: `custom_law_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      titulo,
      tipo,
      descricao,
      votosNecessariosCamara: votosCamara,
      votosNecessariosSenado: votosSenado,
      ritoVotacao: rito,
      turnoAtual: rito === 'dois_turnos' ? 1 : undefined,
      quorumPercentualMinimo: tipo === 'PEC' ? 60 : 50,
      quorumDescricao: tipo === 'PEC' ? 'Maioria Qualificada Constitucional (3/5 - 308 votos)' : 'Maioria Absoluta / Simples',
      impactoFiscal,
      impactoPIB,
      impactoPopularidade,
      impactoIDH,
      impactoSaude,
      impactoEducacao,
      impactoCriminalidade,
      impactoMeioAmbiente,
      impactoInfraestrutura,
      impactoMercado,
      impactoAgro,
      impactoEvangelicos,
      impactoClasses: {
        classe_ab: classeAB,
        classe_c: classeC,
        classe_de: classeDE
      },
      dificuldadeAprovacao: dificuldade,
      status: statusInicial,
      autor,
      origem,
      comissaoAtual: statusInicial === 'aguardando_pauta' ? 'Aguardando Pauta no Plenário' : (comissoesTramitacao[0] || 'CCJC'),
      comissoesTramitacao,
      indiceComissaoAtual: comissoesTramitacao.length - 1,
      mesesEmDiscussao: 1,
      mesApresentacao: state.mes
    };
  };

  const handleInjectIntoQueue = () => {
    sound.playStamp();
    const newLaw = buildLawObject('aguardando_pauta');
    if (typeof window !== 'undefined') {
      fetch('/api/save-law', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newLaw)
      }).catch(() => {});
    }
    onUpdateState(prev => {
      const next = JSON.parse(JSON.stringify(prev)) as GameState;
      if (!next.leis) next.leis = [];
      next.leis.unshift(newLaw);
      if (!next.noticiasRecentes) next.noticiasRecentes = [];
      next.noticiasRecentes.unshift({
        manchete: `🏛️ NOVO PROCESSO LEGISLATIVO (DEBUG): Protocolada a proposição "${newLaw.titulo}" (${newLaw.tipo}) com inserção direta na fila do Congresso.`,
        jornal: 'Diário do Congresso',
        tipo: 'neutra'
      });
      return next;
    });
    onShowToast(`Lei "${titulo}" inserida na fila de pautas do Congresso!`);
    onClose();
  };

  const handleSanctionImmediately = () => {
    sound.playStamp();
    const newLaw = buildLawObject('aprovada');
    if (typeof window !== 'undefined') {
      fetch('/api/save-law', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newLaw)
      }).catch(() => {});
    }
    onUpdateState(prev => {
      const next = JSON.parse(JSON.stringify(prev)) as GameState;
      if (!next.leis) next.leis = [];
      next.leis.unshift(newLaw);

      // Apply immediate effects to state indicators
      next.economia.orcamentoLivre = Number((next.economia.orcamentoLivre + (newLaw.impactoFiscal || 0)).toFixed(1));
      next.economia.pibGrowth = Number((next.economia.pibGrowth + (newLaw.impactoPIB || 0)).toFixed(2));
      next.popularidade.geral = Math.min(100, Math.max(5, next.popularidade.geral + (newLaw.impactoPopularidade || 0)));

      if (newLaw.impactoIDH && next.economia.idh) {
        next.economia.idh = Number((next.economia.idh + newLaw.impactoIDH).toFixed(3));
      }
      if (newLaw.impactoSaude && next.indicadoresSociais) {
        next.indicadoresSociais.saudePublica = Math.min(100, Math.max(0, next.indicadoresSociais.saudePublica + newLaw.impactoSaude));
      }
      if (newLaw.impactoEducacao && next.indicadoresSociais) {
        next.indicadoresSociais.educacaoIdeb = Math.min(100, Math.max(0, next.indicadoresSociais.educacaoIdeb + newLaw.impactoEducacao));
      }
      if (newLaw.impactoCriminalidade && next.indicadoresSociais) {
        next.indicadoresSociais.criminalidade = Math.min(100, Math.max(0, next.indicadoresSociais.criminalidade + newLaw.impactoCriminalidade));
      }

      if (!next.noticiasRecentes) next.noticiasRecentes = [];
      next.noticiasRecentes.unshift({
        manchete: `✒️ PROMULGAÇÃO IMEDIATA (DEBUG): Lei "${newLaw.titulo}" (${newLaw.tipo}) foi promulgada com aplicação imediata de impactos fiscais, econômicos e sociais!`,
        jornal: 'Diário Oficial da União',
        tipo: 'boa'
      });

      return next;
    });
    onShowToast(`Lei "${titulo}" sancionada e aplicada imediatamente!`);
    onClose();
  };

  const handleDeleteExistingLaw = (lawId: string, lawTitle: string) => {
    setLawToDelete({ id: lawId, title: lawTitle });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div 
        style={{
          background: 'linear-gradient(135deg, #2a160b 0%, #170c06 100%)',
          border: '2px solid #d4af37',
          boxShadow: '0 0 30px rgba(212, 175, 55, 0.3)'
        }}
        className="w-full max-w-4xl rounded-xl p-6 text-amber-100 font-serif max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-amber-800/60 pb-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-amber-950/80 border border-amber-600/60 text-amber-300">
              <Scale size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-amber-200 tracking-wide">Editor de Leis & Proposições (Modo Debug)</h2>
              <p className="text-xs text-amber-400/80 font-mono">Crie leis personalizadas, ajuste ementas e defina os impactos exatos na simulação</p>
            </div>
          </div>
          <button
            onClick={() => { sound.playClick(); onClose(); }}
            className="p-2 rounded-lg bg-amber-950/60 hover:bg-amber-900/80 text-amber-300 border border-amber-700/50 cursor-pointer transition-all"
          >
            <X size={18} />
          </button>
        </div>

        {/* Presets Bar */}
        <div className="mb-6 p-3 rounded-lg bg-amber-950/40 border border-amber-800/40">
          <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider block mb-2">Modelos de Pré-Preenchimento (Presets):</span>
          <div className="flex flex-wrap gap-2">
            {PRESET_LEWS_TEMPLATES.map((preset, idx) => (
              <button
                key={idx}
                onClick={() => handleApplyPreset(preset)}
                className="px-3 py-1.5 rounded bg-amber-900/60 hover:bg-amber-800/80 text-amber-200 text-xs font-mono border border-amber-700/60 cursor-pointer transition-all flex items-center gap-1.5"
              >
                <Sparkles size={12} className="text-amber-400" />
                {preset.titulo?.substring(0, 32)}...
              </button>
            ))}
          </div>
        </div>

        {/* Existing Laws Management in Debug Mode */}
        {state.leis && state.leis.length > 0 && (
          <div className="mb-6 p-3 rounded-lg bg-[#120703] border border-amber-900/60 space-y-2">
            <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider block">
              📜 Leis Ativas / Em Tramitação no Jogo ({state.leis.length}) &bull; Clique na lixeira para excluir:
            </span>
            <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto scrollbar-thin p-1">
              {state.leis.map((law, idx) => (
                <div
                  key={`${law.id}_${idx}`}
                  className="px-2.5 py-1.5 rounded bg-[#1f1008] border border-amber-900/60 text-xs font-mono text-amber-200 flex items-center gap-2 shadow-sm"
                >
                  <span className="font-bold text-amber-400">{law.tipo}:</span>
                  <span className="truncate max-w-[240px]" title={law.titulo}>{law.titulo}</span>
                  <span className="text-[10px] text-slate-400">({law.status})</span>
                  <button
                    type="button"
                    onClick={() => handleDeleteExistingLaw(law.id, law.titulo)}
                    className="p-1 rounded bg-red-950/70 hover:bg-red-900 text-red-300 hover:text-red-100 border border-red-800/60 transition-colors ml-1 cursor-pointer"
                    title="Excluir esta lei do jogo"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Form Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-xs font-mono text-amber-300 mb-1">Título da Proposição</label>
            <input
              type="text"
              value={titulo}
              onChange={e => setTitulo(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#120703] border border-amber-800/70 text-amber-100 text-sm focus:outline-none focus:border-amber-500 font-serif"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono text-amber-300 mb-1">Tipo de Lei</label>
              <select
                value={tipo}
                onChange={e => setTipo(e.target.value as LegislativeType)}
                className="w-full px-3 py-2 rounded-lg bg-[#120703] border border-amber-800/70 text-amber-100 text-sm focus:outline-none focus:border-amber-500 font-mono"
              >
                <option value="PEC">PEC (3/5 - 308 votos)</option>
                <option value="PLP">PLP (Absoluta - 257)</option>
                <option value="PL">PL (Simples)</option>
                <option value="MPV">MPV (Medida Provisória)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-mono text-amber-300 mb-1">Origem / Autor</label>
              <select
                value={origem}
                onChange={e => setOrigem(e.target.value as any)}
                className="w-full px-3 py-2 rounded-lg bg-[#120703] border border-amber-800/70 text-amber-100 text-sm focus:outline-none focus:border-amber-500 font-mono"
              >
                <option value="executivo">Poder Executivo</option>
                <option value="base">Base Aliada</option>
                <option value="centrao">Centrão</option>
                <option value="oposicao">Oposição</option>
              </select>
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-mono text-amber-300 mb-1">Ementa / Conteúdo / Descrição Detalhada</label>
            <textarea
              rows={3}
              value={descricao}
              onChange={e => setDescricao(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#120703] border border-amber-800/70 text-amber-100 text-sm focus:outline-none focus:border-amber-500 font-serif"
            />
          </div>
        </div>

        {/* Impact Modifiers Section */}
        <div className="border-t border-amber-800/60 pt-4 mb-6">
          <h3 className="text-sm font-bold text-amber-300 font-mono mb-3 uppercase tracking-wider flex items-center gap-2">
            <Zap size={14} className="text-amber-400" />
            Parâmetros de Impacto na Simulação (O que a lei afeta)
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-lg bg-[#120703] border border-amber-900/60">
              <label className="block text-[11px] font-mono text-amber-400 mb-1">Impacto Fiscal (R$ Bi)</label>
              <input
                type="number"
                step="0.5"
                value={impactoFiscal}
                onChange={e => setImpactoFiscal(Number(e.target.value))}
                className="w-full px-2 py-1 rounded bg-[#1a0c06] border border-amber-800/60 text-amber-100 text-xs font-mono text-center"
              />
            </div>

            <div className="p-3 rounded-lg bg-[#120703] border border-amber-900/60">
              <label className="block text-[11px] font-mono text-amber-400 mb-1">PIB Anual (% Δ)</label>
              <input
                type="number"
                step="0.1"
                value={impactoPIB}
                onChange={e => setImpactoPIB(Number(e.target.value))}
                className="w-full px-2 py-1 rounded bg-[#1a0c06] border border-amber-800/60 text-amber-100 text-xs font-mono text-center"
              />
            </div>

            <div className="p-3 rounded-lg bg-[#120703] border border-amber-900/60">
              <label className="block text-[11px] font-mono text-amber-400 mb-1">Popularidade (% Δ)</label>
              <input
                type="number"
                step="1"
                value={impactoPopularidade}
                onChange={e => setImpactoPopularidade(Number(e.target.value))}
                className="w-full px-2 py-1 rounded bg-[#1a0c06] border border-amber-800/60 text-amber-100 text-xs font-mono text-center"
              />
            </div>

            <div className="p-3 rounded-lg bg-[#120703] border border-amber-900/60">
              <label className="block text-[11px] font-mono text-amber-400 mb-1">IDH (Δ Index)</label>
              <input
                type="number"
                step="0.001"
                value={impactoIDH}
                onChange={e => setImpactoIDH(Number(e.target.value))}
                className="w-full px-2 py-1 rounded bg-[#1a0c06] border border-amber-800/60 text-amber-100 text-xs font-mono text-center"
              />
            </div>

            <div className="p-3 rounded-lg bg-[#120703] border border-amber-900/60">
              <label className="block text-[11px] font-mono text-amber-400 mb-1">Saúde Pública (Pts)</label>
              <input
                type="number"
                value={impactoSaude}
                onChange={e => setImpactoSaude(Number(e.target.value))}
                className="w-full px-2 py-1 rounded bg-[#1a0c06] border border-amber-800/60 text-amber-100 text-xs font-mono text-center"
              />
            </div>

            <div className="p-3 rounded-lg bg-[#120703] border border-amber-900/60">
              <label className="block text-[11px] font-mono text-amber-400 mb-1">Educação / IDEB</label>
              <input
                type="number"
                value={impactoEducacao}
                onChange={e => setImpactoEducacao(Number(e.target.value))}
                className="w-full px-2 py-1 rounded bg-[#1a0c06] border border-amber-800/60 text-amber-100 text-xs font-mono text-center"
              />
            </div>

            <div className="p-3 rounded-lg bg-[#120703] border border-amber-900/60">
              <label className="block text-[11px] font-mono text-amber-400 mb-1">Criminalidade (Segurança)</label>
              <input
                type="number"
                value={impactoCriminalidade}
                onChange={e => setImpactoCriminalidade(Number(e.target.value))}
                className="w-full px-2 py-1 rounded bg-[#1a0c06] border border-amber-800/60 text-amber-100 text-xs font-mono text-center"
              />
            </div>

            <div className="p-3 rounded-lg bg-[#120703] border border-amber-900/60">
              <label className="block text-[11px] font-mono text-amber-400 mb-1">Infraestrutura</label>
              <input
                type="number"
                value={impactoInfraestrutura}
                onChange={e => setImpactoInfraestrutura(Number(e.target.value))}
                className="w-full px-2 py-1 rounded bg-[#1a0c06] border border-amber-800/60 text-amber-100 text-xs font-mono text-center"
              />
            </div>
          </div>
        </div>

        {/* Tramitacao por Comissoes */}
        <div className="border-t border-amber-800/60 pt-4 mb-6">
          <h3 className="text-sm font-bold text-amber-300 font-mono mb-2 uppercase tracking-wider flex items-center gap-2">
            <Layers size={14} className="text-amber-400" />
            Tramitação pelas Comissões (Ordem de Passagem antes do Plenário)
          </h3>
          <p className="text-xs text-amber-400/80 mb-3 font-mono">
            Selecione quais comissões permanentes a proposição deve percorrer (clique para adicionar/remover, passe o mouse para ver o nome completo):
          </p>
          <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto p-2.5 rounded-lg bg-[#120703] border border-amber-900/60 scrollbar-thin">
            {COMISSOES_PERMANENTES.map(com => {
              const isSelected = comissoesTramitacao.includes(com.sigla);
              return (
                <div key={com.sigla} className="relative group">
                  <button
                    type="button"
                    title={`${com.sigla} - ${com.nome}\nÁrea: ${com.area}\n\n${com.descricao}`}
                    onMouseEnter={() => setHoveredComissao(com)}
                    onMouseLeave={() => setHoveredComissao(null)}
                    onClick={() => {
                      sound.playClick();
                      if (isSelected) {
                        if (comissoesTramitacao.length > 1) {
                          setComissoesTramitacao(comissoesTramitacao.filter(s => s !== com.sigla));
                        } else {
                          onShowToast('A lei deve passar por pelo menos 1 comissão.');
                        }
                      } else {
                        setComissoesTramitacao([...comissoesTramitacao, com.sigla]);
                      }
                    }}
                    className={`px-2.5 py-1.5 rounded text-xs font-mono flex items-center gap-1.5 cursor-pointer transition-all ${
                      isSelected 
                        ? 'bg-amber-600 text-slate-950 font-bold border border-amber-400 shadow' 
                        : 'bg-[#1a0c06] hover:bg-amber-950 text-amber-300 border border-amber-900/60'
                    }`}
                  >
                    <span>{com.icone}</span>
                    <span className="font-bold">{com.sigla}</span>
                    <span className="text-[10px] opacity-75 max-w-[110px] truncate hidden sm:inline">
                      ({com.nome})
                    </span>
                    {isSelected && <Check size={12} className="shrink-0" />}
                  </button>

                  {/* Floating tooltip on hover over commission button */}
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:flex flex-col items-center z-50 pointer-events-none whitespace-nowrap">
                    <div className="bg-slate-950 text-amber-100 border border-amber-500 px-3 py-1.5 rounded-lg shadow-2xl text-xs font-mono flex flex-col gap-0.5 backdrop-blur-md">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm">{com.icone}</span>
                        <span className="text-amber-400 font-extrabold">{com.sigla}</span>
                        <span className="text-slate-400">&bull;</span>
                        <span className="text-amber-100 font-bold">{com.nome}</span>
                      </div>
                      <span className="text-[10px] text-amber-300/80 font-normal">Área: {com.area}</span>
                    </div>
                    <div className="w-2 h-2 bg-slate-950 border-r border-b border-amber-500 rotate-45 -mt-1" />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Painel Informativo da Comissão em Foco ao passar o mouse */}
          <div className="mt-2.5 p-2.5 rounded-lg bg-[#140a05] border border-amber-800/80 min-h-[58px] flex items-center gap-3 transition-all">
            {hoveredComissao ? (
              <div className="flex items-start gap-3 w-full animate-in fade-in duration-150">
                <div className="w-10 h-10 rounded-lg bg-amber-950/80 border border-amber-600/70 flex items-center justify-center text-xl shrink-0 shadow-inner">
                  {hoveredComissao.icone}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-0.5">
                    <span className="font-mono font-bold text-amber-200 text-xs px-2 py-0.5 rounded bg-amber-900/90 border border-amber-600">
                      {hoveredComissao.sigla}
                    </span>
                    <h4 className="text-xs sm:text-sm font-serif font-bold text-amber-100">
                      {hoveredComissao.nome}
                    </h4>
                    {hoveredComissao.partidoPresidente && (
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-900 border border-amber-700/60 text-amber-300">
                        Presidência: {hoveredComissao.partidoPresidente}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-amber-300/90 font-mono leading-relaxed">
                    <strong className="text-amber-200">Área:</strong> {hoveredComissao.area} &bull; <span className="text-amber-400/80">{hoveredComissao.descricao}</span>
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-xs font-mono text-amber-400/70 flex items-center gap-2">
                <Info size={16} className="text-amber-400/80 shrink-0" />
                <span>
                  Passe o mouse por cima de qualquer comissão para ver o <strong>nome completo</strong> e área temática.
                </span>
              </div>
            )}
          </div>

          <div className="mt-2.5 text-xs font-mono text-amber-400/90 flex flex-wrap items-center gap-1.5">
            <span className="text-amber-400/70 font-semibold mr-1">Ordem atual de tramitação:</span>
            {comissoesTramitacao.map((sigla, idx) => {
              const comInfo = COMISSOES_PERMANENTES.find(c => c.sigla === sigla);
              return (
                <React.Fragment key={`${sigla}-${idx}`}>
                  <div className="relative group inline-flex">
                    <span
                      onMouseEnter={() => setHoveredComissao(comInfo || null)}
                      onMouseLeave={() => setHoveredComissao(null)}
                      title={comInfo ? `${comInfo.sigla} - ${comInfo.nome} (${comInfo.area})` : sigla}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-950/90 border border-amber-600/70 text-amber-200 font-bold hover:bg-amber-900 hover:border-amber-400 cursor-help transition-all shadow-sm"
                    >
                      <span>{comInfo?.icone || '🏛️'}</span>
                      <span>{sigla}</span>
                      {comInfo?.nome && (
                        <span className="text-[10px] text-amber-300/80 hidden sm:inline font-normal max-w-[160px] truncate">
                          ({comInfo.nome})
                        </span>
                      )}
                    </span>

                    {/* Floating tooltip on tramitacao chip */}
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:flex flex-col items-center z-50 pointer-events-none whitespace-nowrap">
                      <div className="bg-slate-950 text-amber-100 border border-amber-500 px-3 py-1.5 rounded-lg shadow-2xl text-xs font-mono flex flex-col gap-0.5 backdrop-blur-md">
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm">{comInfo?.icone || '🏛️'}</span>
                          <span className="text-amber-400 font-extrabold">{sigla}</span>
                          <span className="text-slate-400">&bull;</span>
                          <span className="text-amber-100 font-bold">{comInfo?.nome || sigla}</span>
                        </div>
                        {comInfo?.area && (
                          <span className="text-[10px] text-amber-300/80 font-normal">Área: {comInfo.area}</span>
                        )}
                      </div>
                      <div className="w-2 h-2 bg-slate-950 border-r border-b border-amber-500 rotate-45 -mt-1" />
                    </div>
                  </div>
                  {idx < comissoesTramitacao.length - 1 && (
                    <span className="text-amber-500 font-bold">➔</span>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-amber-800/60">
          <button
            onClick={() => { sound.playClick(); onClose(); }}
            className="px-4 py-2 rounded-lg bg-amber-950/60 hover:bg-amber-900/80 text-amber-300 text-xs font-mono font-bold border border-amber-700/60 cursor-pointer transition-all"
          >
            Cancelar
          </button>

          <button
            onClick={handleInjectIntoQueue}
            className="px-4 py-2 rounded-lg bg-gradient-to-r from-amber-700 to-amber-600 hover:from-amber-600 hover:to-amber-500 text-slate-950 text-xs font-mono font-black shadow-md cursor-pointer transition-all flex items-center gap-1.5"
          >
            <Plus size={14} />
            Inserir na Fila do Congresso
          </button>

          <button
            onClick={handleSanctionImmediately}
            className="px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-700 to-emerald-600 hover:from-emerald-600 hover:to-emerald-500 text-white text-xs font-mono font-bold shadow-md cursor-pointer transition-all flex items-center gap-1.5"
          >
            <CheckCircle2 size={14} />
            Sancionar / Promulgar Imediatamente
          </button>
        </div>

        {/* In-App Confirmation Modal: Delete Law */}
        {lawToDelete && (
          <div 
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in duration-150"
            onClick={(e) => { e.stopPropagation(); setLawToDelete(null); }}
          >
            <div 
              className="bg-[#180e08] border-2 border-red-600/90 rounded-xl p-5 max-w-md w-full shadow-2xl space-y-4 text-slate-100 relative"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 text-red-400">
                <div className="p-2.5 rounded-lg bg-red-950/90 border border-red-700/80 text-red-300">
                  <Trash2 size={22} />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-base text-red-200">Excluir Proposição / Lei?</h3>
                  <p className="text-xs text-red-400/90 font-mono">Remoção permanente da simulação</p>
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-[#0e0704] border border-red-900/50 text-xs font-mono space-y-1.5">
                <div>Título: <strong className="text-amber-300">{lawToDelete.title}</strong></div>
                <div>ID: <strong className="text-slate-300">#{lawToDelete.id}</strong></div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setLawToDelete(null)}
                  className="px-4 py-2 rounded-lg bg-[#2c1d11] hover:bg-[#3d2817] text-slate-300 text-xs font-bold border border-slate-700 transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const id = lawToDelete.id;
                    const lTitle = lawToDelete.title;
                    setLawToDelete(null);
                    sound.playClick();
                    onUpdateState(prev => {
                      const next = JSON.parse(JSON.stringify(prev)) as GameState;
                      if (next.leis) {
                        next.leis = next.leis.filter(l => l.id !== id);
                      }
                      return next;
                    });
                    onShowToast(`🗑️ Lei "${lTitle}" excluída do jogo!`);
                  }}
                  className="px-4 py-2 rounded-lg bg-red-700 hover:bg-red-600 text-white text-xs font-bold transition-all cursor-pointer shadow-lg flex items-center gap-1.5"
                >
                  <Trash2 size={14} />
                  <span>Confirmar Exclusão</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
