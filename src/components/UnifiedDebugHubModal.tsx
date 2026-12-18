import React, { useState, useMemo } from 'react';
import { GameState, PhotoLibraryItem, Ideology } from '../types';
import { sound } from '../utils/audio';
import { saveBaseGameParameters, getSavedBaseGameParameters, downloadBaseGameConfigJson, importBaseGameConfigFromJson } from '../utils/storage';
import { BUILTIN_PHOTO_PRESETS } from '../utils/photoLibrary';
import { IDEOLOGY_PROFILES } from '../data/politicalProfiles';
import { INDUSTRIAL_CONSUMER_PRODUCTS, calculateIndustrialProductPrice } from '../data/industrialProductsData';
import {
  X,
  Save,
  Check,
  RotateCcw,
  Sliders,
  Users,
  Building2,
  DollarSign,
  Scale,
  Zap,
  FlaskConical,
  ImageIcon,
  Sparkles,
  Award,
  Calendar,
  Globe,
  TrendingUp,
  ShieldAlert,
  HelpCircle,
  BookOpen,
  Plus,
  Search,
  Trash2,
  Edit3,
  Upload,
  Download,
  Link,
  MapPin,
  Landmark,
  Coins,
  CheckCircle2,
  Factory,
  AlertTriangle,
  Compass,
  Crosshair,
  Target,
  Palette,
  Tag
} from 'lucide-react';

interface UnifiedDebugHubModalProps {
  isOpen: boolean;
  onClose: () => void;
  state: GameState;
  onUpdateGameState: (newState: GameState) => void;
  onOpenEntityEditor?: (entityId?: string | number) => void;
  onOpenPhotoLibrary?: () => void;
  onOpenTraitEditor?: () => void;
  onOpenEventLauncher?: () => void;
  onOpenLawEditor?: () => void;
  onOpenPartyFlagEditor?: () => void;
  onOpenSymbolLibrary?: () => void;
  onToggleDebugMode?: () => void;
  onShowToast?: (msg: string) => void;
}

export const UnifiedDebugHubModal: React.FC<UnifiedDebugHubModalProps> = ({
  isOpen,
  onClose,
  state,
  onUpdateGameState,
  onOpenEntityEditor,
  onOpenPhotoLibrary,
  onOpenTraitEditor,
  onOpenEventLauncher,
  onOpenLawEditor,
  onOpenPartyFlagEditor,
  onOpenSymbolLibrary,
  onToggleDebugMode,
  onShowToast
}) => {
  const [activeTab, setActiveTab] = useState<
    'opiniao' | 'congresso' | 'economia' | 'espectro' | 'stf_pgr' | 'entidades' | 'fotos' | 'ferramentas'
  >('opiniao');
  
  const [selectedIdeologyId, setSelectedIdeologyId] = useState<Ideology>('trabalhismo');
  const [selectedDebugProductId, setSelectedDebugProductId] = useState<string>('prod_alimentos_processados');
  
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);

  // Filtros de busca na aba de Entidades/Políticos
  const [entityFilterRole, setEntityFilterRole] = useState<string>('todos');
  const [entitySearchQuery, setEntitySearchQuery] = useState<string>('');

  // Estados para edição rápida de foto em linha
  const [editingPhotoForEntityId, setEditingPhotoForEntityId] = useState<string | number | null>(null);
  const [inlinePhotoUrlInput, setInlinePhotoUrlInput] = useState<string>('');

  // Estados para inclusão inline de foto na biblioteca
  const [newPhotoName, setNewPhotoName] = useState('');
  const [newPhotoUrl, setNewPhotoUrl] = useState('');
  const [newPhotoCategory, setNewPhotoCategory] = useState<'politico' | 'jurista' | 'ministro' | 'militar'>('politico');

  if (!isOpen || !state) return null;

  // Clona o estado atual para edições diretas e seguras
  const handleStateChange = (updater: (draft: GameState) => void) => {
    const nextState = JSON.parse(JSON.stringify(state));
    updater(nextState);
    onUpdateGameState(nextState);
  };

  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const handleDownloadConfig = () => {
    sound.playClick();
    downloadBaseGameConfigJson(state);
    if (onShowToast) onShowToast('📥 Arquivo JSON com todos os dados do Jogo Base baixado com sucesso!');
  };

  const handleImportConfigFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const imported = importBaseGameConfigFromJson(text);
        onUpdateGameState(imported);
        sound.playSuccess();
        if (onShowToast) onShowToast('📤 Dados e parâmetros do Jogo Base importados e aplicados com sucesso!');
      } catch (err: any) {
        sound.playError();
        if (onShowToast) onShowToast('⚠️ Erro ao importar JSON: arquivo inválido.');
      }
    };
    reader.readAsText(file);
    if (e.target) e.target.value = '';
  };

  const handleSaveAllToBaseGame = () => {
    sound.playSuccess();
    saveBaseGameParameters(state);
    setSavedSuccess(true);
    const msg = '💾 Salvo no Jogo Base! (Gravado no localStorage e sincronizado com src/data/customBaseParameters.json para exportação no Vercel)';
    if (onShowToast) onShowToast(msg);
    setTimeout(() => setSavedSuccess(false), 4000);
  };

  const handleRestoreFactoryDefaults = () => {
    sound.playClick();
    handleStateChange(draft => {
      draft.fatorCrescimentoPibBase = 1.0;
      draft.fatorSensibilidadeSelicPib = 0.05;
      draft.fatorSensibilidadeInflacaoPib = 0.08;
      draft.fatorSensibilidadeImpostosPib = 0.04;
      draft.fatorProducaoGlobalPorNivel = 0.20;
      draft.fatorMargemLucroGlobal = 18;
      draft.fatorArrecadacaoImpostoGlobal = 4.5;
      draft.parametrosFabricasCustom = {};
      draft.formulasEconomicasCustom = {
        sensibilidadePibInfra: 1.0,
        sensibilidadePibConsumo: 1.0,
        sensibilidadeInflacaoDolar: 1.0,
        sensibilidadeInflacaoSelic: 0.05,
        multiplicadorArrecadacaoImpostos: 1.0,
        crescimentoOrganicoInercialPibBi: 1.0,
        sensibilidadeEmpregoPib: 1.0,
        fatorImpactoCargaTributaria: 0.04
      };
      if (draft.economia) {
        draft.economia.pibGrowth = 2.3;
        draft.economia.inflation = 4.2;
        draft.economia.selic = 10.5;
        draft.economia.dolar = 5.45;
        draft.economia.orcamentoLivre = 45.0;
      }
      draft.aliquotaImposto = 33.0;
    });
    if (onShowToast) onShowToast('🔄 Parâmetros e Fórmulas Restaurados para o Padrão de Fábrica do Jogo!');
  };

  const handleRestoreLastSavedCheckpoint = () => {
    sound.playClick();
    const saved = getSavedBaseGameParameters();
    if (saved) {
      handleStateChange(draft => {
        draft.fatorCrescimentoPibBase = saved.fatorCrescimentoPibBase ?? 1.0;
        draft.fatorSensibilidadeSelicPib = saved.fatorSensibilidadeSelicPib ?? 0.05;
        draft.fatorSensibilidadeInflacaoPib = saved.fatorSensibilidadeInflacaoPib ?? 0.08;
        draft.fatorSensibilidadeImpostosPib = saved.fatorSensibilidadeImpostosPib ?? 0.04;
        draft.fatorProducaoGlobalPorNivel = saved.fatorProducaoGlobalPorNivel ?? 0.20;
        draft.fatorMargemLucroGlobal = saved.fatorMargemLucroGlobal ?? 18;
        draft.fatorArrecadacaoImpostoGlobal = saved.fatorArrecadacaoImpostoGlobal ?? 4.5;
        draft.parametrosFabricasCustom = saved.parametrosFabricasCustom || {};
        draft.formulasEconomicasCustom = saved.formulasEconomicasCustom || {};
        if (saved.economia && draft.economia) {
          draft.economia.pibGrowth = saved.economia.pibGrowth ?? 2.3;
          draft.economia.inflation = saved.economia.inflation ?? 4.2;
          draft.economia.selic = saved.economia.selic ?? 10.5;
          draft.economia.dolar = saved.economia.dolar ?? 5.45;
          draft.economia.orcamentoLivre = saved.economia.orcamentoLivre ?? 45.0;
        }
        draft.aliquotaImposto = saved.aliquotaImposto ?? 33.0;
      });
      if (onShowToast) onShowToast('⏪ Parâmetros Restaurados para o Ponto de Restauração Anteriormente Salvo!');
    } else {
      if (onShowToast) onShowToast('ℹ️ Nenhum ponto de restauração anterior encontrado. Mantidos os valores atuais.');
    }
  };

  // Coleta todas as entidades registradas no jogo para gerenciamento inline
  const allEntitiesList = useMemo(() => {
    const list: Array<{
      id: string | number;
      nome: string;
      roleLabel: string;
      categoryKey: string;
      partido?: string;
      uf?: string;
      idade?: number;
      foto?: string;
      lealdade?: number;
      raw: any;
      bankName?: string;
    }> = [];

    // Presidente
    if (state.presidente) {
      list.push({
        id: state.presidente.id || 'presidente',
        nome: `${state.presidente.nome} ${state.presidente.sobrenome || ''}`.trim(),
        roleLabel: 'Presidente da República',
        categoryKey: 'presidente',
        partido: state.presidente.partido,
        idade: state.presidente.idade,
        foto: state.presidente.foto,
        raw: state.presidente
      });
    }

    // PGR
    if (state.pgr) {
      list.push({
        id: state.pgr.id || 'pgr',
        nome: state.pgr.nome,
        roleLabel: 'Procurador-Geral da República (PGR)',
        categoryKey: 'pgr',
        partido: 'MPF',
        idade: state.pgr.idade,
        foto: state.pgr.foto,
        lealdade: state.pgr.alinhamentoGoverno,
        raw: state.pgr
      });
    }

    // Deputados
    (state.deputados || []).forEach(d => {
      list.push({
        id: d.id,
        nome: d.nome,
        roleLabel: 'Deputado Federal',
        categoryKey: 'deputado',
        partido: d.partido,
        uf: d.estado || d.uf,
        idade: d.idade,
        foto: d.foto,
        lealdade: d.fidelidadeGoverno ?? d.lealdade,
        raw: d
      });
    });

    // Senadores
    (state.senadores || []).forEach(s => {
      list.push({
        id: s.id,
        nome: s.nome,
        roleLabel: 'Senador da República',
        categoryKey: 'senador',
        partido: s.partido,
        uf: s.estado || s.uf,
        idade: s.idade,
        foto: s.foto,
        lealdade: s.fidelidadeGoverno ?? s.lealdade,
        raw: s
      });
    });

    // Ministros
    (state.ministros || []).forEach(m => {
      list.push({
        id: m.id,
        nome: m.nome,
        roleLabel: `Ministro (${m.pastaNome || m.cargo})`,
        categoryKey: 'ministro',
        partido: m.partido,
        idade: m.idade,
        foto: m.foto,
        lealdade: m.fidelidadeGoverno ?? m.lealdade,
        raw: m
      });
    });

    // Governadores
    (state.governadores || []).forEach(g => {
      list.push({
        id: g.id || `gov_${g.estado}`,
        nome: g.nome,
        roleLabel: `Governador (${g.estado})`,
        categoryKey: 'governador',
        partido: g.partido,
        uf: g.estado,
        idade: g.idade,
        foto: g.foto,
        lealdade: g.relacaoPresidente ?? g.afinidadeGoverno,
        raw: g
      });
    });

    // STF
    (state.stf?.ministros || []).forEach(j => {
      list.push({
        id: j.id,
        nome: j.nome,
        roleLabel: 'Ministro do STF',
        categoryKey: 'stf',
        partido: 'STF',
        idade: j.idade,
        foto: j.foto,
        lealdade: j.alinhamentoGoverno,
        raw: j
      });
    });

    // Suplentes
    (state.bancoSuplentes || []).forEach(s => {
      list.push({
        id: s.id,
        nome: s.nome,
        roleLabel: 'Suplente / Candidato de Reserva',
        categoryKey: 'suplente',
        partido: s.partido,
        uf: s.estado || s.uf,
        idade: s.idade,
        foto: s.foto,
        bankName: 'bancoSuplentes',
        raw: s
      });
    });

    // Juristas
    (state.bancoJuristas || []).forEach(j => {
      list.push({
        id: j.id,
        nome: j.nome,
        roleLabel: 'Jurista Notável (Banco STF)',
        categoryKey: 'jurista',
        partido: 'Academia/Advocacia',
        idade: j.idade,
        foto: j.foto,
        bankName: 'bancoJuristas',
        raw: j
      });
    });

    // Banco de Deputados
    (state.bancoDeputados || []).forEach(d => {
      list.push({
        id: d.id,
        nome: d.nome || d.name,
        roleLabel: 'Banco Deputados',
        categoryKey: 'bancoDeputados',
        partido: d.partido,
        uf: d.estado || d.uf,
        idade: d.idade,
        foto: d.foto,
        bankName: 'bancoDeputados',
        raw: d
      });
    });

    // Banco de Senadores
    (state.bancoSenadores || []).forEach(s => {
      list.push({
        id: s.id,
        nome: s.nome || s.name,
        roleLabel: 'Banco Senadores',
        categoryKey: 'bancoSenadores',
        partido: s.partido,
        uf: s.estado || s.uf,
        idade: s.idade,
        foto: s.foto,
        bankName: 'bancoSenadores',
        raw: s
      });
    });

    // Banco de Governadores
    (state.bancoGovernadores || []).forEach(g => {
      list.push({
        id: g.id,
        nome: g.nome || g.name,
        roleLabel: 'Banco Governadores',
        categoryKey: 'bancoGovernadores',
        partido: g.partido,
        uf: g.estado || g.uf,
        idade: g.idade,
        foto: g.foto,
        bankName: 'bancoGovernadores',
        raw: g
      });
    });

    // Banco de Prefeitos
    (state.bancoPrefeitos || []).forEach(p => {
      list.push({
        id: p.id,
        nome: p.nome || p.name,
        roleLabel: 'Banco Prefeitos',
        categoryKey: 'bancoPrefeitos',
        partido: p.partido,
        uf: p.estado || p.uf,
        idade: p.idade,
        foto: p.foto,
        bankName: 'bancoPrefeitos',
        raw: p
      });
    });

    // Banco de Ministráveis
    (state.bancoMinistraveis || []).forEach(m => {
      list.push({
        id: m.id,
        nome: m.nome || m.name,
        roleLabel: 'Banco Ministráveis',
        categoryKey: 'bancoMinistraveis',
        partido: m.partido || m.partidoSigla,
        idade: m.idade,
        foto: m.foto,
        bankName: 'bancoMinistraveis',
        raw: m
      });
    });

    // Entidades Customizadas do Jogo (Garantia de visualização e edição)
    (state.customEntities || []).forEach(c => {
      if (!list.some(item => String(item.id) === String(c.id))) {
        const role = c.cargo || c.roleLabel || 'Entidade Personalizada';
        const isSup = (role.toLowerCase().includes('suplente'));
        list.push({
          id: c.id,
          nome: c.nome,
          roleLabel: role,
          categoryKey: isSup ? 'suplente' : (c.category || 'custom'),
          partido: c.partido || c.partidoId,
          uf: c.estado || c.uf,
          idade: c.idade,
          foto: c.foto,
          lealdade: c.lealdade,
          raw: c
        });
      }
    });

    return list;
  }, [state]);

  // Entidades filtradas
  const filteredEntities = useMemo(() => {
    return allEntitiesList.filter(item => {
      if (entityFilterRole !== 'todos' && item.categoryKey !== entityFilterRole) return false;
      if (entitySearchQuery.trim()) {
        const q = entitySearchQuery.toLowerCase();
        const matchName = item.nome.toLowerCase().includes(q);
        const matchParty = (item.partido || '').toLowerCase().includes(q);
        const matchUf = (item.uf || '').toLowerCase().includes(q);
        const matchRole = item.roleLabel.toLowerCase().includes(q);
        return matchName || matchParty || matchUf || matchRole;
      }
      return true;
    });
  }, [allEntitiesList, entityFilterRole, entitySearchQuery]);

  // Lista unificada de fotos da biblioteca
  const combinedPhotoLibrary = useMemo(() => {
    const customPhotos = state.photoLibrary || [];
    const builtinPhotos = BUILTIN_PHOTO_PRESETS || [];
    const map = new Map<string, PhotoLibraryItem>();

    builtinPhotos.forEach(p => map.set(p.url, p));
    customPhotos.forEach(p => map.set(p.url, p));

    return Array.from(map.values());
  }, [state.photoLibrary]);

  const handleUpdateEntityPhoto = (entityId: string | number, newPhotoUrl: string) => {
    sound.playClick();
    handleStateChange(draft => {
      const updateObj = (obj: any) => {
        if (!obj) return false;
        if (String(obj.id) === String(entityId) || (obj.characterId && String(obj.characterId) === String(entityId))) {
          obj.foto = newPhotoUrl;
          if (obj.avatarUrl) obj.avatarUrl = newPhotoUrl;
          return true;
        }
        return false;
      };

      if (updateObj(draft.presidente)) return;
      if (updateObj(draft.pgr)) return;

      const arrays = [
        draft.deputados,
        draft.senadores,
        draft.ministros,
        draft.governadores,
        draft.stf?.ministros,
        draft.bancoSuplentes,
        draft.bancoJuristas,
        draft.bancoDeputados,
        draft.bancoSenadores,
        draft.bancoGovernadores,
        draft.bancoPrefeitos,
        draft.bancoMinistraveis,
        draft.customEntities
      ];

      for (const arr of arrays) {
        if (Array.isArray(arr)) {
          for (const item of arr) {
            if (updateObj(item)) return;
          }
        }
      }
    });

    // Sincroniza foto diretamente no servidor com o arquivo físico
    if (typeof fetch !== 'undefined') {
      fetch('/api/save-entity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: entityId, foto: newPhotoUrl })
      }).catch(() => {});
    }

    setEditingPhotoForEntityId(null);
    setInlinePhotoUrlInput('');
    if (onShowToast) onShowToast('📸 Foto do personagem atualizada com sucesso!');
  };

  const handleAddPhotoToLibrary = () => {
    if (!newPhotoUrl.trim() || !newPhotoName.trim()) {
      if (onShowToast) onShowToast('⚠️ Informe o nome e o link/URL da imagem.');
      return;
    }

    sound.playClick();
    const photoId = `custom_photo_${Date.now()}`;
    const newPhotoItem: PhotoLibraryItem = {
      id: photoId,
      name: newPhotoName.trim(),
      url: newPhotoUrl.trim(),
      category: newPhotoCategory,
      gender: 'masculino',
      tags: ['custom', newPhotoCategory]
    };

    handleStateChange(draft => {
      if (!draft.photoLibrary) draft.photoLibrary = [];
      draft.photoLibrary.unshift(newPhotoItem);
    });

    // Salva fisicamente nos arquivos do repositório
    if (typeof fetch !== 'undefined') {
      fetch('/api/upload-photo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newPhotoItem.name,
          dataUrl: newPhotoItem.url,
          category: newPhotoItem.category,
          gender: newPhotoItem.gender,
          tags: newPhotoItem.tags
        })
      }).catch(() => {});
    }

    setNewPhotoName('');
    setNewPhotoUrl('');
    if (onShowToast) onShowToast('✨ Nova foto adicionada à Biblioteca e salva nos arquivos do jogo!');
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-5 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-6xl h-[94vh] max-h-[880px] bg-[#090d16] border-2 border-amber-500/70 rounded-2xl shadow-[0_0_50px_rgba(245,158,11,0.25)] flex flex-col overflow-hidden text-slate-100 font-sans">
        
        {/* HEADER SUPERIOR */}
        <div className="px-6 py-3.5 bg-gradient-to-r from-amber-950/90 via-slate-900 to-amber-950/90 border-b border-amber-500/40 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/60 flex items-center justify-center text-amber-300 shadow-inner shrink-0">
              <Sliders size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black tracking-wide text-amber-200 uppercase font-cinzel">
                  Painel Unificado de Depuração & Parâmetros Base
                </h2>
                <span className="text-[10px] font-black px-2 py-0.5 rounded bg-amber-400 text-slate-950 uppercase font-mono tracking-wider">
                  HUB COMPLETO
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">
                Controle total e simultâneo de personagens, fotos, caixas federativos, tesouro, forças políticas e leis.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => {
                sound.playClick();
                downloadBaseGameConfigJson(state);
                if (onShowToast) onShowToast('📥 Arquivo customBaseParameters.json baixado para o seu computador! Você pode incluí-lo em src/data/ no seu repositório GitHub.');
              }}
              className="px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 hover:border-amber-400 cursor-pointer font-mono uppercase tracking-wider"
              title="Baixar o arquivo customBaseParameters.json atualizado para o seu GitHub"
            >
              <Download size={15} className="text-amber-400" />
              <span className="hidden sm:inline">BAIXAR ARQUIVO JSON</span>
            </button>

            <button
              onClick={handleSaveAllToBaseGame}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-lg cursor-pointer font-mono uppercase tracking-wider ${
                savedSuccess
                  ? 'bg-emerald-600 text-white shadow-emerald-500/30'
                  : 'bg-gradient-to-r from-amber-500 via-amber-600 to-amber-500 hover:brightness-110 text-slate-950 font-black shadow-amber-500/30 active:scale-95'
              }`}
              title="Salva permanentemente no jogo base"
            >
              {savedSuccess ? <Check size={16} /> : <Save size={16} />}
              <span className="hidden sm:inline">{savedSuccess ? 'SALVO NO JOGO BASE!' : '💾 SALVAR NO JOGO BASE'}</span>
              <span className="sm:hidden">{savedSuccess ? 'SALVO!' : '💾 SALVAR BASE'}</span>
            </button>

            <button
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* BARRA DE NAVEGAÇÃO DE ABAS */}
        <div className="flex items-center gap-1.5 px-6 pt-2.5 bg-slate-950 border-b border-slate-800 overflow-x-auto scrollbar-none shrink-0">
          {[
            { id: 'opiniao', label: '📊 Opinião & Métricas', icon: Users },
            { id: 'congresso', label: '🏛️ Governança & Congresso', icon: Building2 },
            { id: 'economia', label: '💰 Economia & Tesouro', icon: DollarSign },
            { id: 'espectro', label: '🧭 Espectro Político & Ideologias', icon: Compass },
            { id: 'stf_pgr', label: '⚖️ STF, PGR & Operações', icon: Scale },
            { id: 'entidades', label: `👥 Personagens & Candidatos (${allEntitiesList.length})`, icon: Users },
            { id: 'fotos', label: `🖼️ Biblioteca de Fotos (${combinedPhotoLibrary.length})`, icon: ImageIcon },
            { id: 'ferramentas', label: '⚡ Leis, Eventos & Tempo', icon: Zap }
          ].map(tab => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  sound.playClick();
                  setActiveTab(tab.id as any);
                }}
                className={`pb-2.5 px-3.5 text-xs font-bold border-b-2 transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'border-amber-400 text-amber-300 font-semibold'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* CORPO DE CONTEÚDO PRINCIPAL */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6 scrollbar-thin">

          {/* TAB 1: OPINIÃO PÚBLICA & POPULARIDADE */}
          {activeTab === 'opiniao' && (
            <div className="space-y-6">
              {/* Geral e Rejeição */}
              <div className="bg-slate-900/80 p-5 rounded-xl border border-slate-800 space-y-4">
                <h3 className="text-sm font-bold text-amber-300 uppercase tracking-wider font-mono flex items-center gap-2">
                  <Globe size={16} /> Indicadores Gerais Nacionais de Opinião
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <div className="flex justify-between text-xs mb-1 font-mono">
                      <span className="text-slate-300 font-bold">Popularidade Geral do Presidente</span>
                      <strong className="text-emerald-400">{state.popularidade?.geral || 50}%</strong>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={state.popularidade?.geral || 50}
                      onChange={e => {
                        const val = Number(e.target.value);
                        handleStateChange(draft => {
                          if (!draft.popularidade) draft.popularidade = {} as any;
                          draft.popularidade.geral = val;
                        });
                      }}
                      className="w-full accent-emerald-500 cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1 font-mono">
                      <span className="text-slate-300 font-bold">Índice de Rejeição Geral</span>
                      <strong className="text-rose-400">{state.popularidade?.rejeicao || 35}%</strong>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={state.popularidade?.rejeicao || 35}
                      onChange={e => {
                        const val = Number(e.target.value);
                        handleStateChange(draft => {
                          if (!draft.popularidade) draft.popularidade = {} as any;
                          draft.popularidade.rejeicao = val;
                        });
                      }}
                      className="w-full accent-rose-500 cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {/* Classes Sociais */}
              <div className="bg-slate-900/80 p-5 rounded-xl border border-slate-800 space-y-4">
                <h3 className="text-sm font-bold text-amber-300 uppercase tracking-wider font-mono">
                  Aprovação por Classes Sociais
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { key: 'classe_ab', name: 'Classe A / B (Alta Renda)' },
                    { key: 'classe_c', name: 'Classe C (Média Renda)' },
                    { key: 'classe_de', name: 'Classe D / E (Base Popular)' }
                  ].map(cls => (
                    <div key={cls.key} className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                      <div className="flex justify-between text-xs mb-1 font-mono">
                        <span className="text-slate-300">{cls.name}</span>
                        <strong className="text-amber-300">
                          {(state.popularidade?.classes as any)?.[cls.key] || 50}%
                        </strong>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={(state.popularidade?.classes as any)?.[cls.key] || 50}
                        onChange={e => {
                          const val = Number(e.target.value);
                          handleStateChange(draft => {
                            if (!draft.popularidade) draft.popularidade = {} as any;
                            if (!draft.popularidade.classes) draft.popularidade.classes = {} as any;
                            (draft.popularidade.classes as any)[cls.key] = val;
                          });
                        }}
                        className="w-full accent-amber-500 cursor-pointer"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Regiões do Brasil */}
              <div className="bg-slate-900/80 p-5 rounded-xl border border-slate-800 space-y-4">
                <h3 className="text-sm font-bold text-amber-300 uppercase tracking-wider font-mono">
                  Aprovação Macro-Regional
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {[
                    { key: 'norte', name: 'Norte' },
                    { key: 'nordeste', name: 'Nordeste' },
                    { key: 'centro_oeste', name: 'Centro-Oeste' },
                    { key: 'sudeste', name: 'Sudeste' },
                    { key: 'sul', name: 'Sul' }
                  ].map(reg => (
                    <div key={reg.key} className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                      <div className="flex justify-between text-xs mb-1 font-mono">
                        <span className="text-slate-300">{reg.name}</span>
                        <strong className="text-sky-300">
                          {(state.popularidade?.regioes as any)?.[reg.key] || 50}%
                        </strong>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={(state.popularidade?.regioes as any)?.[reg.key] || 50}
                        onChange={e => {
                          const val = Number(e.target.value);
                          handleStateChange(draft => {
                            if (!draft.popularidade) draft.popularidade = {} as any;
                            if (!draft.popularidade.regioes) draft.popularidade.regioes = {} as any;
                            (draft.popularidade.regioes as any)[reg.key] = val;
                          });
                        }}
                        className="w-full accent-sky-500 cursor-pointer"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Grupos Sociais e Setoriais */}
              <div className="bg-slate-900/80 p-5 rounded-xl border border-slate-800 space-y-4">
                <h3 className="text-sm font-bold text-amber-300 uppercase tracking-wider font-mono">
                  Satisfação de Grupos de Interesse & Eleitorados
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {[
                    { key: 'mercado', name: 'Mercado Financeiro' },
                    { key: 'agro', name: 'Agronegócio' },
                    { key: 'sindicatos', name: 'Sindicatos & Centrais' },
                    { key: 'evangelicos', name: 'Evangélicos' },
                    { key: 'militares_seguranca', name: 'Militares & Segurança' },
                    { key: 'servidores', name: 'Servidores Públicos' },
                    { key: 'operarios', name: 'Operários' },
                    { key: 'advogados', name: 'Advogados & Juristas' },
                    { key: 'empresarios', name: 'Empresários' },
                    { key: 'professores', name: 'Professores & Academia' }
                  ].map(grp => (
                    <div key={grp.key} className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                      <div className="flex justify-between text-xs mb-1 font-mono">
                        <span className="text-slate-300">{grp.name}</span>
                        <strong className="text-emerald-300">
                          {(state.popularidade?.grupos as any)?.[grp.key] || 50}%
                        </strong>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={(state.popularidade?.grupos as any)?.[grp.key] || 50}
                        onChange={e => {
                          const val = Number(e.target.value);
                          handleStateChange(draft => {
                            if (!draft.popularidade) draft.popularidade = {} as any;
                            if (!draft.popularidade.grupos) draft.popularidade.grupos = {} as any;
                            (draft.popularidade.grupos as any)[grp.key] = val;
                          });
                        }}
                        className="w-full accent-emerald-500 cursor-pointer"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: CONGRESSO NACIONAL & GOVERNABILIDADE */}
          {activeTab === 'congresso' && (
            <div className="space-y-6">
              <div className="bg-slate-900/80 p-5 rounded-xl border border-slate-800 space-y-4">
                <h3 className="text-sm font-bold text-amber-300 uppercase tracking-wider font-mono">
                  Governabilidade & Relação com o Congresso
                </h3>
                <div>
                  <div className="flex justify-between text-xs mb-1 font-mono">
                    <span className="text-slate-300 font-bold">Índice de Governabilidade Nacional</span>
                    <strong className="text-amber-400">{state.congresso?.governabilidade || 50}%</strong>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={state.congresso?.governabilidade || 50}
                    onChange={e => {
                      const val = Number(e.target.value);
                      handleStateChange(draft => {
                        if (!draft.congresso) draft.congresso = {} as any;
                        draft.congresso.governabilidade = val;
                      });
                    }}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                </div>
              </div>

              {/* Fidelidade e Cadeiras Partidárias */}
              <div className="bg-slate-900/80 p-5 rounded-xl border border-slate-800 space-y-4">
                <h3 className="text-sm font-bold text-amber-300 uppercase tracking-wider font-mono flex items-center justify-between">
                  <span>Lealdade das Bancadas Partidárias no Congresso</span>
                  <span className="text-xs text-slate-400 font-normal">0% = Oposição Ferrenha | 100% = Base Fiel</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {(state.partidos || []).map(p => (
                    <div key={p.id || p.sigla} className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-amber-200 text-xs">{p.sigla}</span>
                        <span className="text-[10px] text-slate-400 font-mono">{p.cadeirasCamara || 0} Deputados</span>
                      </div>
                      <div>
                        <div className="flex justify-between text-[11px] font-mono">
                          <span className="text-slate-400">Fidelidade:</span>
                          <strong className="text-emerald-400">{p.lealdade || 50}%</strong>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={p.lealdade || 50}
                          onChange={e => {
                            const val = Number(e.target.value);
                            handleStateChange(draft => {
                              const found = draft.partidos?.find(pt => pt.sigla === p.sigla || pt.id === p.id);
                              if (found) found.lealdade = val;
                            });
                          }}
                          className="w-full accent-emerald-500 cursor-pointer"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: ECONOMIA, TESOURO & CAIXAS REGIONAIS */}
          {activeTab === 'economia' && (
            <div className="space-y-6">
              
              {/* BARRA DE PONTOS DE RESTAURAÇÃO & AÇÕES RÁPIDAS */}
              <div className="bg-gradient-to-r from-amber-950/80 via-slate-900 to-amber-950/80 p-4 rounded-xl border border-amber-500/40 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-lg">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/40 shrink-0">
                    <RotateCcw size={18} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-amber-200 uppercase font-mono tracking-wider">
                      Pontos de Restauração & Padrões do Jogo Base
                    </h4>
                    <p className="text-[11px] text-slate-400">
                      Você pode testar qualquer alteração livremente. Se cometer algum erro, restaure para o último salvo ou volte ao padrão original.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
                  <button
                    onClick={handleRestoreLastSavedCheckpoint}
                    className="flex-1 sm:flex-none px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-amber-300 font-mono font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    title="Restaura os valores para o ponto salvo anteriormente"
                  >
                    <RotateCcw size={14} />
                    <span>⏪ Restaurar Último Salvo</span>
                  </button>

                  <button
                    onClick={handleRestoreFactoryDefaults}
                    className="flex-1 sm:flex-none px-3 py-1.5 rounded-lg bg-rose-950/80 hover:bg-rose-900 border border-rose-700/60 text-rose-200 font-mono font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    title="Reseta todas as fórmulas e parâmetros para o padrão de fábrica do jogo"
                  >
                    <RotateCcw size={14} />
                    <span>🔄 Restaurar Padrão de Fábrica</span>
                  </button>

                  <button
                    onClick={handleSaveAllToBaseGame}
                    className="flex-1 sm:flex-none px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow transition-transform active:scale-95 uppercase tracking-wider"
                    title="Grava todas as edições no jogo base permanentemente"
                  >
                    <Save size={14} />
                    <span>💾 Salvar no Jogo Base</span>
                  </button>
                </div>
              </div>

              {/* CARD DE TUTORIAL DIDÁTICO INTERATIVO DE CONFIGURAÇÃO ECONÔMICA */}
              <div className="bg-slate-900/90 rounded-xl border border-sky-500/40 overflow-hidden shadow-md">
                <button
                  onClick={() => setIsTutorialOpen(!isTutorialOpen)}
                  className="w-full p-4 bg-gradient-to-r from-sky-950/60 via-slate-900 to-sky-950/60 hover:bg-slate-800/80 flex items-center justify-between text-left transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-sky-500/20 border border-sky-400/50 flex items-center justify-center text-sky-300 font-bold shrink-0">
                      <BookOpen size={18} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-sky-200 font-mono uppercase tracking-wider">
                          📘 Tutorial Didático: Como Ajustar Fórmulas e Cálculos sem Desbalancear a Economia
                        </h3>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-sky-500/30 text-sky-200 border border-sky-400/40 font-mono font-bold uppercase">
                          GUIA PRÁTICO
                        </span>
                      </div>
                      <p className="text-xs text-slate-400">
                        {isTutorialOpen ? 'Clique para recolher o tutorial' : 'Clique aqui para abrir o tutorial explicativo detalhado sobre cada multiplicador.'}
                      </p>
                    </div>
                  </div>

                  <span className="text-xs font-mono font-bold text-sky-400 bg-slate-950 px-2.5 py-1 rounded border border-slate-800">
                    {isTutorialOpen ? '▲ Ocultar Tutorial' : '▼ Expandir Tutorial'}
                  </span>
                </button>

                {isTutorialOpen && (
                  <div className="p-5 border-t border-sky-500/20 bg-slate-950/80 space-y-4 text-xs font-sans text-slate-300 leading-relaxed">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-slate-900 p-3.5 rounded-lg border border-slate-800 space-y-1.5">
                        <h4 className="font-bold text-amber-300 font-mono flex items-center gap-1.5 text-xs">
                          <TrendingUp size={14} /> 1. Multiplicador Base de Crescimento do PIB (Padrão = 1.00x)
                        </h4>
                        <p className="text-[11px] text-slate-400">
                          Este fator multiplica diretamente a taxa mensal de expansão do PIB.
                        </p>
                        <ul className="list-disc list-inside text-[11px] text-slate-300 space-y-0.5 pt-1">
                          <li><strong>1.00x (Recomendado):</strong> Cálculo normal com flutuações realistas.</li>
                          <li><strong>2.00x (Acelerado):</strong> O PIB cresce o dobro mais rápido (cria expansão forte).</li>
                          <li><strong>0.50x (Conservador):</strong> O PIB avança em ritmo lento e contido.</li>
                        </ul>
                      </div>

                      <div className="bg-slate-900 p-3.5 rounded-lg border border-slate-800 space-y-1.5">
                        <h4 className="font-bold text-rose-300 font-mono flex items-center gap-1.5 text-xs">
                          <Coins size={14} /> 2. Sensibilidade dos Juros (Selic) & Inflação no PIB
                        </h4>
                        <p className="text-[11px] text-slate-400">
                          Determina quanto a alta da taxa Selic e da inflação (IPCA) desaceleram a economia.
                        </p>
                        <ul className="list-disc list-inside text-[11px] text-slate-300 space-y-0.5 pt-1">
                          <li><strong>Sensibilidade Selic (Padrão 0.05):</strong> Valores maiores que 0.15 tornam qualquer alta de juros muito punitiva para o PIB.</li>
                          <li><strong>Sensibilidade Inflação (Padrão 0.08):</strong> Controla o impacto da carestia no poder de compra das Classes D e E.</li>
                        </ul>
                      </div>

                      <div className="bg-slate-900 p-3.5 rounded-lg border border-slate-800 space-y-1.5">
                        <h4 className="font-bold text-emerald-300 font-mono flex items-center gap-1.5 text-xs">
                          <Factory size={14} /> 3. Rendimento e Faturamento por Nível de Fábrica
                        </h4>
                        <p className="text-[11px] text-slate-400">
                          Regula quanto cada instalação industrial gera por nível no país.
                        </p>
                        <ul className="list-disc list-inside text-[11px] text-slate-300 space-y-0.5 pt-1">
                          <li><strong>Produção por Nível (Padrão R$ 0.20 Bi/ano):</strong> Uma fábrica nível 3 gerará 3 × R$ 0.20 Bi = R$ 0.60 Bi/ano em produtos.</li>
                          <li><strong>Margem de Lucro (Padrão 18%):</strong> Margem operacional líquida repassada ao caixa do segmento.</li>
                          <li><strong>Impostos por Nível (Padrão 4.5%):</strong> Retorno direto em arrecadação fiscal para o Tesouro.</li>
                        </ul>
                      </div>

                      <div className="bg-slate-900 p-3.5 rounded-lg border border-slate-800 space-y-1.5">
                        <h4 className="font-bold text-amber-400 font-mono flex items-center gap-1.5 text-xs">
                          <ShieldAlert size={14} /> 4. Pontos de Restauração & Dica de Segurança
                        </h4>
                        <p className="text-[11px] text-slate-400">
                          Se você aplicar valores muito extremos (por exemplo, PIB Base 100x ou Produção R$ 50 Bi por nível), a economia do jogo poderá hiperinflacionar ou gerar superávits irrealistas.
                        </p>
                        <p className="text-[11px] text-amber-300 font-bold pt-1">
                          💡 Sempre que precisar testar com segurança, utilize o botão <strong>"⏪ Restaurar Último Salvo"</strong> para desfazer alterações da sessão ou <strong>"🔄 Restaurar Padrão de Fábrica"</strong> para voltar às fórmulas originais!
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* FÓRMULAS & MULTIPLICADORES MACROECONÔMICOS DO PIB */}
              <div className="bg-slate-900/80 p-5 rounded-xl border border-slate-800 space-y-4">
                <h3 className="text-sm font-bold text-amber-300 uppercase tracking-wider font-mono flex items-center gap-2">
                  <TrendingUp size={16} /> Multiplicadores de Fórmula de Crescimento do PIB & Sensibilidades
                </h3>
                <p className="text-xs text-slate-400">
                  Ajuste os parâmetros matemáticos que regem o cálculo do PIB, a força dos juros Selic e o impacto da carga tributária na economia.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <label className="text-xs text-slate-300 font-bold font-mono block mb-1">Multiplicador Base do PIB</label>
                    <input
                      type="number"
                      step="0.1"
                      min="0.1"
                      max="10.0"
                      value={state.fatorCrescimentoPibBase ?? 1.0}
                      onChange={e => {
                        const val = Number(e.target.value);
                        handleStateChange(draft => {
                          draft.fatorCrescimentoPibBase = val;
                        });
                      }}
                      className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-sm font-mono text-sky-300 font-bold"
                    />
                    <span className="text-[10px] text-slate-500 block mt-1">Padrão: 1.00x &bull; Multiplica o ritmo do PIB</span>
                  </div>

                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <label className="text-xs text-slate-300 font-bold font-mono block mb-1">Sensibilidade aos Juros (Selic)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0.00"
                      max="0.50"
                      value={state.fatorSensibilidadeSelicPib ?? 0.05}
                      onChange={e => {
                        const val = Number(e.target.value);
                        handleStateChange(draft => {
                          draft.fatorSensibilidadeSelicPib = val;
                        });
                      }}
                      className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-sm font-mono text-amber-300 font-bold"
                    />
                    <span className="text-[10px] text-slate-500 block mt-1">Padrão: 0.05 &bull; Quanto Selic freia o PIB</span>
                  </div>

                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <label className="text-xs text-slate-300 font-bold font-mono block mb-1">Sensibilidade da Inflação (IPCA)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0.00"
                      max="0.50"
                      value={state.fatorSensibilidadeInflacaoPib ?? 0.08}
                      onChange={e => {
                        const val = Number(e.target.value);
                        handleStateChange(draft => {
                          draft.fatorSensibilidadeInflacaoPib = val;
                        });
                      }}
                      className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-sm font-mono text-rose-300 font-bold"
                    />
                    <span className="text-[10px] text-slate-500 block mt-1">Padrão: 0.08 &bull; Impacto da inflação no PIB/Cesta</span>
                  </div>

                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <label className="text-xs text-slate-300 font-bold font-mono block mb-1">Sensibilidade dos Impostos</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0.00"
                      max="0.50"
                      value={state.fatorSensibilidadeImpostosPib ?? 0.04}
                      onChange={e => {
                        const val = Number(e.target.value);
                        handleStateChange(draft => {
                          draft.fatorSensibilidadeImpostosPib = val;
                        });
                      }}
                      className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-sm font-mono text-emerald-300 font-bold"
                    />
                    <span className="text-[10px] text-slate-500 block mt-1">Padrão: 0.04 &bull; Freada por impostos no PIB</span>
                  </div>
                </div>
              </div>

              <div className="bg-slate-900/80 p-5 rounded-xl border border-slate-800 space-y-4">
                <h3 className="text-sm font-bold text-amber-300 uppercase tracking-wider font-mono">
                  Métricas Macroeconômicas Gerais
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <label className="text-xs text-slate-400 font-mono block mb-1">Orçamento Livre / Tesouro (R$ Bi)</label>
                    <input
                      type="number"
                      step="0.5"
                      value={state.economia?.orcamentoLivre ?? 45.0}
                      onChange={e => {
                        const val = Number(e.target.value);
                        handleStateChange(draft => {
                          if (!draft.economia) draft.economia = {} as any;
                          draft.economia.orcamentoLivre = val;
                        });
                      }}
                      className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-sm font-mono text-emerald-300 font-bold"
                    />
                  </div>

                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <label className="text-xs text-slate-400 font-mono block mb-1">Crescimento Anual do PIB (%)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={state.economia?.pibGrowth ?? 2.3}
                      onChange={e => {
                        const val = Number(e.target.value);
                        handleStateChange(draft => {
                          if (!draft.economia) draft.economia = {} as any;
                          draft.economia.pibGrowth = val;
                        });
                      }}
                      className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-sm font-mono text-sky-300 font-bold"
                    />
                  </div>

                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <label className="text-xs text-slate-400 font-mono block mb-1">Taxa Selic (%)</label>
                    <input
                      type="number"
                      step="0.25"
                      value={state.economia?.selic ?? 10.5}
                      onChange={e => {
                        const val = Number(e.target.value);
                        handleStateChange(draft => {
                          if (!draft.economia) draft.economia = {} as any;
                          draft.economia.selic = val;
                        });
                      }}
                      className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-sm font-mono text-amber-300 font-bold"
                    />
                  </div>

                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <label className="text-xs text-slate-400 font-mono block mb-1">Inflação IPCA Anual (%)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={state.economia?.inflation ?? 4.2}
                      onChange={e => {
                        const val = Number(e.target.value);
                        handleStateChange(draft => {
                          if (!draft.economia) draft.economia = {} as any;
                          draft.economia.inflation = val;
                        });
                      }}
                      className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-sm font-mono text-rose-300 font-bold"
                    />
                  </div>

                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <label className="text-xs text-slate-400 font-mono block mb-1">Câmbio Dólar (R$ / US$)</label>
                    <input
                      type="number"
                      step="0.05"
                      value={state.economia?.dolar ?? 5.45}
                      onChange={e => {
                        const val = Number(e.target.value);
                        handleStateChange(draft => {
                          if (!draft.economia) draft.economia = {} as any;
                          draft.economia.dolar = val;
                        });
                      }}
                      className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-sm font-mono text-indigo-300 font-bold"
                    />
                  </div>

                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <label className="text-xs text-slate-400 font-mono block mb-1">Alíquota Média de Impostos (%)</label>
                    <input
                      type="number"
                      step="0.5"
                      value={state.aliquotaImposto ?? 33.0}
                      onChange={e => {
                        const val = Number(e.target.value);
                        handleStateChange(draft => {
                          draft.aliquotaImposto = val;
                        });
                      }}
                      className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-sm font-mono text-emerald-300 font-bold"
                    />
                  </div>

                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <label className="text-xs text-slate-400 font-mono block mb-1">Reservas Internacionais (US$ Bi)</label>
                    <input
                      type="number"
                      step="5"
                      value={state.economia?.reservasInternacionaisBi ?? 355.0}
                      onChange={e => {
                        const val = Number(e.target.value);
                        handleStateChange(draft => {
                          if (!draft.economia) draft.economia = {} as any;
                          draft.economia.reservasInternacionaisBi = val;
                        });
                      }}
                      className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-sm font-mono text-cyan-300 font-bold"
                    />
                  </div>

                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <label className="text-xs text-slate-400 font-mono block mb-1">Dívida Pública Bruta (% PIB)</label>
                    <input
                      type="number"
                      step="0.5"
                      value={state.dividaPublicaPctPib ?? 78.5}
                      onChange={e => {
                        const val = Number(e.target.value);
                        handleStateChange(draft => {
                          draft.dividaPublicaPctPib = val;
                        });
                      }}
                      className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-sm font-mono text-rose-400 font-bold"
                    />
                  </div>

                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <label className="text-xs text-slate-400 font-mono block mb-1">Risco-País (EMBI+ Pontos)</label>
                    <input
                      type="number"
                      step="5"
                      value={state.riscoPaisEmbi ?? 210}
                      onChange={e => {
                        const val = Number(e.target.value);
                        handleStateChange(draft => {
                          draft.riscoPaisEmbi = val;
                        });
                      }}
                      className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-sm font-mono text-amber-400 font-bold"
                    />
                  </div>

                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <label className="text-xs text-slate-400 font-mono block mb-1">Taxa de Desemprego PNAD (%)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={state.economia?.unemployment ?? 6.8}
                      onChange={e => {
                        const val = Number(e.target.value);
                        handleStateChange(draft => {
                          if (!draft.economia) draft.economia = {} as any;
                          draft.economia.unemployment = val;
                        });
                      }}
                      className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-sm font-mono text-purple-300 font-bold"
                    />
                  </div>

                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <label className="text-xs text-slate-400 font-mono block mb-1">Salário Mínimo Real (R$)</label>
                    <input
                      type="number"
                      step="10"
                      value={state.salarioMinimoProposto ?? 1518}
                      onChange={e => {
                        const val = Number(e.target.value);
                        handleStateChange(draft => {
                          draft.salarioMinimoProposto = val;
                        });
                      }}
                      className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-sm font-mono text-emerald-400 font-bold"
                    />
                  </div>
                </div>
              </div>

              {/* PARÂMETROS GLOBAIS & INDIVIDUAIS POR NÍVEL DE FÁBRICA / INDÚSTRIA */}
              <div className="bg-slate-900/80 p-5 rounded-xl border border-slate-800 space-y-4">
                <h3 className="text-sm font-bold text-amber-300 uppercase tracking-wider font-mono flex items-center gap-2">
                  <Factory size={16} /> Parâmetros de Geração e Rendimento por Nível de Fábrica
                </h3>
                <p className="text-xs text-slate-400">
                  Ajuste o rendimento gerado por nível de instalação industrial no país (impacta faturamento, lucro e arrecadação fiscal em tempo de execução).
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <label className="text-xs text-slate-300 font-bold font-mono block mb-1">Produção Base por Nível (R$ Bi/ano)</label>
                    <input
                      type="number"
                      step="0.05"
                      value={state.fatorProducaoGlobalPorNivel ?? 0.20}
                      onChange={e => {
                        const val = Number(e.target.value);
                        handleStateChange(draft => {
                          draft.fatorProducaoGlobalPorNivel = val;
                        });
                      }}
                      className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-sm font-mono text-emerald-300 font-bold"
                    />
                    <span className="text-[10px] text-slate-500 block mt-1">Nível 1 = R$ {(state.fatorProducaoGlobalPorNivel ?? 0.20).toFixed(2)} Bi &bull; Nível 5 = R$ {((state.fatorProducaoGlobalPorNivel ?? 0.20) * 5).toFixed(2)} Bi</span>
                  </div>

                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <label className="text-xs text-slate-300 font-bold font-mono block mb-1">Margem de Lucro Estimada (%)</label>
                    <input
                      type="number"
                      step="1"
                      value={state.fatorMargemLucroGlobal ?? 18}
                      onChange={e => {
                        const val = Number(e.target.value);
                        handleStateChange(draft => {
                          draft.fatorMargemLucroGlobal = val;
                        });
                      }}
                      className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-sm font-mono text-amber-300 font-bold"
                    />
                    <span className="text-[10px] text-slate-500 block mt-1">Margem operacional líquida sobre a receita da fábrica</span>
                  </div>

                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <label className="text-xs text-slate-300 font-bold font-mono block mb-1">Geração de Imposto por Nível (%)</label>
                    <input
                      type="number"
                      step="0.5"
                      value={state.fatorArrecadacaoImpostoGlobal ?? 4.5}
                      onChange={e => {
                        const val = Number(e.target.value);
                        handleStateChange(draft => {
                          draft.fatorArrecadacaoImpostoGlobal = val;
                        });
                      }}
                      className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-sm font-mono text-sky-300 font-bold"
                    />
                    <span className="text-[10px] text-slate-500 block mt-1">Impostos estaduais/federais recolhidos por nível</span>
                  </div>
                </div>

                {/* Tabela de Ajuste Específico por Segmento Econômico */}
                <div className="pt-2">
                  <h4 className="text-xs font-bold text-slate-200 uppercase font-mono mb-2">
                    Ajuste Individual por Segmento Industrial ({state.economiaSegmentos?.length || 0})
                  </h4>
                  <div className="overflow-x-auto bg-slate-950 rounded-xl border border-slate-800 max-h-64 overflow-y-auto scrollbar-thin">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px] bg-slate-900">
                          <th className="p-2.5 font-semibold">Segmento</th>
                          <th className="p-2.5 font-semibold">Produto Gerado</th>
                          <th className="p-2.5 font-semibold text-right">Produção Atual (R$ Bi)</th>
                          <th className="p-2.5 font-semibold text-right">Demanda Interna (R$ Bi)</th>
                          <th className="p-2.5 font-semibold text-right">Prod. Base / Nível (Bi)</th>
                          <th className="p-2.5 font-semibold text-right">Margem Lucro (%)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {(state.economiaSegmentos || []).map(seg => {
                          const customParams = state.parametrosFabricasCustom?.[seg.id] || {};
                          return (
                            <tr key={seg.id} className="hover:bg-slate-900/60">
                              <td className="p-2.5 flex items-center gap-2">
                                <span>{seg.icone}</span>
                                <strong className="text-slate-200">{seg.nome}</strong>
                              </td>
                              <td className="p-2.5 text-slate-400">{seg.produtoGerado || seg.insumoNome}</td>
                              <td className="p-2.5 text-right font-mono">
                                <input
                                  type="number"
                                  step="1"
                                  value={seg.producaoAnualBi}
                                  onChange={e => {
                                    const val = Number(e.target.value);
                                    handleStateChange(draft => {
                                      const found = draft.economiaSegmentos?.find(s => s.id === seg.id);
                                      if (found) {
                                        found.producaoAnualBi = val;
                                        found.saldoComercialBi = found.producaoAnualBi - found.demandaNacionalBi;
                                      }
                                    });
                                  }}
                                  className="w-20 bg-slate-900 border border-slate-700 rounded px-1.5 py-0.5 text-right font-bold text-emerald-400"
                                />
                              </td>
                              <td className="p-2.5 text-right font-mono">
                                <input
                                  type="number"
                                  step="1"
                                  value={seg.demandaNacionalBi}
                                  onChange={e => {
                                    const val = Number(e.target.value);
                                    handleStateChange(draft => {
                                      const found = draft.economiaSegmentos?.find(s => s.id === seg.id);
                                      if (found) {
                                        found.demandaNacionalBi = val;
                                        found.saldoComercialBi = found.producaoAnualBi - found.demandaNacionalBi;
                                      }
                                    });
                                  }}
                                  className="w-20 bg-slate-900 border border-slate-700 rounded px-1.5 py-0.5 text-right font-bold text-sky-400"
                                />
                              </td>
                              <td className="p-2.5 text-right font-mono">
                                <input
                                  type="number"
                                  step="0.05"
                                  placeholder={String(state.fatorProducaoGlobalPorNivel || 0.20)}
                                  value={customParams.producaoBasePorNivelBi ?? ''}
                                  onChange={e => {
                                    const val = e.target.value === '' ? undefined : Number(e.target.value);
                                    handleStateChange(draft => {
                                      if (!draft.parametrosFabricasCustom) draft.parametrosFabricasCustom = {};
                                      if (!draft.parametrosFabricasCustom[seg.id]) draft.parametrosFabricasCustom[seg.id] = {};
                                      draft.parametrosFabricasCustom[seg.id].producaoBasePorNivelBi = val;
                                    });
                                  }}
                                  className="w-20 bg-slate-900 border border-slate-700 rounded px-1.5 py-0.5 text-right font-bold text-amber-300 placeholder:text-slate-600"
                                />
                              </td>
                              <td className="p-2.5 text-right font-mono">
                                <input
                                  type="number"
                                  step="1"
                                  placeholder={String(state.fatorMargemLucroGlobal || 18)}
                                  value={customParams.fatorLucratividadeMargemPct ?? ''}
                                  onChange={e => {
                                    const val = e.target.value === '' ? undefined : Number(e.target.value);
                                    handleStateChange(draft => {
                                      if (!draft.parametrosFabricasCustom) draft.parametrosFabricasCustom = {};
                                      if (!draft.parametrosFabricasCustom[seg.id]) draft.parametrosFabricasCustom[seg.id] = {};
                                      draft.parametrosFabricasCustom[seg.id].fatorLucratividadeMargemPct = val;
                                    });
                                  }}
                                  className="w-20 bg-slate-900 border border-slate-700 rounded px-1.5 py-0.5 text-right font-bold text-emerald-300 placeholder:text-slate-600"
                                />
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* SEÇÃO DE CÁLCULO DO PIB DAS FÁBRICAS ATRELADO AO PRODUTO & CONSUMO POR ESFERA SOCIAL */}
              <div className="bg-slate-900/80 p-5 rounded-xl border border-sky-500/40 space-y-5 shadow-lg">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-lg bg-sky-500/20 text-sky-300 border border-sky-400/30">
                      <Factory size={20} />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-sky-200 uppercase font-mono tracking-wider">
                        🏭 PIB da Fábrica Atrelado ao Produto & Consumo por Esfera Social
                      </h3>
                      <p className="text-xs text-slate-400">
                        Configure o modo de cálculo do PIB industrial (Preço × Volume × Disponibilidade) e a taxa de consumo de cada produto pelas classes sociais.
                      </p>
                    </div>
                  </div>

                  {/* TOGGLE DO MODO DE CÁLCULO DO PIB DA FÁBRICA */}
                  <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 flex items-center gap-2 shrink-0">
                    <span className="text-[10px] font-mono text-slate-400 font-bold uppercase pl-1">Modo PIB Fábrica:</span>
                    <button
                      onClick={() => {
                        sound.playClick();
                        handleStateChange(draft => {
                          draft.modoCalculoPibFabrica = 'atrelado_ao_produto';
                        });
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold uppercase transition-all cursor-pointer ${
                        (state.modoCalculoPibFabrica || 'atrelado_ao_produto') === 'atrelado_ao_produto'
                          ? 'bg-sky-500 text-slate-950 font-black shadow'
                          : 'bg-slate-900 text-slate-400 hover:text-slate-200'
                      }`}
                      title="PIB da Fábrica = Nível x Volume x Preço Unitário x Disponibilidade de Mercado"
                    >
                      📦 Atrelado ao Produto
                    </button>

                    <button
                      onClick={() => {
                        sound.playClick();
                        handleStateChange(draft => {
                          draft.modoCalculoPibFabrica = 'taxa_base_nivel';
                        });
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold uppercase transition-all cursor-pointer ${
                        state.modoCalculoPibFabrica === 'taxa_base_nivel'
                          ? 'bg-amber-500 text-slate-950 font-black shadow'
                          : 'bg-slate-900 text-slate-400 hover:text-slate-200'
                      }`}
                      title="PIB da Fábrica = Nível x Produção Base Fixa (R$ 0,20 Bi)"
                    >
                      📊 Taxa Base Fixa
                    </button>
                  </div>
                </div>

                {/* SELETOR DO PRODUTO INDUSTRIAL A EDITAR */}
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <label className="text-xs font-mono text-amber-300 font-bold uppercase flex items-center gap-2">
                      <span>1. Selecione o Produto Industrial / Bem de Consumo:</span>
                    </label>

                    <select
                      value={selectedDebugProductId}
                      onChange={e => {
                        sound.playClick();
                        setSelectedDebugProductId(e.target.value);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-sky-300 font-bold max-w-md w-full sm:w-auto"
                    >
                      {INDUSTRIAL_CONSUMER_PRODUCTS.map(p => (
                        <option key={p.id} value={p.id}>
                          {p.icone} {p.nome} ({p.categoria})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* PAINEL DE INSPEÇÃO E EDIÇÃO DO PRODUTO SELECIONADO */}
                  {(() => {
                    const productObj = INDUSTRIAL_CONSUMER_PRODUCTS.find(p => p.id === selectedDebugProductId) || INDUSTRIAL_CONSUMER_PRODUCTS[0];
                    const customProductParam = state.customProdutosParametros?.[productObj.id] || {};
                    
                    const effectivePrice = customProductParam.precoBaseUnitario ?? productObj.precoBaseUnitario;
                    const effectiveVolume = customProductParam.volumeUnidadesPorNivelAnual ?? 100000;
                    const effectiveDisp = customProductParam.disponibilidadeSuprimentoPct ?? 95;
                    const effectiveMargin = customProductParam.margemLucroPct ?? 18;

                    // Cálculo do Faturamento do Produto por Nível de Fábrica
                    const yieldLevel1Bi = ((1 * effectiveVolume * effectivePrice * (effectiveDisp / 100)) / 1000000000).toFixed(3);
                    const yieldLevel3Bi = ((3 * effectiveVolume * effectivePrice * (effectiveDisp / 100)) / 1000000000).toFixed(3);
                    const yieldLevel5Bi = ((5 * effectiveVolume * effectivePrice * (effectiveDisp / 100)) / 1000000000).toFixed(3);

                    // Preço dinâmico calculado com impostos e inflação
                    const calcPrice = calculateIndustrialProductPrice(productObj, state.economiaSegmentos || [], state.aliquotaImposto || 33.0, 0.35, state.economia?.indicePrecosAcumulado, state.customProdutosParametros);

                    return (
                      <div className="space-y-5 animate-fade-in">
                        {/* CARD DE DETALHES TÉCNICOS E DADOS DE FÁBRICA */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-slate-900/90 p-4 rounded-xl border border-slate-800">
                          <div className="md:col-span-2 space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-2xl">{productObj.icone}</span>
                              <div>
                                <strong className="text-sm font-bold text-slate-100 font-mono block">{productObj.nome}</strong>
                                <span className="text-[10px] text-slate-400 font-mono">{productObj.categoria} &bull; {productObj.unidade}</span>
                              </div>
                            </div>
                            <p className="text-[11px] text-slate-400 pt-1">{productObj.descricao}</p>
                            <p className="text-[10px] text-amber-300 font-mono pt-0.5">💡 {productObj.impactoPoderCompra}</p>
                          </div>

                          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800/80 space-y-1">
                            <span className="text-[10px] text-slate-400 font-mono block uppercase">Simulação PIB de Fábrica:</span>
                            <div className="text-[11px] font-mono space-y-0.5">
                              <div className="flex justify-between">
                                <span className="text-slate-400">Nível 1:</span>
                                <strong className="text-emerald-400">R$ {yieldLevel1Bi} Bi/ano</strong>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-400">Nível 3:</span>
                                <strong className="text-sky-300">R$ {yieldLevel3Bi} Bi/ano</strong>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-400">Nível 5:</span>
                                <strong className="text-amber-300">R$ {yieldLevel5Bi} Bi/ano</strong>
                              </div>
                            </div>
                          </div>

                          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800/80 space-y-1">
                            <span className="text-[10px] text-slate-400 font-mono block uppercase">Preço Final Mercado Nacional:</span>
                            <div className="text-lg font-mono font-black text-emerald-300 pt-1">
                              R$ {calcPrice.precoAtualUnitario.toFixed(2)}
                            </div>
                            <span className="text-[9px] text-slate-500 block font-mono">
                              Variação: {calcPrice.variacaoPct > 0 ? `+${calcPrice.variacaoPct}%` : `${calcPrice.variacaoPct}%`} vs Preço Base
                            </span>
                          </div>
                        </div>

                        {/* INPUTS DE EDIÇÃO DAS MÉTRICAS DO PRODUTO & FÁBRICA */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                          <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                            <label className="text-[11px] text-slate-300 font-bold font-mono block mb-1">Preço Base Unitário (R$)</label>
                            <input
                              type="number"
                              step="5.00"
                              value={effectivePrice}
                              onChange={e => {
                                const val = Number(e.target.value);
                                handleStateChange(draft => {
                                  if (!draft.customProdutosParametros) draft.customProdutosParametros = {};
                                  if (!draft.customProdutosParametros[productObj.id]) draft.customProdutosParametros[productObj.id] = {};
                                  draft.customProdutosParametros[productObj.id].precoBaseUnitario = val;
                                });
                              }}
                              className="w-full bg-black/60 border border-slate-700 rounded px-2.5 py-1.5 text-xs font-mono text-emerald-300 font-bold"
                            />
                            <span className="text-[9px] text-slate-500 block mt-1">Preço base antes dos impostos e inflação</span>
                          </div>

                          <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                            <label className="text-[11px] text-slate-300 font-bold font-mono block mb-1">Volume/Nível Anual (Unidades)</label>
                            <input
                              type="number"
                              step="5000"
                              value={effectiveVolume}
                              onChange={e => {
                                const val = Number(e.target.value);
                                handleStateChange(draft => {
                                  if (!draft.customProdutosParametros) draft.customProdutosParametros = {};
                                  if (!draft.customProdutosParametros[productObj.id]) draft.customProdutosParametros[productObj.id] = {};
                                  draft.customProdutosParametros[productObj.id].volumeUnidadesPorNivelAnual = val;
                                });
                              }}
                              className="w-full bg-black/60 border border-slate-700 rounded px-2.5 py-1.5 text-xs font-mono text-sky-300 font-bold"
                            />
                            <span className="text-[9px] text-slate-500 block mt-1">Unidades produzidas por nível por ano</span>
                          </div>

                          <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                            <label className="text-[11px] text-slate-300 font-bold font-mono block mb-1">Oferta/Disponibilidade (%)</label>
                            <input
                              type="number"
                              min="0"
                              max="100"
                              step="1"
                              value={effectiveDisp}
                              onChange={e => {
                                const val = Number(e.target.value);
                                handleStateChange(draft => {
                                  if (!draft.customProdutosParametros) draft.customProdutosParametros = {};
                                  if (!draft.customProdutosParametros[productObj.id]) draft.customProdutosParametros[productObj.id] = {};
                                  draft.customProdutosParametros[productObj.id].disponibilidadeSuprimentoPct = val;
                                });
                              }}
                              className="w-full bg-black/60 border border-slate-700 rounded px-2.5 py-1.5 text-xs font-mono text-amber-300 font-bold"
                            />
                            <span className="text-[9px] text-slate-500 block mt-1">Disponibilidade de insumos no mercado nacional</span>
                          </div>

                          <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                            <label className="text-[11px] text-slate-300 font-bold font-mono block mb-1">Margem de Lucro (%)</label>
                            <input
                              type="number"
                              step="1"
                              value={effectiveMargin}
                              onChange={e => {
                                const val = Number(e.target.value);
                                handleStateChange(draft => {
                                  if (!draft.customProdutosParametros) draft.customProdutosParametros = {};
                                  if (!draft.customProdutosParametros[productObj.id]) draft.customProdutosParametros[productObj.id] = {};
                                  draft.customProdutosParametros[productObj.id].margemLucroPct = val;
                                });
                              }}
                              className="w-full bg-black/60 border border-slate-700 rounded px-2.5 py-1.5 text-xs font-mono text-purple-300 font-bold"
                            />
                            <span className="text-[9px] text-slate-500 block mt-1">Margem operacional líquida da fábrica</span>
                          </div>
                        </div>

                        {/* EDITOR DE CONSUMO POR ESFERA SOCIAL (CLASSES SOCIAL A, B, C, D, E) */}
                        <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800 space-y-3">
                          <strong className="text-xs font-mono text-amber-300 font-bold uppercase block border-b border-slate-800 pb-2">
                            2. Consumo Mensal deste Produto por Esfera Social (Classes A, B, C, D, E)
                          </strong>
                          <p className="text-xs text-slate-400">
                            Ajuste a quantidade média de unidades consumidas mensalmente por cada família em sua respectiva classe social:
                          </p>

                          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                            {[
                              { id: 'classe_e', name: 'Classe E (<1 SM)', color: 'text-rose-400' },
                              { id: 'classe_d', name: 'Classe D (1-2 SM)', color: 'text-amber-400' },
                              { id: 'classe_c', name: 'Classe C (2-5 SM)', color: 'text-sky-300' },
                              { id: 'classe_b', name: 'Classe B (5-10 SM)', color: 'text-emerald-400' },
                              { id: 'classe_a', name: 'Classe A (>10 SM)', color: 'text-purple-300' },
                            ].map(c => {
                              const currentConsumoMap = customProductParam.consumoMensalPorClasse || productObj.consumoMensalPorClasse || {
                                classe_e: 1, classe_d: 1, classe_c: 1, classe_b: 1, classe_a: 1
                              };
                              const currentConsumoVal = (currentConsumoMap as any)[c.id] ?? 1.0;
                              const currentGastoVal = calcPrice.gastosMensaisPorClasse[c.id as keyof typeof calcPrice.gastosMensaisPorClasse];

                              return (
                                <div key={c.id} className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1.5">
                                  <span className={`text-[10px] font-mono font-bold block ${c.color}`}>{c.name}</span>
                                  
                                  <label className="text-[9px] text-slate-400 font-mono block">Consumo Familiar/Mês:</label>
                                  <input
                                    type="number"
                                    step="0.1"
                                    min="0"
                                    value={currentConsumoVal}
                                    onChange={e => {
                                      const val = Number(e.target.value);
                                      handleStateChange(draft => {
                                        if (!draft.customProdutosParametros) draft.customProdutosParametros = {};
                                        if (!draft.customProdutosParametros[productObj.id]) draft.customProdutosParametros[productObj.id] = {};
                                        if (!draft.customProdutosParametros[productObj.id].consumoMensalPorClasse) {
                                          draft.customProdutosParametros[productObj.id].consumoMensalPorClasse = {
                                            classe_e: productObj.consumoMensalPorClasse?.classe_e || 1,
                                            classe_d: productObj.consumoMensalPorClasse?.classe_d || 1,
                                            classe_c: productObj.consumoMensalPorClasse?.classe_c || 1,
                                            classe_b: productObj.consumoMensalPorClasse?.classe_b || 1,
                                            classe_a: productObj.consumoMensalPorClasse?.classe_a || 1,
                                          };
                                        }
                                        (draft.customProdutosParametros[productObj.id].consumoMensalPorClasse as any)[c.id] = val;
                                      });
                                    }}
                                    className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs font-mono text-slate-100 font-bold"
                                  />

                                  <div className="pt-1 text-[10px] font-mono flex justify-between border-t border-slate-800">
                                    <span className="text-slate-500">Gasto Est.:</span>
                                    <strong className="text-emerald-300">R$ {currentGastoVal}/mês</strong>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>
            </div>
          )}

          {/* TAB ESPECTRO POLÍTICO & IDEOLOGIAS */}
          {activeTab === 'espectro' && (
            <div className="space-y-6">
              {/* HEADER BANNER */}
              <div className="bg-gradient-to-r from-purple-950/80 via-slate-900 to-indigo-950/80 p-4 rounded-xl border border-purple-500/40 flex flex-col md:flex-row items-center justify-between gap-4 shadow-lg">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-purple-500/20 text-purple-300 border border-purple-400/30 shrink-0">
                    <Compass size={24} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-purple-200 uppercase font-mono tracking-wider">
                      Mecânica do Espectro Político & Bússola Ideológica 2D
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Eixo Horizontal (Econômico): -100 (Esquerda Coletivista) a +100 (Direita Livre Mercado).
                      <br />
                      Eixo Vertical (Autoridade): -100 (Libertário / Anti-Estado) a +100 (Autoritário / Totalitário).
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 bg-slate-950/80 p-3 rounded-lg border border-slate-800 shrink-0">
                  <div className="text-center px-2">
                    <span className="text-[10px] text-slate-400 block font-mono">Polarização</span>
                    <strong className="text-sm font-mono text-amber-400 font-bold">{state.polarizacaoPolitica ?? 50}%</strong>
                  </div>
                  <div className="h-6 w-px bg-slate-800" />
                  <div className="text-center px-2">
                    <span className="text-[10px] text-slate-400 block font-mono">Risco de Golpe</span>
                    <strong className="text-sm font-mono text-rose-400 font-bold">{state.riscoGolpeInsubordinacao ?? 15}%</strong>
                  </div>
                </div>
              </div>

              {/* GRID 2D POLITICAL COMPASS GRAPHIC */}
              <div className="bg-slate-900/90 p-5 rounded-xl border border-slate-800 space-y-4 shadow-md">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold font-mono text-amber-300 uppercase tracking-wider flex items-center gap-2">
                    <Crosshair size={16} /> Bússola Político Interativo (Posicionamento no Plano Cartesiano)
                  </h4>
                  <span className="text-[10px] text-slate-400 font-mono">Plano Ideológico Nacional</span>
                </div>

                <div className="relative w-full aspect-[16/9] max-h-96 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden flex items-center justify-center p-4">
                  {/* Eixos Cartagineses (Cruz Central) */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-full h-px bg-slate-700/80" />
                    <div className="h-full w-px bg-slate-700/80 absolute" />
                  </div>

                  {/* Rótulos dos Quadrantes */}
                  <span className="absolute top-2 left-3 text-[10px] font-mono font-bold text-rose-400/70 uppercase">
                    🔴 Esquerda Autoritária (Comunismo / Trabalhismo)
                  </span>
                  <span className="absolute top-2 right-3 text-[10px] font-mono font-bold text-slate-300/70 uppercase">
                    🔵 Direita Autoritária (Fascismo / Integralismo / Conservador)
                  </span>
                  <span className="absolute bottom-2 left-3 text-[10px] font-mono font-bold text-emerald-400/70 uppercase">
                    🟢 Esquerda Libertária (Social-Democracia / Ecologismo)
                  </span>
                  <span className="absolute bottom-2 right-3 text-[10px] font-mono font-bold text-amber-400/70 uppercase">
                    🟡 Direita Libertária (Liberalismo / Libertarismo / Ancap)
                  </span>

                  {/* Renderização de Pins de cada Ideologia no Bússola */}
                  <div className="relative w-full h-full">
                    {Object.values(IDEOLOGY_PROFILES).map(profile => {
                      const coords = profile.espectroCoordenadas || {
                        economico: profile.espectro.includes('esquerda') ? -50 : profile.espectro.includes('direita') ? 50 : 0,
                        autoritario: profile.espectro.includes('extrema') ? 70 : 0
                      };

                      const xPct = Math.max(5, Math.min(95, ((coords.economico + 100) / 200) * 100));
                      const yPct = Math.max(5, Math.min(95, ((100 - coords.autoritario) / 200) * 100));

                      const isSelected = selectedIdeologyId === profile.id;

                      return (
                        <button
                          key={profile.id}
                          onClick={() => {
                            sound.playClick();
                            setSelectedIdeologyId(profile.id);
                          }}
                          style={{ left: `${xPct}%`, top: `${yPct}%` }}
                          className={`absolute -translate-x-1/2 -translate-y-1/2 px-2 py-1 rounded-lg border text-[11px] font-mono font-bold flex items-center gap-1 shadow-lg transition-transform hover:scale-110 cursor-pointer ${
                            isSelected
                              ? 'scale-110 border-amber-300 shadow-amber-500/50 z-20 ring-2 ring-amber-400'
                              : 'border-slate-700 hover:border-slate-400 z-10'
                          }`}
                          title={`${profile.nome} (Econ: ${coords.economico}, Aut: ${coords.autoritario})`}
                        >
                          <span>{profile.icone}</span>
                          <span style={{ color: profile.cor }}>{profile.rotuloCurto}</span>
                        </button>
                      );
                    })}

                    {/* Pin do Presidente Atual */}
                    {state.presidente && (
                      <div
                        style={{
                          left: `${Math.max(5, Math.min(95, (( (IDEOLOGY_PROFILES[state.presidente.ideologia as Ideology]?.espectroCoordenadas?.economico || 0) + 100) / 200) * 100))}%`,
                          top: `${Math.max(5, Math.min(95, ((100 - (IDEOLOGY_PROFILES[state.presidente.ideologia as Ideology]?.espectroCoordenadas?.autoritario || 0)) / 200) * 100))}%`
                        }}
                        className="absolute -translate-x-1/2 -translate-y-1/2 p-1.5 rounded-full bg-amber-400 text-slate-950 border-2 border-white shadow-2xl z-30 animate-pulse"
                        title={`Presidente Atual: ${state.presidente.nome}`}
                      >
                        <Target size={14} className="text-slate-950 font-black" />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* EDITOR DE PARÂMETROS DA IDEOLOGIA SELECIONADA */}
              {IDEOLOGY_PROFILES[selectedIdeologyId] && (() => {
                const prof = IDEOLOGY_PROFILES[selectedIdeologyId];
                const customCoords = state.espectroParametrosCustom?.[selectedIdeologyId] || prof.espectroCoordenadas || { economico: 0, autoritario: 0 };

                return (
                  <div className="bg-slate-900/90 p-5 rounded-xl border border-slate-800 space-y-4 shadow-md animate-fade-in">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="text-2xl">{prof.icone}</span>
                        <div>
                          <h4 className="text-sm font-bold font-mono text-slate-100 flex items-center gap-2">
                            <span>{prof.nome}</span>
                            <span className="text-[10px] px-2 py-0.5 rounded font-mono font-bold uppercase border" style={{ color: prof.cor, borderColor: `${prof.cor}60`, backgroundColor: `${prof.cor}20` }}>
                              {prof.rotuloCurto}
                            </span>
                          </h4>
                          <p className="text-xs text-slate-400">{prof.descricao}</p>
                        </div>
                      </div>

                      <select
                        value={selectedIdeologyId}
                        onChange={e => setSelectedIdeologyId(e.target.value as Ideology)}
                        className="px-3 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono text-amber-300 font-bold"
                      >
                        {Object.values(IDEOLOGY_PROFILES).map(p => (
                          <option key={p.id} value={p.id}>{p.icone} {p.nome}</option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Eixo Econômico */}
                      <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 space-y-2">
                        <div className="flex justify-between text-xs font-mono">
                          <span className="text-slate-300 font-bold">Eixo Econômico (Esquerda ↔ Direita):</span>
                          <strong className="text-amber-300">{customCoords.economico}</strong>
                        </div>
                        <input
                          type="range"
                          min="-100"
                          max="100"
                          value={customCoords.economico}
                          onChange={e => {
                            const val = Number(e.target.value);
                            handleStateChange(draft => {
                              if (!draft.espectroParametrosCustom) draft.espectroParametrosCustom = {};
                              if (!draft.espectroParametrosCustom[selectedIdeologyId]) draft.espectroParametrosCustom[selectedIdeologyId] = { ...customCoords };
                              draft.espectroParametrosCustom[selectedIdeologyId].economico = val;
                            });
                          }}
                          className="w-full accent-amber-500 cursor-pointer"
                        />
                        <div className="flex justify-between text-[9px] font-mono text-slate-500">
                          <span>-100 (Estatização)</span>
                          <span>0 (Misto)</span>
                          <span>+100 (Livre Mercado)</span>
                        </div>
                      </div>

                      {/* Eixo Autoritário/Libertário */}
                      <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 space-y-2">
                        <div className="flex justify-between text-xs font-mono">
                          <span className="text-slate-300 font-bold">Eixo Social (Libertário ↔ Autoritário):</span>
                          <strong className="text-purple-300">{customCoords.autoritario}</strong>
                        </div>
                        <input
                          type="range"
                          min="-100"
                          max="100"
                          value={customCoords.autoritario}
                          onChange={e => {
                            const val = Number(e.target.value);
                            handleStateChange(draft => {
                              if (!draft.espectroParametrosCustom) draft.espectroParametrosCustom = {};
                              if (!draft.espectroParametrosCustom[selectedIdeologyId]) draft.espectroParametrosCustom[selectedIdeologyId] = { ...customCoords };
                              draft.espectroParametrosCustom[selectedIdeologyId].autoritario = val;
                            });
                          }}
                          className="w-full accent-purple-500 cursor-pointer"
                        />
                        <div className="flex justify-between text-[9px] font-mono text-slate-500">
                          <span>-100 (Libertário)</span>
                          <span>0 (Neutro)</span>
                          <span>+100 (Totalitário)</span>
                        </div>
                      </div>
                    </div>

                    {/* BUFFS E DEBUFFS DA IDEOLOGIA */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                      <div className="bg-emerald-950/20 p-3 rounded-lg border border-emerald-800/40 space-y-1">
                        <strong className="text-xs font-mono text-emerald-400 block font-bold">✅ Bônus & Vantagens Inerentes:</strong>
                        <ul className="list-disc list-inside text-xs text-slate-300 space-y-1">
                          {prof.buffs.map((b, i) => (
                            <li key={i}>{b}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="bg-rose-950/20 p-3 rounded-lg border border-rose-800/40 space-y-1">
                        <strong className="text-xs font-mono text-rose-400 block font-bold">❌ Penalidades & Desvantagens Inerentes:</strong>
                        <ul className="list-disc list-inside text-xs text-slate-300 space-y-1">
                          {prof.debuffs.map((d, i) => (
                            <li key={i}>{d}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* CONTROLES DE POLARIZAÇÃO & SUPORTE POPULAR DAS IDEOLOGIAS */}
              <div className="bg-slate-900/80 p-5 rounded-xl border border-slate-800 space-y-4">
                <h4 className="text-xs font-bold font-mono text-amber-300 uppercase tracking-wider">
                  Índice de Polarização Política Nacional & Tensão de Golpe
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 space-y-2">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-slate-300 font-bold">Índice de Polarização Social (0 - 100%)</span>
                      <strong className="text-amber-400">{state.polarizacaoPolitica ?? 50}%</strong>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={state.polarizacaoPolitica ?? 50}
                      onChange={e => {
                        const val = Number(e.target.value);
                        handleStateChange(draft => {
                          draft.polarizacaoPolitica = val;
                        });
                      }}
                      className="w-full accent-amber-500 cursor-pointer"
                    />
                    <p className="text-[10px] text-slate-500">
                      Quanto maior a polarização, menor o diálogo no Congresso e maior a facilidade de gerar crises e passeatas extremistas.
                    </p>
                  </div>

                  <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 space-y-2">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-slate-300 font-bold">Risco de Golpe de Estado & Insubordinação (0 - 100%)</span>
                      <strong className="text-rose-400">{state.riscoGolpeInsubordinacao ?? 15}%</strong>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={state.riscoGolpeInsubordinacao ?? 15}
                      onChange={e => {
                        const val = Number(e.target.value);
                        handleStateChange(draft => {
                          draft.riscoGolpeInsubordinacao = val;
                        });
                      }}
                      className="w-full accent-rose-500 cursor-pointer"
                    />
                    <p className="text-[10px] text-slate-500">
                      Mede o grau de agitação militar e conspiratória no país. Acima de 60%, eventos de conspiração tornam-se frequentes.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: STF, PGR & OPERAÇÕES */}
          {activeTab === 'stf_pgr' && (
            <div className="space-y-6">
              <div className="bg-slate-900/80 p-5 rounded-xl border border-slate-800 space-y-4">
                <h3 className="text-sm font-bold text-amber-300 uppercase tracking-wider font-mono">
                  Relações Institucionais com STF e PGR
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-slate-950 p-4 rounded-lg border border-slate-800">
                    <div className="flex justify-between text-xs mb-1 font-mono">
                      <span className="text-slate-300 font-bold">Clima de Harmonia com o STF</span>
                      <strong className="text-amber-400">{state.stf?.climaHarmonia || 60}%</strong>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={state.stf?.climaHarmonia || 60}
                      onChange={e => {
                        const val = Number(e.target.value);
                        handleStateChange(draft => {
                          if (!draft.stf) draft.stf = {} as any;
                          draft.stf.climaHarmonia = val;
                        });
                      }}
                      className="w-full accent-amber-500 cursor-pointer"
                    />
                  </div>

                  <div className="bg-slate-950 p-4 rounded-lg border border-slate-800">
                    <div className="flex justify-between text-xs mb-1 font-mono">
                      <span className="text-slate-300 font-bold">Afinidade Política do PGR com o Governo</span>
                      <strong className="text-emerald-400">{state.pgr?.alinhamentoGoverno || 50}%</strong>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={state.pgr?.alinhamentoGoverno || 50}
                      onChange={e => {
                        const val = Number(e.target.value);
                        handleStateChange(draft => {
                          if (!draft.pgr) draft.pgr = {} as any;
                          draft.pgr.alinhamentoGoverno = val;
                        });
                      }}
                      className="w-full accent-emerald-500 cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: PERSONAGENS, ENTIDADES & BANCOS DE CANDIDATOS */}
          {activeTab === 'entidades' && (
            <div className="space-y-6">
              {/* Barra de Filtros e Busca */}
              <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 overflow-x-auto">
                  <select
                    value={entityFilterRole}
                    onChange={e => setEntityFilterRole(e.target.value)}
                    className="bg-slate-950 border border-slate-700 text-amber-300 font-mono text-xs font-bold rounded-lg px-3 py-2 cursor-pointer focus:outline-none"
                  >
                    <option value="todos">Todos os Cargos & Bancos ({allEntitiesList.length})</option>
                    <option value="presidente">Presidente da República</option>
                    <option value="pgr">PGR</option>
                    <option value="deputado">Deputados Federais</option>
                    <option value="senador">Senadores</option>
                    <option value="ministro">Ministros de Estado</option>
                    <option value="governador">Governadores</option>
                    <option value="stf">Ministros do STF</option>
                    <option value="suplente">Banco de Suplentes</option>
                    <option value="jurista">Banco de Juristas</option>
                    <option value="bancoDeputados">Banco Candidatos Deputados</option>
                    <option value="bancoSenadores">Banco Candidatos Senadores</option>
                    <option value="bancoGovernadores">Banco Candidatos Governadores</option>
                  </select>

                  <div className="relative flex-1 min-w-[200px]">
                    <Search className="absolute left-2.5 top-2.5 text-slate-500" size={14} />
                    <input
                      type="text"
                      placeholder="Buscar por nome, partido, estado..."
                      value={entitySearchQuery}
                      onChange={e => setEntitySearchQuery(e.target.value)}
                      className="w-full pl-8 pr-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs font-mono text-slate-200 placeholder:text-slate-500"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      sound.playClick();
                      if (onOpenEntityEditor) onOpenEntityEditor('new');
                    }}
                    className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs font-mono uppercase flex items-center gap-1.5 shadow cursor-pointer transition-transform active:scale-95"
                  >
                    <Plus size={15} />
                    <span>Criar Novo Político / Candidato</span>
                  </button>
                </div>
              </div>

              {/* Lista de Entidades */}
              <div className="space-y-2">
                {filteredEntities.length === 0 ? (
                  <div className="bg-slate-900/40 p-8 rounded-xl border border-slate-800 text-center text-slate-400 text-xs font-mono">
                    Nenhum personagem encontrado com os filtros selecionados.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {filteredEntities.map(ent => (
                      <div
                        key={ent.id}
                        className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 hover:border-amber-500/50 transition-all flex items-center gap-3 relative group"
                      >
                        {/* Foto e Miniatura com botão de troca rápida */}
                        <div className="relative shrink-0">
                          <img
                            src={ent.foto || '/photos/arthur_lira.jpg'}
                            alt={ent.nome}
                            className="w-12 h-12 rounded-lg object-cover border border-amber-500/40 bg-slate-900"
                            onError={(e) => {
                              (e.target as any).src = 'https://ui-avatars.com/api/?name=' + encodeURIComponent(ent.nome) + '&background=0f172a&color=fbbf24';
                            }}
                          />
                          <button
                            onClick={() => {
                              sound.playClick();
                              setEditingPhotoForEntityId(ent.id);
                              setInlinePhotoUrlInput(ent.foto || '');
                            }}
                            className="absolute -bottom-1 -right-1 p-1 rounded-md bg-amber-500 text-slate-950 hover:bg-amber-400 cursor-pointer shadow transition-transform group-hover:scale-110"
                            title="Alterar/Importar Foto do Candidato"
                          >
                            <ImageIcon size={10} />
                          </button>
                        </div>

                        {/* Dados Básicos */}
                        <div className="flex-1 min-w-0 space-y-0.5">
                          <div className="flex items-center justify-between gap-1">
                            <h4 className="font-bold text-slate-100 text-xs truncate">{ent.nome}</h4>
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-900 text-amber-300 font-mono border border-slate-800 shrink-0">
                              {ent.partido || 'S/P'} {ent.uf ? `• ${ent.uf}` : ''}
                            </span>
                          </div>

                          <p className="text-[10px] text-slate-400 font-mono truncate">{ent.roleLabel}</p>

                          {/* Ajuste em Linha de Idade e Lealdade */}
                          <div className="flex items-center gap-3 pt-1 text-[10px] font-mono">
                            <div className="flex items-center gap-1">
                              <span className="text-slate-400">Idade:</span>
                              <input
                                type="number"
                                min="18"
                                max="90"
                                value={ent.idade || 50}
                                onChange={e => {
                                  const val = Number(e.target.value);
                                  handleStateChange(draft => {
                                    ent.raw.idade = val;
                                    ent.raw.anoNascimento = 2026 - val;
                                  });
                                }}
                                className="w-12 bg-slate-900 border border-slate-700 rounded px-1 text-center font-bold text-amber-300"
                              />
                            </div>

                            {ent.lealdade !== undefined && (
                              <div className="flex items-center gap-1">
                                <span className="text-slate-400">Lealdade:</span>
                                <input
                                  type="number"
                                  min="0"
                                  max="100"
                                  value={ent.lealdade || 50}
                                  onChange={e => {
                                    const val = Number(e.target.value);
                                    handleStateChange(draft => {
                                      ent.raw.lealdade = val;
                                      ent.raw.fidelidadeGoverno = val;
                                      ent.raw.alinhamentoGoverno = val;
                                      ent.raw.relacaoPresidente = val;
                                    });
                                  }}
                                  className="w-12 bg-slate-900 border border-slate-700 rounded px-1 text-center font-bold text-emerald-400"
                                />
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Botão de Edição Completa */}
                        <button
                          onClick={() => {
                            sound.playClick();
                            if (onOpenEntityEditor) onOpenEntityEditor(ent.id);
                          }}
                          className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-amber-300 border border-slate-700 text-[10px] font-mono font-bold flex items-center gap-1 shrink-0 cursor-pointer"
                        >
                          <Edit3 size={11} />
                          <span>Editar</span>
                        </button>

                        {/* Popover Inline para Alteração Direta de Foto do Candidato */}
                        {editingPhotoForEntityId === ent.id && (
                          <div className="absolute inset-0 z-20 bg-slate-950/95 border border-amber-500 rounded-xl p-2.5 flex items-center gap-2 animate-in fade-in duration-100">
                            <input
                              type="text"
                              placeholder="URL da foto ou /photos/nome.jpg"
                              value={inlinePhotoUrlInput}
                              onChange={e => setInlinePhotoUrlInput(e.target.value)}
                              className="flex-1 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs font-mono text-slate-200"
                            />
                            <button
                              onClick={() => handleUpdateEntityPhoto(ent.id, inlinePhotoUrlInput)}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded cursor-pointer shrink-0 font-mono"
                            >
                              Aplicar
                            </button>
                            <button
                              onClick={() => setEditingPhotoForEntityId(null)}
                              className="px-2 py-1 bg-slate-800 text-slate-400 hover:text-white text-xs rounded cursor-pointer shrink-0 font-mono"
                            >
                              Cancelar
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 6: BIBLIOTECA DE FOTOS COMPLETA */}
          {activeTab === 'fotos' && (
            <div className="space-y-6">
              {/* Formulário Inline de Inclusão de Foto */}
              <div className="bg-slate-900/80 p-5 rounded-xl border border-slate-800 space-y-4">
                <h3 className="text-sm font-bold text-amber-300 uppercase tracking-wider font-mono flex items-center gap-2">
                  <Plus size={16} /> Importar Nova Foto para a Biblioteca
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Nome do Candidato / Figura</label>
                    <input
                      type="text"
                      placeholder="Ex: João da Silva"
                      value={newPhotoName}
                      onChange={e => setNewPhotoName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-200 font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">URL da Foto ou Caminho Local (/photos/)</label>
                    <input
                      type="text"
                      placeholder="https://... ou /photos/autoridade.jpg"
                      value={newPhotoUrl}
                      onChange={e => setNewPhotoUrl(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-200 font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Categoria de Atribuição</label>
                    <div className="flex gap-2">
                      <select
                        value={newPhotoCategory}
                        onChange={e => setNewPhotoCategory(e.target.value as any)}
                        className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-amber-300 font-mono font-bold"
                      >
                        <option value="politico">Político</option>
                        <option value="jurista">Jurista</option>
                        <option value="ministro">Ministro</option>
                        <option value="militar">Militar</option>
                      </select>
                      <button
                        onClick={handleAddPhotoToLibrary}
                        className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs font-mono rounded-lg cursor-pointer shrink-0 transition-transform active:scale-95"
                      >
                        Adicionar
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Grid da Biblioteca */}
              <div className="bg-slate-900/80 p-5 rounded-xl border border-slate-800 space-y-4">
                <h3 className="text-sm font-bold text-amber-300 uppercase tracking-wider font-mono">
                  Galeria & Catálogo de Fotos Ativas ({combinedPhotoLibrary.length})
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3 max-h-[420px] overflow-y-auto pr-1 scrollbar-thin">
                  {combinedPhotoLibrary.map((item, idx) => (
                    <div
                      key={item.id || idx}
                      className="bg-slate-950 p-2 rounded-lg border border-slate-800 hover:border-amber-500/60 transition-all text-center space-y-1.5 group"
                    >
                      <img
                        src={item.url}
                        alt={item.name}
                        className="w-full h-24 object-cover rounded border border-slate-800 bg-slate-900 group-hover:scale-105 transition-transform"
                        onError={(e) => {
                          (e.target as any).src = 'https://ui-avatars.com/api/?name=' + encodeURIComponent(item.name) + '&background=0f172a&color=fbbf24';
                        }}
                      />
                      <strong className="text-[10px] text-slate-200 block truncate font-mono">{item.name}</strong>
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-900 text-amber-400 font-mono block border border-slate-800 uppercase">
                        {item.category}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: EVENTOS, LEIS & TEMPO */}
          {activeTab === 'ferramentas' && (
            <div className="space-y-6">
              <div className="bg-slate-900/80 p-5 rounded-xl border border-slate-800 space-y-4">
                <h3 className="text-sm font-bold text-amber-300 uppercase tracking-wider font-mono">
                  Controle de Tempo, Leis & Eventos Especiais
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Controle de Data */}
                  <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 space-y-3">
                    <span className="text-xs text-slate-300 font-bold font-mono block">Data & Calendário de Jogo</span>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] text-slate-400 block mb-1">Ano Numérico</label>
                        <input
                          type="number"
                          value={state.ano || 1}
                          onChange={e => {
                            const val = Math.max(1, Number(e.target.value));
                            handleStateChange(draft => {
                              draft.ano = val;
                            });
                          }}
                          className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-sm font-mono text-amber-300"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-400 block mb-1">Mês Atual (1-12)</label>
                        <input
                          type="number"
                          min="1"
                          max="12"
                          value={state.mes || 1}
                          onChange={e => {
                            const val = Math.max(1, Math.min(12, Number(e.target.value)));
                            handleStateChange(draft => {
                              draft.mes = val;
                            });
                          }}
                          className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-sm font-mono text-sky-300"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Atalhos para Eventos e Leis */}
                  <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 space-y-3">
                    <span className="text-xs text-slate-300 font-bold font-mono block">Ferramentas Avançadas</span>
                    <div className="flex flex-col gap-2">
                      <button
                        onClick={() => {
                          sound.playClick();
                          if (onOpenPartyFlagEditor) onOpenPartyFlagEditor();
                        }}
                        className="px-3 py-2 rounded-lg bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-600/60 text-indigo-200 text-xs font-bold font-mono flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <Palette size={15} />
                        <span>🎨 Editar Símbolos dos Partidos & Flag do País</span>
                      </button>

                      <button
                        onClick={() => {
                          sound.playClick();
                          if (onOpenSymbolLibrary) onOpenSymbolLibrary();
                        }}
                        className="px-3 py-2 rounded-lg bg-amber-950/80 hover:bg-amber-900 border border-amber-500/60 text-amber-200 text-xs font-bold font-mono flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <Sparkles size={15} />
                        <span>✨ Biblioteca de Símbolos, Ícones & Emojis</span>
                      </button>

                      <button
                        onClick={() => {
                          sound.playClick();
                          if (onOpenTraitEditor) onOpenTraitEditor();
                        }}
                        className="px-3 py-2 rounded-lg bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-600/60 text-emerald-200 text-xs font-bold font-mono flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <Tag size={15} />
                        <span>🌟 Editor & Criador de Traços dos Políticos</span>
                      </button>

                      <button
                        onClick={() => {
                          sound.playClick();
                          if (onOpenEventLauncher) onOpenEventLauncher();
                        }}
                        className="px-3 py-2 rounded-lg bg-amber-950/80 hover:bg-amber-900 border border-amber-600/60 text-amber-200 text-xs font-bold font-mono flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <FlaskConical size={15} />
                        <span>Abrir Disparador de Eventos Críticos</span>
                      </button>

                      <button
                        onClick={() => {
                          sound.playClick();
                          if (onOpenLawEditor) onOpenLawEditor();
                        }}
                        className="px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold font-mono flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <Scale size={15} />
                        <span>Abrir Criador e Editor de Leis Customizadas</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* FOOTER FIXO DE AÇÕES / BARRAS DE CONFIRMAÇÃO */}
        <div className="px-6 py-3.5 bg-slate-950 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Sparkles size={16} className="text-amber-400 shrink-0" />
            <span className="hidden sm:inline">
              Ao clicar em <strong>Salvar no Jogo Base</strong>, as alterações são gravadas no navegador e no arquivo <strong className="text-amber-300">src/data/customBaseParameters.json</strong> para exportação no Vercel.
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImportConfigFile}
              accept=".json"
              className="hidden"
            />

            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-sky-300 text-xs font-bold font-mono transition-colors cursor-pointer flex items-center gap-1.5"
              title="Importar arquivo JSON de backup ou dados customizados"
            >
              <Upload size={14} />
              <span>Importar JSON</span>
            </button>

            <button
              onClick={handleDownloadConfig}
              className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-amber-300 text-xs font-bold font-mono transition-colors cursor-pointer flex items-center gap-1.5"
              title="Baixar arquivo JSON com todos os dados do jogo para backup ou edição manual"
            >
              <Download size={14} />
              <span>Baixar JSON</span>
            </button>

            {onToggleDebugMode && (
              <button
                onClick={() => {
                  sound.playClick();
                  onToggleDebugMode();
                  onClose();
                }}
                className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-rose-300 text-xs font-bold font-mono transition-colors cursor-pointer"
              >
                🐞 Sair do Modo Debug
              </button>
            )}

            <button
              onClick={handleSaveAllToBaseGame}
              className={`px-5 py-2.5 rounded-xl text-xs font-black transition-all flex items-center gap-2 shadow-xl cursor-pointer font-mono uppercase tracking-wider ${
                savedSuccess
                  ? 'bg-emerald-600 text-white shadow-emerald-500/30'
                  : 'bg-gradient-to-r from-amber-500 via-amber-600 to-amber-500 hover:brightness-110 text-slate-950 shadow-amber-500/30 active:scale-95'
              }`}
            >
              {savedSuccess ? <Check size={16} /> : <Save size={16} />}
              <span>{savedSuccess ? 'PARÂMETROS SALVOS!' : '💾 SALVAR NO JOGO BASE'}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
