import React, { useState } from 'react';
import { 
  PoliticianDNA, 
  SkinToneId, 
  HairColorType, 
  SKIN_PALETTES,
  HAIR_COLOR_PALETTES,
  PRESET_PORTRAITS,
  getDeterministicDNA,
  getRealisticPortraitUrl
} from '../utils/portraitGenerator';
import { PoliticianPortrait } from './PoliticianPortrait';
import { 
  User, 
  Scissors, 
  Glasses, 
  Shirt, 
  Check, 
  Dice5,
  Eye,
  Award,
  Download
} from 'lucide-react';

export interface PoliticianPortraitCustomizerProps {
  initialDna?: PoliticianDNA;
  gender?: 'masculino' | 'feminino';
  partyId?: string;
  candidateName?: string;
  onSave?: (dna: PoliticianDNA) => void;
  onChange?: (dna: PoliticianDNA) => void;
  onClose?: () => void;
  isModal?: boolean;
}

type TabType = 'face' | 'hair' | 'accessories' | 'attire';

const SKIN_TONE_NAMES: Record<SkinToneId, { name: string; hex: string }> = {
  1: { name: 'Pele Clara 1', hex: '#FFE0D0' },
  2: { name: 'Pele Clara 2', hex: '#F7CEB5' },
  3: { name: 'Pele Bege 3', hex: '#E3B18A' },
  4: { name: 'Pele Média 4', hex: '#C88F61' },
  5: { name: 'Pele Parda 5', hex: '#A36B40' },
  6: { name: 'Pele Negra 6', hex: '#7C4524' },
  7: { name: 'Pele Negra 7', hex: '#56301A' },
  8: { name: 'Pele Negra 8', hex: '#391E11' },
};

const FEMININE_HEAD_VARIANTS = [
  { id: 'bangs', name: 'Franja 1' },
  { id: 'bangs2', name: 'Franja 2' },
  { id: 'bun', name: 'Coque' },
  { id: 'cornrows', name: 'Tranças' },
  { id: 'grayBun', name: 'Coque Grisalho' },
  { id: 'grayMedium', name: 'Médio Grisalho' },
  { id: 'long', name: 'Longo' },
  { id: 'medium1', name: 'Médio 1' },
];

const MASCULINE_HEAD_VARIANTS = [
  { id: 'short1', name: 'Curto 1' },
  { id: 'short2', name: 'Curto 2' },
  { id: 'short3', name: 'Curto 3' },
  { id: 'short4', name: 'Curto 4' },
  { id: 'short5', name: 'Curto 5' },
  { id: 'pomp', name: 'Pompadour' },
  { id: 'dreads1', name: 'Dreads' },
  { id: 'afro', name: 'Afro' },
  { id: 'flatTop', name: 'Flat Top' },
  { id: 'shaved1', name: 'Raspado' },
  { id: 'noHair1', name: 'Calvo 1' },
  { id: 'noHair3', name: 'Calvo 2' },
];

const EXPRESSION_VARIANTS = [
  { id: 'calm', name: 'Calmo / Confiante', desc: 'Sereno' },
  { id: 'smile', name: 'Sorriso Amigável', desc: 'Carismático' },
  { id: 'serious', name: 'Sério / Solene', desc: 'Rigoroso' },
  { id: 'concerned', name: 'Preocupado', desc: 'Analítico' },
  { id: 'contempt', name: 'Contempt / Focado', desc: 'Decidido' },
  { id: 'driven', name: 'Determinado', desc: 'Energético' },
  { id: 'explaining', name: 'Explicando', desc: 'Orador' },
  { id: 'old', name: 'Sábio / Maduro', desc: 'Experiente' },
];

const FACIAL_HAIR_VARIANTS = [
  { id: 'nenhum', name: 'Sem Barba' },
  { id: 'chin', name: 'Barba Curta' },
  { id: 'full', name: 'Barba Cheia 1' },
  { id: 'full2', name: 'Barba Cheia 2' },
  { id: 'full3', name: 'Barba Lenhador' },
  { id: 'full4', name: 'Barba Densa' },
  { id: 'goatee1', name: 'Cavanhaque 1' },
  { id: 'goatee2', name: 'Cavanhaque 2' },
  { id: 'moustache1', name: 'Bigode 1' },
  { id: 'moustache2', name: 'Bigode 2' },
  { id: 'moustache3', name: 'Bigode 3' },
  { id: 'moustache4', name: 'Bigode 4' },
  { id: 'moustache5', name: 'Bigode 5' },
  { id: 'moustache6', name: 'Bigode 6' },
  { id: 'moustache7', name: 'Bigode 7' },
  { id: 'moustache9', name: 'Bigode Estiloso' },
];

const ACCESSORIES_VARIANTS = [
  { id: 'nenhum', name: 'Sem Óculos' },
  { id: 'glasses', name: 'Óculos Retangular' },
  { id: 'glasses2', name: 'Óculos Redondo' },
  { id: 'glasses3', name: 'Óculos Leitura' },
  { id: 'glasses4', name: 'Óculos Fino' },
  { id: 'glasses5', name: 'Óculos Moderno' },
  { id: 'sunglasses', name: 'Óculos Escuros' },
];

const HAIR_COLOR_LABELS: Record<HairColorType, { label: string; preview: string }> = {
  preto: { label: 'Preto', preview: '#171717' },
  castanho: { label: 'Castanho', preview: '#451A03' },
  loiro: { label: 'Loiro', preview: '#D97706' },
  ruivo: { label: 'Ruivo', preview: '#9A3412' },
  grisalho: { label: 'Grisalho', preview: '#64748B' },
  calvo: { label: 'Calvície', preview: '#4A2A18' },
  branco: { label: 'Branco', preview: '#E2E8F0' },
};

const PRESET_SUIT_COLORS = [
  { label: 'Azul Marinho', hex: '#1E293B' },
  { label: 'Grafite Escuro', hex: '#18181B' },
  { label: 'Preto Oficial', hex: '#090D16' },
  { label: 'Azul Royal', hex: '#1E3A8A' },
  { label: 'Cinza Médio', hex: '#334155' },
  { label: 'Verde Petróleo', hex: '#064E3B' },
  { label: 'Bordô Imperial', hex: '#4C0519' },
  { label: 'Areia / Linho', hex: '#78716C' },
];

const BACKGROUND_OPTIONS = [
  { id: 'azul_oficial', name: 'Azul Presidencial', desc: 'Palácio do Planalto', iconBg: 'bg-blue-950' },
  { id: 'gabinete_madeira', name: 'Gabinete Nobre', desc: 'Jacarandá maciço', iconBg: 'bg-amber-950' },
  { id: 'plenario_desfocado', name: 'Plenário', desc: 'Hemiciclo esmeralda', iconBg: 'bg-emerald-950' },
  { id: 'bandeira_brasil', name: 'Pavilhão Nacional', desc: 'Bandeira do Brasil', iconBg: 'bg-green-900' },
  { id: 'parede_neutra', name: 'Estúdio Neutro', desc: 'Ardósia executiva', iconBg: 'bg-slate-800' },
  { id: 'congresso_esplanada', name: 'Esplanada', desc: 'Torres e cúpulas', iconBg: 'bg-sky-950' },
];

export const PoliticianPortraitCustomizer: React.FC<PoliticianPortraitCustomizerProps> = ({
  initialDna,
  gender = 'masculino',
  partyId,
  candidateName = 'Candidato(a)',
  onSave,
  onChange,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('face');
  
  const [dna, setDna] = useState<PoliticianDNA>(() => {
    if (initialDna) return initialDna;
    return getDeterministicDNA(
      `${candidateName}_${partyId || 'party'}`,
      candidateName,
      partyId,
      gender as 'masculino' | 'feminino',
      45
    );
  });

  const updateDna = (patch: Partial<PoliticianDNA>) => {
    const updated = { ...dna, ...patch };
    setDna(updated);
    if (onChange) onChange(updated);
  };

  const handleRandomize = () => {
    const randomSeed = `rand_${Date.now()}_${Math.random()}`;
    const newDna = getDeterministicDNA(randomSeed, undefined, partyId, dna.gender || gender, dna.age || 45);
    setDna(newDna);
    if (onChange) onChange(newDna);
  };

  const handleExportSvg = async () => {
    try {
      const portraitUrl = getRealisticPortraitUrl(dna, candidateName || 'politico');
      const response = await fetch(portraitUrl);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const sanitizedName = (candidateName || 'candidato').toLowerCase().replace(/\s+/g, '-');
      a.download = `retrato-oficial-${sanitizedName}.jpg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      const portraitUrl = getRealisticPortraitUrl(dna, candidateName || 'politico');
      window.open(portraitUrl, '_blank');
    }
  };

  const handleSave = () => {
    if (onSave) onSave(dna);
    if (onClose) onClose();
  };

  const currentHeadVariants = dna.gender === 'feminino' ? FEMININE_HEAD_VARIANTS : MASCULINE_HEAD_VARIANTS;

  return (
    <div id="portrait-customizer-container" className="flex flex-col lg:flex-row gap-6 w-full max-w-6xl mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-2xl text-slate-100">
      
      {/* COLUNA ESQUERDA (FIXA): PREVIEW E BOTÕES PRINCIPAIS */}
      <div id="portrait-preview-panel" className="w-full lg:w-72 flex flex-col items-center bg-slate-950/90 border border-slate-800/80 rounded-2xl p-5 shrink-0 shadow-2xl">
        <div className="w-full flex items-center justify-between mb-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5" /> Retrato em Tempo Real
          </span>
          <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full border border-slate-700">
            Open-Peeps v10
          </span>
        </div>

        {/* MOLDURA DO RETRATO (ESTRITAMENTE CONTIDA NO CONTAINER PAI) */}
        <div id="portrait-preview-container" className="relative group my-2 p-1.5 rounded-2xl bg-gradient-to-b from-amber-500/20 via-slate-800 to-slate-900 border border-amber-500/30 shadow-xl">
          <div className="w-48 h-56 sm:w-52 sm:h-60 rounded-xl overflow-hidden shadow-inner bg-slate-950 flex items-center justify-center">
            <PoliticianPortrait dna={dna} size="full" className="w-full h-full" showPin={true} />
          </div>
          {dna.pinBadge && (
            <div className="absolute top-3 right-3 bg-slate-900/90 border border-amber-400/40 rounded-full px-2 py-0.5 text-[9px] text-amber-300 font-semibold shadow flex items-center gap-1">
              <Award className="w-2.5 h-2.5 text-amber-400" /> Oficial
            </div>
          )}
        </div>

        {/* NOME E IDENTIFICAÇÃO DO CANDIDATO */}
        <div className="text-center mt-2 mb-3 w-full">
          <h3 className="font-serif font-bold text-base text-slate-100 truncate">{candidateName}</h3>
          <p className="text-xs text-slate-400 flex items-center justify-center gap-2 mt-0.5">
            <span>{dna.gender === 'feminino' ? 'Candidata' : 'Candidato'}</span>
          </p>
        </div>

        {/* BOTÃO ALEATORIZAR DNA E EXPORTAR */}
        <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-slate-800/80">
          <button
            type="button"
            id="btn-randomize-dna"
            onClick={handleRandomize}
            className="py-2 px-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 shadow-md transition-all active:scale-95 cursor-pointer"
          >
            <Dice5 className="w-4 h-4 shrink-0" />
            <span className="truncate">Aleatorizar</span>
          </button>
          <button
            type="button"
            id="btn-export-svg-portrait"
            onClick={handleExportSvg}
            className="py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border border-slate-700 shadow-md transition-all active:scale-95 cursor-pointer"
            title="Baixar Retrato Oficial"
          >
            <Download className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="truncate">Baixar</span>
          </button>
        </div>

        {/* BOTÃO DE CONFIRMAÇÃO */}
        {onSave && (
          <div className="w-full mt-4 pt-2 border-t border-slate-800">
            <button
              type="button"
              id="btn-save-portrait"
              onClick={handleSave}
              className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-semibold flex items-center justify-center gap-2 shadow-lg transition-all active:scale-95 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Confirmar Retrato</span>
            </button>
          </div>
        )}
      </div>

      {/* COLUNA DIREITA (SCROLLABLE): PAINEL DE OPÇÕES & GRIDS DENSAS */}
      <div id="portrait-options-panel" className="flex-1 flex flex-col min-w-0 bg-slate-950/60 border border-slate-800 rounded-2xl p-5 shadow-xl">
        
        {/* NAVEGAÇÃO ENTRE ABAS */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-950/80 border border-slate-800 rounded-xl mb-5 overflow-x-auto scrollbar-thin shrink-0">
          <button
            type="button"
            id="tab-btn-face"
            onClick={() => setActiveTab('face')}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'face'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Rosto & Pele</span>
          </button>

          <button
            type="button"
            id="tab-btn-hair"
            onClick={() => setActiveTab('hair')}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'hair'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Scissors className="w-3.5 h-3.5" />
            <span>Cabelo & Barba</span>
          </button>

          <button
            type="button"
            id="tab-btn-accessories"
            onClick={() => setActiveTab('accessories')}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'accessories'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Glasses className="w-3.5 h-3.5" />
            <span>Acessórios</span>
          </button>

          <button
            type="button"
            id="tab-btn-attire"
            onClick={() => setActiveTab('attire')}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'attire'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Shirt className="w-3.5 h-3.5" />
            <span>Traje & Fundo</span>
          </button>
        </div>

        {/* CONTEÚDO COM ROLAGEM INDEPENDENTE */}
        <div className="flex-1 overflow-y-auto max-h-[520px] pr-2 space-y-6 custom-scrollbar">

          {/* ============================================================= */}
          {/* ABA 1: ROSTO & PELE */}
          {/* ============================================================= */}
          {activeTab === 'face' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              
              {/* TOM DE PELE (SWATCHES CIRCULARES GRANDES) */}
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300 block mb-2.5">
                  Tom de Pele (Open-Peeps)
                </label>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5">
                  {([1, 2, 3, 4, 5, 6, 7, 8] as SkinToneId[]).map((tone) => {
                    const isSelected = dna.skinColor === tone;
                    const toneInfo = SKIN_TONE_NAMES[tone];
                    return (
                      <button
                        key={tone}
                        type="button"
                        onClick={() => updateDna({ skinColor: tone })}
                        title={toneInfo.name}
                        className={`group relative flex flex-col items-center p-2 rounded-xl border transition-all cursor-pointer ${
                          isSelected
                            ? 'border-amber-400 bg-amber-500/20 ring-2 ring-amber-400 scale-105 shadow-lg'
                            : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                        }`}
                      >
                        <div
                          className="w-8 h-8 rounded-full border-2 border-black/30 shadow-md transition-transform group-hover:scale-110"
                          style={{ backgroundColor: toneInfo.hex }}
                        />
                        <span className="text-[10px] mt-1.5 text-slate-300 font-bold">#{tone}</span>
                        {isSelected && (
                          <div className="absolute -top-1 -right-1 bg-amber-500 text-slate-950 rounded-full p-0.5 shadow">
                            <Check className="w-2.5 h-2.5 stroke-[3]" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* EXPRESSÃO FACIAL (GRID DENSA) */}
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300 block mb-2.5">
                  Expressão Facial (expressionVariant)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {EXPRESSION_VARIANTS.map((exp) => {
                    const isSelected = (dna.expressionVariant || dna.expression || 'calm') === exp.id;
                    return (
                      <button
                        key={exp.id}
                        type="button"
                        onClick={() => updateDna({ expressionVariant: exp.id, expression: exp.id as any })}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'border-amber-400 bg-amber-500/20 ring-2 ring-amber-400 shadow-md'
                            : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                        }`}
                      >
                        <div className="text-xs font-bold text-slate-200">{exp.name}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{exp.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* GÊNERO DO RETRATO (FILTRA PENTEADOS E BARBA AUTOMATICAMENTE) */}
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300 block mb-2.5">
                  Gênero do Retrato (Filtra Penteados e Barba)
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { id: 'masculino', label: 'Masculino', desc: 'Estilos curtos e barba' },
                    { id: 'feminino', label: 'Feminino', desc: 'Estilos longos e coques' },
                  ].map((g) => {
                    const isSelected = dna.gender === g.id;
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => {
                          const newGender = g.id as 'masculino' | 'feminino';
                          const patch: Partial<PoliticianDNA> = { gender: newGender };
                          if (newGender === 'feminino') {
                            patch.facialHairVariant = 'nenhum';
                            patch.facialHair = 'nenhum';
                            patch.headVariant = 'bangs';
                          } else {
                            patch.headVariant = 'short1';
                          }
                          updateDna(patch);
                        }}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'border-amber-400 bg-amber-500/20 ring-2 ring-amber-400'
                            : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                        }`}
                      >
                        <div className="text-xs font-semibold text-slate-200">{g.label}</div>
                        <div className="text-[10px] text-slate-400">{g.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

            </div>
          )}

          {/* ============================================================= */}
          {/* ABA 2: CABELO & BARBA */}
          {/* ============================================================= */}
          {activeTab === 'hair' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              
              {/* COR DO CABELO (SWATCHES) */}
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300 block mb-2.5">
                  Cor do Cabelo
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {(Object.keys(HAIR_COLOR_LABELS) as HairColorType[]).map((cKey) => {
                    const cInfo = HAIR_COLOR_LABELS[cKey];
                    const isSelected = dna.hairColor === cKey;
                    return (
                      <button
                        key={cKey}
                        type="button"
                        onClick={() => updateDna({ hairColor: cKey })}
                        className={`p-2.5 rounded-xl border flex items-center gap-2.5 transition-all cursor-pointer ${
                          isSelected
                            ? 'border-amber-400 bg-amber-500/20 ring-2 ring-amber-400 text-white shadow'
                            : 'border-slate-800 bg-slate-950/60 hover:border-slate-700 text-slate-300'
                        }`}
                      >
                        <div
                          className="w-6 h-6 rounded-full border-2 border-slate-600 shadow-inner shrink-0"
                          style={{ backgroundColor: cInfo.preview }}
                        />
                        <span className="text-xs font-medium truncate">{cInfo.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* CABELO / CABEÇA (FILTRADO POR GÊNERO) */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Estilo de Cabelo / Penteado ({dna.gender === 'feminino' ? 'Feminino' : 'Masculino'})
                  </label>
                  <span className="text-[10px] text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                    {currentHeadVariants.length} opções
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {currentHeadVariants.map((h) => {
                    const isSelected = (dna.headVariant || (dna.gender === 'feminino' ? 'bangs' : 'short1')) === h.id;
                    return (
                      <button
                        key={h.id}
                        type="button"
                        onClick={() => updateDna({ headVariant: h.id, hairStyle: h.id })}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'border-amber-400 bg-amber-500/20 ring-2 ring-amber-400 text-amber-200'
                            : 'border-slate-800 bg-slate-950/50 hover:border-slate-700 text-slate-300'
                        }`}
                      >
                        <div className="text-[10px] font-bold text-slate-500 uppercase">{h.id}</div>
                        <div className="text-xs font-semibold mt-0.5 truncate">{h.name}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* BARBA & BIGODE (DESATIVADO PARA PERFIS FEMININOS) */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Barba & Bigode
                  </label>
                  {dna.gender === 'feminino' && (
                    <span className="text-[10px] text-amber-400 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-800">
                      Indisponível para perfil feminino
                    </span>
                  )}
                </div>
                {dna.gender === 'feminino' ? (
                  <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-800/80 text-xs text-slate-400 text-center">
                    Pelos faciais desativados automaticamente para o perfil feminino.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {FACIAL_HAIR_VARIANTS.map((f) => {
                      const isSelected = (dna.facialHairVariant || dna.facialHair || 'nenhum') === f.id;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => updateDna({ facialHairVariant: f.id, facialHair: f.id as any })}
                          className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                            isSelected
                              ? 'border-amber-400 bg-amber-500/20 ring-2 ring-amber-400 text-amber-200'
                              : 'border-slate-800 bg-slate-950/50 hover:border-slate-700 text-slate-300'
                          }`}
                        >
                          <div className="text-[10px] font-bold text-slate-500 uppercase">{f.id}</div>
                          <div className="text-xs font-semibold mt-0.5 truncate">{f.name}</div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

            </div>
          )}

          {/* ============================================================= */}
          {/* ABA 3: ACESSÓRIOS */}
          {/* ============================================================= */}
          {activeTab === 'accessories' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              
              {/* ÓCULOS / ACESSÓRIOS (accessoriesVariant) */}
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300 block mb-2.5">
                  Óculos & Acessórios Oculares (accessoriesVariant)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {ACCESSORIES_VARIANTS.map((acc) => {
                    const isSelected = (dna.accessoriesVariant || dna.eyewear || 'nenhum') === acc.id;
                    return (
                      <button
                        key={acc.id}
                        type="button"
                        onClick={() => updateDna({ accessoriesVariant: acc.id, eyewear: acc.id as any })}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'border-amber-400 bg-amber-500/20 ring-2 ring-amber-400 text-amber-200'
                            : 'border-slate-800 bg-slate-950/50 hover:border-slate-700 text-slate-300'
                        }`}
                      >
                        <Glasses className="w-4 h-4 text-amber-400 mb-1" />
                        <div className="text-xs font-bold">{acc.name}</div>
                        <div className="text-[10px] text-slate-400 uppercase mt-0.5">ID: {acc.id}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* BROCHE / PIN NA LAPELA */}
              <div className="bg-slate-950/40 border border-slate-800/80 rounded-xl p-4 flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-amber-400" />
                    <span>Broche / Pin Oficial do Brasil na Lapela</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Insígnia dourada institucional.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => updateDna({ pinBadge: !dna.pinBadge })}
                  className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors duration-200 cursor-pointer ${
                    dna.pinBadge ? 'bg-emerald-600 justify-end' : 'bg-slate-800 justify-start'
                  }`}
                >
                  <div className="w-4 h-4 rounded-full bg-white shadow-md" />
                </button>
              </div>

            </div>
          )}

          {/* ============================================================= */}
          {/* ABA 4: TRAJE & FUNDO */}
          {/* ============================================================= */}
          {activeTab === 'attire' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              
              {/* CORES DO PALETÓ (clothingColor) */}
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300 block mb-2.5">
                  Cor do Paletó / Vestimenta (clothingColor)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {PRESET_SUIT_COLORS.map((color) => {
                    const isSelected = (dna.suitColor || '#1E293B') === color.hex;
                    return (
                      <button
                        key={color.hex}
                        type="button"
                        onClick={() => updateDna({ suitColor: color.hex })}
                        className={`p-2.5 rounded-xl border flex items-center gap-2.5 transition-all cursor-pointer ${
                          isSelected
                            ? 'border-amber-400 bg-amber-500/20 ring-2 ring-amber-400 text-white shadow'
                            : 'border-slate-800 bg-slate-950/60 hover:border-slate-700 text-slate-300'
                        }`}
                      >
                        <div
                          className="w-6 h-6 rounded-full border-2 border-slate-600 shadow-inner shrink-0"
                          style={{ backgroundColor: color.hex }}
                        />
                        <span className="text-xs font-medium truncate">{color.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* CENÁRIO DE FUNDO DA FOTO OFICIAL */}
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300 block mb-2.5">
                  Cenário de Fundo da Foto Oficial
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {BACKGROUND_OPTIONS.map((bg) => {
                    const isSelected = dna.background === bg.id;
                    return (
                      <button
                        key={bg.id}
                        type="button"
                        onClick={() => updateDna({ background: bg.id as any })}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'border-amber-400 bg-amber-500/20 ring-2 ring-amber-400'
                            : 'border-slate-800 bg-slate-950/50 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <div className={`w-3.5 h-3.5 rounded-full ${bg.iconBg} border border-slate-600`} />
                          <div className="text-xs font-bold text-slate-200">{bg.name}</div>
                        </div>
                        <div className="text-[10px] text-slate-400 leading-tight">{bg.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

            </div>
          )}

        </div>
      </div>
    </div>
  );
};
