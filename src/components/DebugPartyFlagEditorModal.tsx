import React, { useState } from 'react';
import { GameState, PoliticalParty } from '../types';
import { sound } from '../utils/audio';
import { 
  X, 
  Save, 
  Flag, 
  Layers, 
  Sparkles, 
  Search, 
  Palette, 
  Check, 
  Image as ImageIcon,
  Building2,
  Smile
} from 'lucide-react';

interface DebugPartyFlagEditorModalProps {
  state: GameState;
  isOpen: boolean;
  onClose: () => void;
  onUpdateState: (newState: GameState) => void;
  onOpenSymbolLibrary?: (onSelect: (char: string) => void) => void;
  onToast?: (msg: string) => void;
}

const COMMON_PARTY_COLORS = [
  '#ef4444', // Red (PT, PCdoB)
  '#3b82f6', // Blue (PSDB, PL)
  '#10b981', // Green (PV, MDB)
  '#f59e0b', // Amber/Yellow (Solidariedade, Avante)
  '#f97316', // Orange (Novo)
  '#8b5cf6', // Purple (Podemos, Cidadania)
  '#ec4899', // Pink
  '#06b6d4', // Cyan (União Brasil)
  '#1e293b', // Slate Dark
  '#6366f1'  // Indigo (Republicanos)
];

const ESPECTROS = [
  { id: 'extrema_esquerda', label: 'Extrema-Esquerda' },
  { id: 'esquerda', label: 'Esquerda' },
  { id: 'centro_esquerda', label: 'Centro-Esquerda' },
  { id: 'centro', label: 'Centro' },
  { id: 'centro_direita', label: 'Centro-Direita' },
  { id: 'direita', label: 'Direita' },
  { id: 'extrema_direita', label: 'Extrema-Direita' }
];

export const DebugPartyFlagEditorModal: React.FC<DebugPartyFlagEditorModalProps> = ({
  state,
  isOpen,
  onClose,
  onUpdateState,
  onOpenSymbolLibrary,
  onToast
}) => {
  const [activeTab, setActiveTab] = useState<'partidos' | 'pais'>('partidos');
  
  // Country identity state
  const [countryFlag, setCountryFlag] = useState(state.countryFlag || '🇧🇷');
  const [countryName, setCountryName] = useState(state.countryName || 'República Federativa do Brasil');
  const [countryCoatOfArms, setCountryCoatOfArms] = useState(state.countryCoatOfArms || '');

  // Party editor state
  const partiesList = state.partidos || [];
  const [selectedPartyId, setSelectedPartyId] = useState<string>(partiesList[0]?.id || '');
  const [searchQuery, setSearchQuery] = useState('');

  // Selected party form
  const selectedParty = partiesList.find(p => p.id === selectedPartyId) || partiesList[0];
  const [partySigla, setPartySigla] = useState(selectedParty?.sigla || '');
  const [partyNomeCompleto, setPartyNomeCompleto] = useState(selectedParty?.nomeCompleto || '');
  const [partySimbolo, setPartySimbolo] = useState(selectedParty?.simbolo || '');
  const [partyLogoUrl, setPartyLogoUrl] = useState(selectedParty?.logoUrl || '');
  const [partyCor, setPartyCor] = useState(selectedParty?.cor || '#3b82f6');
  const [partyNumero, setPartyNumero] = useState<number>(selectedParty?.numeroEleitoral || 0);
  const [partyEspectro, setPartyEspectro] = useState(selectedParty?.espectro || 'centro');
  const [partyPosicao, setPartyPosicao] = useState(selectedParty?.posicaoAtual || 'centrao');

  if (!isOpen) return null;

  const handleSelectParty = (p: PoliticalParty) => {
    setSelectedPartyId(p.id);
    setPartySigla(p.sigla);
    setPartyNomeCompleto(p.nomeCompleto);
    setPartySimbolo(p.simbolo || '');
    setPartyLogoUrl(p.logoUrl || '');
    setPartyCor(p.cor || '#3b82f6');
    setPartyNumero(p.numeroEleitoral || 0);
    setPartyEspectro(p.espectro);
    setPartyPosicao(p.posicaoAtual);
    sound.playClick();
  };

  const handleSaveCountryIdentity = () => {
    const nextState: GameState = {
      ...state,
      countryFlag: countryFlag.trim() || '🇧🇷',
      countryName: countryName.trim() || 'Brasil',
      countryCoatOfArms: countryCoatOfArms.trim() || undefined
    };

    onUpdateState(nextState);
    sound.playClick();
    if (onToast) onToast(`🇧🇷 Identidade do país atualizada: ${countryFlag} ${countryName}!`);
  };

  const handleSaveParty = () => {
    if (!selectedParty) return;

    const nextState: GameState = JSON.parse(JSON.stringify(state));
    if (Array.isArray(nextState.partidos)) {
      const idx = nextState.partidos.findIndex(p => p.id === selectedParty.id);
      if (idx >= 0) {
        nextState.partidos[idx] = {
          ...nextState.partidos[idx],
          sigla: partySigla.trim() || nextState.partidos[idx].sigla,
          nomeCompleto: partyNomeCompleto.trim() || nextState.partidos[idx].nomeCompleto,
          simbolo: partySimbolo.trim() || undefined,
          logoUrl: partyLogoUrl.trim() || undefined,
          cor: partyCor,
          numeroEleitoral: partyNumero || undefined,
          espectro: partyEspectro as any,
          posicaoAtual: partyPosicao as any
        };

        if (typeof window !== 'undefined') {
          fetch('/api/save-party', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(nextState.partidos[idx])
          }).catch(() => {});
        }
      }
    }

    onUpdateState(nextState);
    sound.playClick();
    if (onToast) onToast(`🎨 Partido ${partySigla} atualizado com sucesso!`);
  };

  const filteredParties = partiesList.filter(p => {
    const q = searchQuery.toLowerCase().trim();
    return !q || p.sigla.toLowerCase().includes(q) || p.nomeCompleto.toLowerCase().includes(q);
  });

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        className="bg-[#120b06] border-2 border-[#d4af37] text-slate-100 w-full max-w-4xl max-h-[92vh] rounded-xl shadow-2xl flex flex-col overflow-hidden relative"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#1e1109] px-5 py-3.5 border-b border-[#d4af37]/40 flex items-center justify-between shadow-md">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xl">
              🎨
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-serif font-bold text-amber-200 tracking-wide flex items-center gap-2">
                <span>Editor de Partidos & Símbolo do País (Debug)</span>
              </h2>
              <p className="text-[11px] text-amber-400/80 font-mono">
                Personalize os símbolos e cores das legendas partidárias e a bandeira oficial da nação
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-[#2c1d11] hover:bg-[#3d2512] text-amber-300 border border-amber-900/60 transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Tab Selector */}
        <div className="bg-[#180f08] border-b border-[#3d2512] px-5 flex items-center gap-4">
          <button
            onClick={() => setActiveTab('partidos')}
            className={`py-2.5 text-xs font-serif font-bold tracking-wider uppercase border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
              activeTab === 'partidos'
                ? 'border-amber-400 text-amber-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>Partidos Políticos</span>
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-amber-950 text-amber-400 border border-amber-800">
              {partiesList.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('pais')}
            className={`py-2.5 text-xs font-serif font-bold tracking-wider uppercase border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
              activeTab === 'pais'
                ? 'border-amber-400 text-amber-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Flag size={14} />
            <span>Bandeira & Identidade do País</span>
          </button>
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-5 scrollbar-thin">
          {activeTab === 'partidos' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
              {/* Left Column: Party List */}
              <div className="md:col-span-5 space-y-3">
                <div className="relative">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Filtrar partido..."
                    className="w-full pl-9 pr-3 py-1.5 bg-[#1c1109] border border-[#3d2512] rounded text-xs text-slate-200 focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>

                <div className="space-y-1.5 max-h-[55vh] overflow-y-auto pr-1 scrollbar-thin">
                  {filteredParties.map(p => {
                    const isSelected = p.id === selectedPartyId;
                    return (
                      <div
                        key={p.id}
                        onClick={() => handleSelectParty(p)}
                        className={`p-2.5 rounded-lg border cursor-pointer transition-all flex items-center justify-between ${
                          isSelected
                            ? 'bg-[#28180c] border-amber-500 shadow-md'
                            : 'bg-[#180f08] border-[#3d2512] hover:bg-[#22150b]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div 
                            className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs shadow shrink-0 text-white"
                            style={{ backgroundColor: p.cor || '#3b82f6' }}
                          >
                            {p.simbolo || p.sigla.substring(0, 2)}
                          </div>
                          <div className="min-w-0">
                            <div className="font-serif font-bold text-xs text-amber-200 truncate flex items-center gap-1.5">
                              <span>{p.sigla}</span>
                              <span className="text-[10px] font-mono text-slate-400">Nº {p.numeroEleitoral || '--'}</span>
                            </div>
                            <div className="text-[10px] text-slate-400 truncate font-sans">
                              {p.nomeCompleto}
                            </div>
                          </div>
                        </div>

                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded uppercase" style={{ color: p.cor || '#3b82f6' }}>
                          {p.posicaoAtual}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Party Editor Form */}
              <div className="md:col-span-7 bg-[#180f08] border border-[#3d2512] p-4 rounded-xl space-y-4">
                {selectedParty ? (
                  <>
                    {/* Live Preview Card */}
                    <div 
                      className="p-3 rounded-lg border flex items-center gap-3.5 shadow-md"
                      style={{ 
                        backgroundColor: `${partyCor}15`,
                        borderColor: `${partyCor}80`
                      }}
                    >
                      <div 
                        className="w-14 h-14 rounded-xl flex items-center justify-center text-3xl shadow-lg border shrink-0 text-white overflow-hidden"
                        style={{ backgroundColor: partyCor, borderColor: partyCor }}
                      >
                        {partyLogoUrl ? (
                          <img src={partyLogoUrl} alt={partySigla} className="w-full h-full object-cover" />
                        ) : (
                          partySimbolo || partySigla.substring(0, 2)
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-black text-white font-serif">{partySigla}</h3>
                          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-black/40 border border-white/20">
                            Nº {partyNumero || '--'}
                          </span>
                          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded uppercase" style={{ color: partyCor }}>
                            {partyPosicao}
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 font-sans truncate">{partyNomeCompleto}</p>
                      </div>
                    </div>

                    {/* Inputs */}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] font-mono text-amber-300 block mb-1">Sigla:</label>
                        <input
                          type="text"
                          value={partySigla}
                          onChange={e => setPartySigla(e.target.value)}
                          className="w-full px-2.5 py-1.5 bg-[#120703] border border-amber-900/60 rounded text-xs text-slate-200 focus:outline-none focus:border-amber-500 font-mono"
                        />
                      </div>

                      <div>
                        <label className="text-[11px] font-mono text-amber-300 block mb-1">Número Eleitoral:</label>
                        <input
                          type="number"
                          value={partyNumero}
                          onChange={e => setPartyNumero(Number(e.target.value))}
                          className="w-full px-2.5 py-1.5 bg-[#120703] border border-amber-900/60 rounded text-xs text-slate-200 focus:outline-none focus:border-amber-500 font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] font-mono text-amber-300 block mb-1">Nome Completo:</label>
                      <input
                        type="text"
                        value={partyNomeCompleto}
                        onChange={e => setPartyNomeCompleto(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-[#120703] border border-amber-900/60 rounded text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    {/* Symbol / Emoji with library picker button */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-mono text-amber-300">Símbolo / Emoji do Partido:</label>
                        {onOpenSymbolLibrary && (
                          <button
                            type="button"
                            onClick={() => onOpenSymbolLibrary((sym) => setPartySimbolo(sym))}
                            className="text-[10px] font-mono text-amber-400 hover:text-amber-300 underline cursor-pointer flex items-center gap-1"
                          >
                            <Sparkles size={11} />
                            <span>Abrir Biblioteca de Símbolos</span>
                          </button>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={partySimbolo}
                          onChange={e => setPartySimbolo(e.target.value)}
                          placeholder="Ex: ⭐️, 🌹, 🌿, 🦅, ⚖️, 🕊️, 🔷, 🔴..."
                          className="w-full px-2.5 py-1.5 bg-[#120703] border border-amber-900/60 rounded text-base text-amber-100 focus:outline-none focus:border-amber-500 font-mono"
                        />
                        <div className="w-10 h-9 rounded bg-black/60 border border-amber-900/60 flex items-center justify-center text-xl shrink-0">
                          {partySimbolo || '—'}
                        </div>
                      </div>
                    </div>

                    {/* Logo URL */}
                    <div>
                      <label className="text-[11px] font-mono text-amber-300 block mb-1">Logo URL (Opcional):</label>
                      <input
                        type="text"
                        value={partyLogoUrl}
                        onChange={e => setPartyLogoUrl(e.target.value)}
                        placeholder="https://... ou caminho local /photos/logo.png"
                        className="w-full px-2.5 py-1.5 bg-[#120703] border border-amber-900/60 rounded text-xs text-slate-200 focus:outline-none focus:border-amber-500 font-mono"
                      />
                    </div>

                    {/* Color Picker with presets */}
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-mono text-amber-300 block">Cor do Partido:</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={partyCor}
                          onChange={e => setPartyCor(e.target.value)}
                          className="w-9 h-8 rounded border border-amber-900/60 bg-transparent cursor-pointer"
                        />
                        <input
                          type="text"
                          value={partyCor}
                          onChange={e => setPartyCor(e.target.value)}
                          className="w-24 px-2 py-1 bg-[#120703] border border-amber-900/60 rounded text-xs text-slate-200 font-mono text-center"
                        />
                        <div className="flex items-center gap-1 overflow-x-auto pl-1">
                          {COMMON_PARTY_COLORS.map(c => (
                            <button
                              key={c}
                              type="button"
                              onClick={() => setPartyCor(c)}
                              className="w-6 h-6 rounded-full border border-white/30 cursor-pointer hover:scale-110 transition-transform"
                              style={{ backgroundColor: c }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Espectro & Posição */}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] font-mono text-amber-300 block mb-1">Espectro Político:</label>
                        <select
                          value={partyEspectro}
                          onChange={e => setPartyEspectro(e.target.value as any)}
                          className="w-full px-2.5 py-1.5 bg-[#120703] border border-amber-900/60 rounded text-xs text-slate-200 font-mono focus:outline-none focus:border-amber-500"
                        >
                          {ESPECTROS.map(esp => (
                            <option key={esp.id} value={esp.id}>{esp.label}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="text-[11px] font-mono text-amber-300 block mb-1">Posição no Congresso:</label>
                        <select
                          value={partyPosicao}
                          onChange={e => setPartyPosicao(e.target.value as any)}
                          className="w-full px-2.5 py-1.5 bg-[#120703] border border-amber-900/60 rounded text-xs text-slate-200 font-mono focus:outline-none focus:border-amber-500"
                        >
                          <option value="base">Base Governista</option>
                          <option value="centrao">Centrão / Independente</option>
                          <option value="oposicao">Oposição</option>
                        </select>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleSaveParty}
                      className="w-full py-2 rounded-lg bg-gradient-to-r from-amber-600 via-amber-500 to-amber-600 hover:from-amber-500 hover:to-amber-400 text-slate-950 font-serif font-bold text-xs uppercase tracking-wider transition-all shadow cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Save size={14} />
                      <span>Salvar Partido ({partySigla})</span>
                    </button>
                  </>
                ) : (
                  <div className="text-center py-12 text-slate-500 font-mono text-xs">
                    Selecione um partido ao lado para editar.
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'pais' && (
            <div className="max-w-2xl mx-auto space-y-5 bg-[#180f08] border border-[#3d2512] p-6 rounded-xl">
              <div className="flex items-center gap-4 pb-4 border-b border-[#3d2512]">
                <div className="w-20 h-20 rounded-2xl bg-black/60 border-2 border-amber-500/60 flex items-center justify-center text-5xl shadow-2xl shrink-0 overflow-hidden">
                  {countryCoatOfArms ? (
                    <img src={countryCoatOfArms} alt="Brasão" className="w-full h-full object-cover" />
                  ) : (
                    countryFlag
                  )}
                </div>
                <div>
                  <h3 className="font-serif font-bold text-base text-amber-200">{countryName}</h3>
                  <p className="text-xs text-slate-400 font-mono">
                    Símbolo Ativo: <span className="text-amber-300 text-lg font-bold">{countryFlag}</span>
                  </p>
                  <p className="text-[11px] text-amber-400/80 font-mono mt-1">
                    Esta bandeira e nome são exibidos no cabeçalho do jogo, atos oficiais e despachos.
                  </p>
                </div>
              </div>

              {/* Flag Emoji / Symbol */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-mono text-amber-300">Bandeira / Símbolo Nacional:</label>
                  {onOpenSymbolLibrary && (
                    <button
                      type="button"
                      onClick={() => onOpenSymbolLibrary((sym) => setCountryFlag(sym))}
                      className="text-[10px] font-mono text-amber-400 hover:text-amber-300 underline cursor-pointer flex items-center gap-1"
                    >
                      <Sparkles size={11} />
                      <span>Escolher da Biblioteca de Símbolos</span>
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="text"
                    value={countryFlag}
                    onChange={e => setCountryFlag(e.target.value)}
                    placeholder="Ex: 🇧🇷, 🇺🇸, 🇨🇳, 🏛️, 🦅..."
                    className="w-full px-3 py-2 bg-[#120703] border border-amber-900/60 rounded text-2xl text-center text-amber-100 focus:outline-none focus:border-amber-500 font-mono"
                  />
                  <div className="w-12 h-11 rounded-lg bg-black/60 border border-amber-900/60 flex items-center justify-center text-3xl shrink-0">
                    {countryFlag}
                  </div>
                </div>
              </div>

              {/* Country Name */}
              <div className="space-y-1">
                <label className="text-xs font-mono text-amber-300">Nome Oficial do País / Estado:</label>
                <input
                  type="text"
                  value={countryName}
                  onChange={e => setCountryName(e.target.value)}
                  placeholder="Ex: República Federativa do Brasil"
                  className="w-full px-3 py-2 bg-[#120703] border border-amber-900/60 rounded text-xs text-slate-200 focus:outline-none focus:border-amber-500 font-serif"
                />
              </div>

              {/* Country Coat of Arms URL */}
              <div className="space-y-1">
                <label className="text-xs font-mono text-amber-300">URL do Brasão de Armas (Opcional):</label>
                <input
                  type="text"
                  value={countryCoatOfArms}
                  onChange={e => setCountryCoatOfArms(e.target.value)}
                  placeholder="Ex: /photos/brasao.png ou https://..."
                  className="w-full px-3 py-2 bg-[#120703] border border-amber-900/60 rounded text-xs text-slate-200 focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>

              {/* Save Country Identity */}
              <button
                type="button"
                onClick={handleSaveCountryIdentity}
                className="w-full py-2.5 rounded-lg bg-gradient-to-r from-amber-600 via-amber-500 to-amber-600 hover:from-amber-500 hover:to-amber-400 text-slate-950 font-serif font-bold text-xs uppercase tracking-wider transition-all shadow-lg cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Save size={15} />
                <span>Salvar Identidade Nacional</span>
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-[#1e1109] px-5 py-3 border-t border-[#d4af37]/40 flex items-center justify-between shadow-lg text-xs font-mono text-amber-400/80">
          <div>
            Partidos cadastrados: <strong className="text-amber-200">{partiesList.length}</strong> &bull; Bandeira: <strong className="text-amber-200">{state.countryFlag || '🇧🇷'}</strong>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded bg-[#2c1d11] hover:bg-[#3d2817] text-slate-300 border border-slate-700 transition-colors cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
