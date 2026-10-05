import React, { useState, useMemo, useEffect } from 'react';
import { GameState, Deputado, PoliticalParty } from '../types';
import { gerarBancoDeputados } from '../data/deputados';
import { gerarBancoSenadores } from '../data/senadores';
import { INITIAL_PARTIES } from '../data/parties';
import { BRAZIL_MAP_PATHS } from '../data/brazilMapData';
import { Avatar } from './Avatar';
import { PoliticianPortrait } from './PoliticianPortrait';
import { calculateInitialOpinionTowardsPresident } from '../utils/relationshipEngine';
import { PRESET_POLITICIANS_MAP } from '../data/presetPoliticians';
import { PRESET_CHARACTER_IDS } from '../types/politician';
import { getCachedPoliticianPortrait, fetchPoliticianPortrait, EXPLICIT_PORTRAITS } from '../utils/politicianApi';
import { getOpenPeepsAvatarUrl } from '../utils/portraitGenerator';
import { PoliticianDossierModal } from './PoliticianDossierModal';
import { getPoliticianDynamicAge } from '../utils/politicianEvaluator';

/**
 * Utilitário de Resolução Estrita de Foto por ID e Entidade
 */
export function getDeputyPhotoUrl(dep: Deputado): string {
  if (!dep) return '/photos/arthur_lira.jpg';
  
  // 1. Resolução estrita por ID de Entidade em EXPLICIT_PORTRAITS
  if (dep.characterId && EXPLICIT_PORTRAITS[String(dep.characterId)]) {
    return EXPLICIT_PORTRAITS[String(dep.characterId)];
  }
  if (dep.id && EXPLICIT_PORTRAITS[String(dep.id)]) {
    return EXPLICIT_PORTRAITS[String(dep.id)];
  }
  if (dep.nome && EXPLICIT_PORTRAITS[dep.nome]) {
    return EXPLICIT_PORTRAITS[dep.nome];
  }

  // 2. Autoridades Públicas com Fotos Oficiais Locais
  if (dep.nome === 'Arthur Lira' || dep.id === 'dep_160541' || dep.id === '160541' || dep.characterId === 1016) {
    return '/photos/arthur_lira.jpg';
  }
  if (dep.nome === 'Rodrigo Pacheco' || dep.id === 'sen_5558' || dep.id === '5558' || dep.characterId === 1015) {
    return '/photos/rodrigo_pacheco.jpg';
  }
  if (dep.nome === 'Sergio Moro' || dep.id === 'sen_5995' || dep.id === '5995') {
    return '/photos/sergio_moro.jpg';
  }

  // 3. Foto explícita válida presente no cadastro
  if (dep.foto && !dep.foto.includes('ui-avatars.com')) {
    return dep.foto;
  }

  // 4. Deputado Federal da Câmara com ID numérico oficial
  const idStr = String(dep.id || '');
  const digits = idStr.match(/\d+/);
  if (digits && idStr.startsWith('dep_')) {
    return `https://www.camara.leg.br/internet/deputado/bandep/${digits[0]}.jpg`;
  }

  // 5. Senador da República com ID numérico oficial
  if (digits && idStr.startsWith('sen_')) {
    return `https://www.senado.leg.br/senadores/img/perfil/${digits[0]}.jpg`;
  }

  // 6. Gerador Vetorial de Avatares com semente única de DNA/ID
  return getOpenPeepsAvatarUrl(dep.characterId || dep.id || dep.nome, dep.dna);
}

interface UfSector {
  uf: string;
  count: number;
  angles: number[];
  midAngle: number;
  x: number;
  y: number;
  baseCount: number;
  centraoCount: number;
  oposicaoCount: number;
}
import { 
  Building2, 
  MapPin, 
  Users, 
  Layers, 
  Search, 
  Info, 
  Sparkles, 
  Crown, 
  ShieldAlert,
  SlidersHorizontal,
  CheckCircle2,
  XCircle,
  HelpCircle,
  UserCheck
} from 'lucide-react';

interface PlenarioHemicicloProps {
  state: GameState;
  onSelectDeputy?: (deputado: Deputado) => void;
  onOpenDossier?: (deputado: Deputado) => void;
  compact?: boolean;
}

// Sequence of 27 Brazilian States strictly ordered (AC to TO)
export const BRAZIL_UFS = [
  'AC', 'AL', 'AM', 'AP', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MG', 'MS', 'MT',
  'PA', 'PB', 'PE', 'PI', 'PR', 'RJ', 'RN', 'RO', 'RR', 'RS', 'SC', 'SE', 'SP', 'TO'
];

export const REGIONS_MAP: Record<string, { name: string; ufs: string[]; color: string }> = {
  norte: {
    name: 'Norte',
    ufs: ['AC', 'AM', 'AP', 'PA', 'RO', 'RR', 'TO'],
    color: '#10b981' // Emerald
  },
  nordeste: {
    name: 'Nordeste',
    ufs: ['AL', 'BA', 'CE', 'MA', 'PB', 'PE', 'PI', 'RN', 'SE'],
    color: '#f59e0b' // Amber
  },
  centro_oeste: {
    name: 'Centro-Oeste',
    ufs: ['DF', 'GO', 'MS', 'MT'],
    color: '#8b5cf6' // Purple
  },
  sudeste: {
    name: 'Sudeste',
    ufs: ['ES', 'MG', 'RJ', 'SP'],
    color: '#3b82f6' // Blue
  },
  sul: {
    name: 'Sul',
    ufs: ['PR', 'RS', 'SC'],
    color: '#ec4899' // Pink
  }
};

interface SeatPosition {
  x: number;
  y: number;
  angleDeg: number;
  radius: number;
  rowIdx: number;
}

// Generates 513 seat coordinates in 9 concentric rows for Chamber or 81 seats in 3 rows for Senate
function generateHemicycleSeats(totalSeats: number = 513): SeatPosition[] {
  const isSenate = totalSeats === 81;
  const rows = isSenate ? 3 : 9;
  const cx = 450;
  const cy = 410;
  
  // Radii
  const minRadius = isSenate ? 160 : 115;
  const maxRadius = isSenate ? 280 : 335;
  
  const rawSeats: SeatPosition[] = [];
  
  // Calculate seats per row proportional to radius
  const rowRadii: number[] = [];
  let sumRadii = 0;
  for (let r = 0; r < rows; r++) {
    const radius = minRadius + (r * (maxRadius - minRadius)) / (rows - 1 || 1);
    rowRadii.push(radius);
    sumRadii += radius;
  }
  
  let seatsAssigned = 0;
  const rowCounts: number[] = [];
  
  for (let r = 0; r < rows; r++) {
    if (r === rows - 1) {
      rowCounts.push(totalSeats - seatsAssigned);
    } else {
      const count = Math.round((totalSeats * rowRadii[r]) / sumRadii);
      rowCounts.push(count);
      seatsAssigned += count;
    }
  }

  // Generate coordinates for each seat
  const startAngleDeg = 176;
  const endAngleDeg = 4;

  for (let r = 0; r < rows; r++) {
    const radius = rowRadii[r];
    const count = rowCounts[r];
    const angleStep = (startAngleDeg - endAngleDeg) / (count - 1 || 1);

    for (let j = 0; j < count; j++) {
      const angleDeg = startAngleDeg - j * angleStep;
      const angleRad = (angleDeg * Math.PI) / 180;
      
      const x = cx + radius * Math.cos(angleRad);
      const y = cy - radius * Math.sin(angleRad); // SVG y increases downwards

      rawSeats.push({
        x,
        y,
        angleDeg,
        radius,
        rowIdx: r
      });
    }
  }

  // Sort seats primarily by angleDeg descending (left to right 176° -> 4°), secondarily by radius
  rawSeats.sort((a, b) => {
    // Round angle to ~1.5 degree buckets to form vertical/radial sectors
    const angleBucketA = Math.floor(a.angleDeg / 1.5);
    const angleBucketB = Math.floor(b.angleDeg / 1.5);
    
    if (angleBucketA !== angleBucketB) {
      return angleBucketB - angleBucketA; // Left to right
    }
    return a.radius - b.radius; // Inner row to outer row
  });

  return rawSeats;
}

export const PlenarioHemiciclo: React.FC<PlenarioHemicicloProps> = ({
  state,
  onSelectDeputy,
  onOpenDossier,
  compact = false
}) => {
  const [house, setHouse] = useState<'camara' | 'senado'>('camara');
  const [groupMode, setGroupMode] = useState<'estado' | 'partido' | 'bloco' | 'postura'>('estado');
  const [selectedUfFilter, setSelectedUfFilter] = useState<string>('TODAS');
  const [selectedRegionFilter, setSelectedRegionFilter] = useState<string>('TODAS');
  const [hoveredDeputy, setHoveredDeputy] = useState<{ deputy: Deputado; x: number; y: number } | null>(null);
  const [hoveredUf, setHoveredUf] = useState<string | null>(null);
  const [selectedDeputyModal, setSelectedDeputyModal] = useState<Deputado | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchPoliticianPortrait('Arthur Lira');
    fetchPoliticianPortrait('Rodrigo Pacheco');
  }, []);

  const parties = useMemo(() => state.partidos || INITIAL_PARTIES, [state.partidos]);

  // Master pool of deputies (513)
  const deputiesPool = useMemo(() => {
    const deps = state.deputados && state.deputados.length > 0 ? state.deputados : gerarBancoDeputados();
    return deps;
  }, [state.deputados]);

  // Master pool of senators (81 únicos)
  const senatorsPool = useMemo(() => {
    if (state.senadores && Array.isArray(state.senadores) && state.senadores.length === 81) {
      return state.senadores;
    }
    return gerarBancoSenadores();
  }, [state.senadores]);

  // Helper map for parties
  const partyMap = useMemo(() => {
    const map = new Map<string, PoliticalParty>();
    parties.forEach(p => {
      if (p.id) map.set(p.id.toLowerCase(), p);
      if (p.sigla) map.set(p.sigla.toLowerCase(), p);
    });
    return map;
  }, [parties]);

  // Current presiding officer for Câmara / Senado from state.congresso
  const currentPresident = useMemo(() => {
    const occupantId = house === 'camara'
      ? (state.congresso?.presidenteCamaraOccupantId ?? PRESET_CHARACTER_IDS.LIRA)
      : (state.congresso?.presidenteSenadoOccupantId ?? PRESET_CHARACTER_IDS.PACHECO);

    // 1. Verificação por characterId de Preset
    const fromPreset = PRESET_POLITICIANS_MAP[Number(occupantId)];
    if (fromPreset) {
      const explicitPhoto = EXPLICIT_PORTRAITS[String(fromPreset.characterId)] || 
                            EXPLICIT_PORTRAITS[fromPreset.nome] || 
                            fromPreset.foto;
      return {
        id: String(fromPreset.characterId),
        characterId: fromPreset.characterId,
        nome: fromPreset.nome,
        partidoId: fromPreset.partidoPadrao ? fromPreset.partidoPadrao.toLowerCase() : undefined,
        partido: fromPreset.partidoPadrao,
        estado: fromPreset.characterId === PRESET_CHARACTER_IDS.LIRA ? 'AL' : 'MG',
        uf: fromPreset.characterId === PRESET_CHARACTER_IDS.LIRA ? 'AL' : 'MG',
        foto: explicitPhoto || (fromPreset.characterId === PRESET_CHARACTER_IDS.LIRA ? '/photos/arthur_lira.jpg' : '/photos/rodrigo_pacheco.jpg'),
        dna: `char_${(fromPreset.apelido || fromPreset.nome || 'pol').toLowerCase()}`,
        cargo: house === 'camara' ? 'Presidente da Câmara dos Deputados' : 'Presidente do Senado Federal'
      };
    }

    // 2. Verificação no banco de políticos do Estado
    const fromStatePol = state.politicians?.find(p => p.id === occupantId || p.characterId === Number(occupantId));
    if (fromStatePol) {
      const explicitPhoto = EXPLICIT_PORTRAITS[String(fromStatePol.id)] || 
                            EXPLICIT_PORTRAITS[String(fromStatePol.characterId)] || 
                            EXPLICIT_PORTRAITS[fromStatePol.nome] || 
                            fromStatePol.foto;
      return {
        id: String(fromStatePol.id),
        characterId: fromStatePol.characterId,
        nome: fromStatePol.nome,
        partidoId: fromStatePol.partidoId,
        partido: fromStatePol.partido,
        estado: fromStatePol.estado,
        uf: fromStatePol.estado,
        foto: explicitPhoto || fromStatePol.foto,
        dna: fromStatePol.dna,
        cargo: house === 'camara' ? 'Presidente da Câmara dos Deputados' : 'Presidente do Senado Federal'
      };
    }

    // 3. Fallback estrito por ID e Nome Canônico
    if (house === 'senado') {
      const pacheco = senatorsPool.find(s => s.id === 'sen_5558' || s.characterId === 1015 || s.id === String(occupantId) || s.nome.includes('Pacheco'));
      return {
        id: pacheco?.id || 'sen_5558',
        characterId: 1015,
        nome: pacheco?.nome || 'Rodrigo Pacheco',
        partidoId: pacheco?.partidoId || 'psd',
        partido: pacheco?.partido || 'PSD',
        estado: pacheco?.estado || 'MG',
        uf: pacheco?.uf || 'MG',
        foto: '/photos/rodrigo_pacheco.jpg',
        dna: 'char_rodrigo_pacheco',
        cargo: 'Presidente do Senado Federal'
      };
    } else {
      const lira = deputiesPool.find(d => d.id === 'dep_160541' || d.characterId === 1016 || d.id === String(occupantId) || d.nome.includes('Lira'));
      return {
        id: lira?.id || 'dep_160541',
        characterId: 1016,
        nome: lira?.nome || 'Arthur Lira',
        partidoId: lira?.partidoId || 'pp',
        partido: lira?.partido || 'PP',
        estado: lira?.estado || 'AL',
        uf: lira?.uf || 'AL',
        foto: '/photos/arthur_lira.jpg',
        dna: 'char_arthur_lira',
        cargo: 'Presidente da Câmara dos Deputados'
      };
    }
  }, [house, state.congresso?.presidenteCamaraOccupantId, state.congresso?.presidenteSenadoOccupantId, state.politicians, deputiesPool, senatorsPool]);

  // Total seats depending on house selection
  const totalSeats = house === 'camara' ? 513 : 81;

  // Generate seat coordinate grid
  const seatGrid = useMemo(() => generateHemicycleSeats(totalSeats), [totalSeats]);

  // Sort and filter deputies according to house and groupMode
  const sortedDeputies = useMemo(() => {
    if (house === 'senado') {
      // 81 senadores únicos do banco de dados oficial (3 por UF)
      const list = [...senatorsPool];
      if (groupMode === 'estado') {
        return list.sort((a, b) => {
          const ufA = (a.estado || a.uf || 'DF').toUpperCase();
          const ufB = (b.estado || b.uf || 'DF').toUpperCase();
          const idxA = BRAZIL_UFS.indexOf(ufA);
          const idxB = BRAZIL_UFS.indexOf(ufB);
          if (idxA !== idxB) {
            return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB);
          }
          return a.nome.localeCompare(b.nome);
        });
      } else if (groupMode === 'partido') {
        return list.sort((a, b) => {
          const pA = (a.partido || a.partidoId || '').toUpperCase();
          const pB = (b.partido || b.partidoId || '').toUpperCase();
          if (pA !== pB) return pA.localeCompare(pB);
          return a.nome.localeCompare(b.nome);
        });
      } else if (groupMode === 'bloco') {
        const order: Record<string, number> = { base: 0, centrao: 1, oposicao: 2 };
        return list.sort((a, b) => {
          const bA = order[a.bloco as string] ?? 1;
          const bB = order[b.bloco as string] ?? 1;
          if (bA !== bB) return bA - bB;
          return a.nome.localeCompare(b.nome);
        });
      } else {
        // postura
        return list.sort((a, b) => {
          const opA = calculateInitialOpinionTowardsPresident(a, state.presidente)?.opinion ?? 0;
          const opB = calculateInitialOpinionTowardsPresident(b, state.presidente)?.opinion ?? 0;
          return opB - opA;
        });
      }
    }

    // Chamber: 513 deputies
    const list = [...deputiesPool];

    if (groupMode === 'estado') {
      // Group strictly by State (AC, AL, AM, AP, BA, CE, DF, ES, GO, MA, MG, MS, MT, PA, PB, PE, PI, PR, RJ, RN, RO, RR, RS, SC, SE, SP, TO)
      return list.sort((a, b) => {
        const ufA = (a.estado || a.uf || 'DF').toUpperCase();
        const ufB = (b.estado || b.uf || 'DF').toUpperCase();
        const idxA = BRAZIL_UFS.indexOf(ufA);
        const idxB = BRAZIL_UFS.indexOf(ufB);
        if (idxA !== idxB) {
          return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB);
        }
        // Secondary sort by party
        const pA = (a.partidoId || a.partido || '').toUpperCase();
        const pB = (b.partidoId || b.partido || '').toUpperCase();
        if (pA !== pB) return pA.localeCompare(pB);
        // Tertiary sort by name
        return (a.nome || '').localeCompare(b.nome || '');
      });
    } else if (groupMode === 'partido') {
      return list.sort((a, b) => {
        const pA = (a.partidoId || a.partido || '').toUpperCase();
        const pB = (b.partidoId || b.partido || '').toUpperCase();
        if (pA !== pB) return pA.localeCompare(pB);
        
        const ufA = (a.estado || a.uf || 'DF').toUpperCase();
        const ufB = (b.estado || b.uf || 'DF').toUpperCase();
        return ufA.localeCompare(ufB);
      });
    } else if (groupMode === 'postura') {
      return list.sort((a, b) => {
        const opA = calculateInitialOpinionTowardsPresident(a, state.presidente)?.opinion ?? 0;
        const opB = calculateInitialOpinionTowardsPresident(b, state.presidente)?.opinion ?? 0;
        return opB - opA;
      });
    } else {
      // Bloco (Base -> Centrão -> Oposição)
      const getBlocoOrder = (d: Deputado) => {
        const party = partyMap.get(d.partidoId?.toLowerCase() || '') || partyMap.get(d.partido?.toLowerCase() || '');
        const pos = party?.posicaoAtual || 'centrao';
        if (pos === 'base') return 1;
        if (pos === 'centrao') return 2;
        return 3;
      };

      return list.sort((a, b) => {
        const orderA = getBlocoOrder(a);
        const orderB = getBlocoOrder(b);
        if (orderA !== orderB) return orderA - orderB;
        return (a.nome || '').localeCompare(b.nome || '');
      });
    }
  }, [house, groupMode, deputiesPool, senatorsPool, partyMap, state.presidente]);

  // Combine seats and deputies into mapped seat objects
  const mappedSeats = useMemo(() => {
    return seatGrid.map((pos, idx) => {
      const deputy = sortedDeputies[idx] || sortedDeputies[0];
      const uf = (deputy?.estado || deputy?.uf || 'DF').toUpperCase();
      const party = partyMap.get(deputy?.partidoId?.toLowerCase() || '') || partyMap.get(deputy?.partido?.toLowerCase() || '') || parties[0];
      
      let color = party?.cor || '#818cf8';
      let bloc = party?.posicaoAtual || deputy?.bloco || 'centrao';

      if (groupMode === 'bloco') {
        if (bloc === 'base') color = '#10b981'; // Green
        else if (bloc === 'centrao') color = '#f59e0b'; // Amber
        else color = '#f43f5e'; // Rose
      } else if (groupMode === 'postura') {
        const opinionData = calculateInitialOpinionTowardsPresident(deputy, state.presidente);
        if (opinionData.opinion >= 40) color = '#10b981'; // Verde = Base / Leal
        else if (opinionData.opinion >= 10) color = '#f59e0b'; // Amarelo = Fisiológico / Independente
        else if (opinionData.opinion >= -30) color = '#f43f5e'; // Vermelho = Oposição Moderada
        else color = '#8b5cf6'; // Roxo = Oposição Radical / Antagônica
      }

      // Check search or filter match
      const sTermLower = (searchTerm || '').toLowerCase();
      const depNameLower = (deputy?.nome || '').toLowerCase();
      const depUfLower = (uf || '').toLowerCase();
      const partySiglaLower = (party?.sigla || '').toLowerCase();

      const isSearchMatch = !sTermLower || 
        depNameLower.includes(sTermLower) ||
        depUfLower.includes(sTermLower) ||
        partySiglaLower.includes(sTermLower);

      const isUfMatch = selectedUfFilter === 'TODAS' || uf === selectedUfFilter;

      let isRegionMatch = true;
      if (selectedRegionFilter !== 'TODAS') {
        const reg = REGIONS_MAP[selectedRegionFilter];
        isRegionMatch = reg ? reg.ufs.includes(uf) : true;
      }

      const isHighlighted = isSearchMatch && isUfMatch && isRegionMatch;

      return {
        ...pos,
        deputy,
        uf,
        party,
        color,
        bloc,
        isHighlighted
      };
    });
  }, [seatGrid, sortedDeputies, partyMap, parties, groupMode, searchTerm, selectedUfFilter, selectedRegionFilter]);

  // State delegation sector calculations (for UF arc badges and labels)
  const ufSectors = useMemo(() => {
    const sectors: Record<string, UfSector> = {};

    mappedSeats.forEach(seat => {
      const uf = seat.uf;
      if (!sectors[uf]) {
        sectors[uf] = {
          uf,
          count: 0,
          angles: [],
          midAngle: 0,
          x: 0,
          y: 0,
          baseCount: 0,
          centraoCount: 0,
          oposicaoCount: 0
        };
      }
      sectors[uf].count += 1;
      sectors[uf].angles.push(seat.angleDeg);

      if (seat.bloc === 'base') sectors[uf].baseCount += 1;
      else if (seat.bloc === 'centrao') sectors[uf].centraoCount += 1;
      else sectors[uf].oposicaoCount += 1;
    });

    const cx = 450;
    const cy = 410;
    const labelRadius = house === 'senado' ? 305 : 355;

    Object.values(sectors).forEach(sec => {
      const sumAngle = sec.angles.reduce((acc, v) => acc + v, 0);
      sec.midAngle = sumAngle / sec.angles.length;
      const rad = (sec.midAngle * Math.PI) / 180;
      sec.x = cx + labelRadius * Math.cos(rad);
      sec.y = cy - labelRadius * Math.sin(rad);
    });

    return sectors;
  }, [mappedSeats, house]);

  // Detailed info for hovered/selected UF
  const activeUfData = useMemo(() => {
    if (!hoveredUf && selectedUfFilter === 'TODAS') return null;
    const targetUf = hoveredUf || selectedUfFilter;
    const pathData = BRAZIL_MAP_PATHS.find(p => p.uf === targetUf);
    const sector = ufSectors[targetUf];
    return {
      uf: targetUf,
      nome: pathData?.nome || targetUf,
      regiao: pathData?.regiao || 'norte',
      capital: pathData?.capital || '',
      deputadosCount: sector?.count || pathData?.deputadosCount || 8,
      baseCount: sector?.baseCount || 0,
      centraoCount: sector?.centraoCount || 0,
      oposicaoCount: sector?.oposicaoCount || 0
    };
  }, [hoveredUf, selectedUfFilter, ufSectors]);

  return (
    <div className="bg-[#070a12] rounded-md p-4 sm:p-6 border border-slate-800/80 shadow-[inset_0_1px_3px_rgba(255,255,255,0.05),0_12px_24px_rgba(0,0,0,0.6)] space-y-5 select-none relative overflow-hidden">
      
      {/* TOOLBAR HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-100 font-serif tracking-wider uppercase flex items-center gap-2">
              <Building2 className="text-[#d4af37]" size={20} />
              {house === 'camara' ? 'Plenário Ulysses Guimarães' : 'Plenário do Senado Federal'}
            </h2>
            <span className="text-xs bg-[#060911] text-[#d4af37] font-mono tabular-nums font-bold px-2 py-0.5 rounded-md border border-[#d4af37]/40 uppercase tracking-wide">
              {totalSeats} Cadeiras
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Arco de Assentos em Hemiciclo Concêntrico &bull; Distribuição oficial por Bancadas Estaduais (UF)
          </p>
        </div>

        {/* CONTROLS */}
        <div className="flex flex-wrap items-center gap-2">
          {/* House Selector */}
          <div className="flex bg-[#060911] p-1 rounded-md border border-slate-800 text-xs">
            <button
              onClick={() => setHouse('camara')}
              className={`px-3 py-1.5 rounded-md font-serif tracking-wider uppercase text-[11px] font-semibold cursor-pointer transition-all flex items-center gap-1.5 ${
                house === 'camara' ? 'bg-[#1d4ed8] text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Users size={13} />
              Câmara (513)
            </button>
            <button
              onClick={() => setHouse('senado')}
              className={`px-3 py-1.5 rounded-md font-serif tracking-wider uppercase text-[11px] font-semibold cursor-pointer transition-all flex items-center gap-1.5 ${
                house === 'senado' ? 'bg-[#d4af37] text-[#060911] shadow-md' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Crown size={13} />
              Senado (81)
            </button>
          </div>

          {/* Group Mode Toggle */}
          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
            <button
              onClick={() => setGroupMode('estado')}
              className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer transition-all flex items-center gap-1.5 ${
                groupMode === 'estado' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Agrupar parlamentares por Estado (UF)"
            >
              <MapPin size={13} />
              Por Estado (UF)
            </button>
            <button
              onClick={() => setGroupMode('partido')}
              className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer transition-all flex items-center gap-1.5 ${
                groupMode === 'partido' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Layers size={13} />
              Partidos
            </button>
            <button
              onClick={() => setGroupMode('bloco')}
              className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer transition-all flex items-center gap-1.5 ${
                groupMode === 'bloco' ? 'bg-rose-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <SlidersHorizontal size={13} />
              Blocos
            </button>
            <button
              onClick={() => setGroupMode('postura')}
              className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer transition-all flex items-center gap-1.5 ${
                groupMode === 'postura' ? 'bg-purple-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Postura e Antagonismo frente ao Presidente"
            >
              Postura Presidencial
            </button>
          </div>
        </div>
      </div>

      {/* FILTER & SEARCH STRIP */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-950/70 p-3 rounded-xl border border-slate-800/80 text-xs">
        {/* Quick Search */}
        <div className="relative w-full sm:w-64">
          <Search size={14} className="absolute left-3 top-2.5 text-slate-500" />
          <input
            type="text"
            placeholder="Buscar por nome, partido ou UF..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-slate-900 border border-slate-700/80 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* Region / UF Chips */}
        <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto justify-end overflow-x-auto">
          <span className="text-[11px] text-slate-400 font-semibold mr-1">Região:</span>
          <button
            onClick={() => { setSelectedRegionFilter('TODAS'); setSelectedUfFilter('TODAS'); }}
            className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all ${
              selectedRegionFilter === 'TODAS' && selectedUfFilter === 'TODAS'
                ? 'bg-slate-200 text-slate-900 shadow'
                : 'bg-slate-900 text-slate-400 hover:bg-slate-800'
            }`}
          >
            Todas
          </button>
          {Object.entries(REGIONS_MAP).map(([key, reg]) => (
            <button
              key={key}
              onClick={() => {
                setSelectedRegionFilter(key);
                setSelectedUfFilter('TODAS');
              }}
              style={{
                borderColor: selectedRegionFilter === key ? reg.color : 'transparent',
                backgroundColor: selectedRegionFilter === key ? `${reg.color}25` : undefined
              }}
              className={`px-2.5 py-1 rounded-md text-[11px] font-bold border transition-all ${
                selectedRegionFilter === key
                  ? 'text-white shadow-sm'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200'
              }`}
            >
              {reg.name}
            </button>
          ))}
        </div>
      </div>

      {/* MAIN HEMICYCLE SVG GRAPHIC */}
      <div className="relative w-full overflow-hidden bg-slate-950 rounded-2xl border border-slate-800/80 p-2 sm:p-4 flex flex-col items-center justify-center">
        
        {/* Active State Hover Banner */}
        {activeUfData && (
          <div className="absolute top-3 left-3 bg-slate-900/90 backdrop-blur-md p-3 rounded-xl border border-emerald-500/40 text-xs shadow-xl space-y-1 z-10 max-w-xs animate-fade-in">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-emerald-400 text-sm flex items-center gap-1.5">
                <MapPin size={14} />
                Bancada de {activeUfData.nome} ({activeUfData.uf})
              </span>
              <span className="font-mono text-slate-300 font-bold">{activeUfData.deputadosCount} Vagas</span>
            </div>
            <div className="flex items-center gap-2 text-[10px] text-slate-300 pt-1">
              <span className="text-emerald-400 font-bold">{activeUfData.baseCount} Base</span> &bull;
              <span className="text-amber-400 font-bold">{activeUfData.centraoCount} Centrão</span> &bull;
              <span className="text-rose-400 font-bold">{activeUfData.oposicaoCount} Oposição</span>
            </div>
          </div>
        )}

        {/* Hover Floating Tooltip */}
        {hoveredDeputy && (
          <div
            style={{
              left: `${Math.min(Math.max(hoveredDeputy.x, 140), 760)}px`,
              top: `${Math.max(hoveredDeputy.y - 85, 20)}px`
            }}
            className="absolute z-30 pointer-events-none transform -translate-x-1/2 bg-slate-900/95 backdrop-blur-lg border border-slate-700/90 text-slate-100 p-2.5 rounded-xl shadow-2xl min-w-[200px] text-xs space-y-1 font-sans transition-all flex gap-3"
          >
            <Avatar 
              src={hoveredDeputy.deputy.foto || getCachedPoliticianPortrait(hoveredDeputy.deputy.nome)} 
              name={hoveredDeputy.deputy.nome}
              dna={hoveredDeputy.deputy.dna as any}
              className="w-12 h-12 rounded-lg shrink-0 shadow-lg object-cover"
            />
            <div className="flex-1 space-y-1">
              <div className="flex items-center justify-between border-b border-slate-800 pb-1">
                <span className="font-black text-slate-100 text-xs truncate max-w-[140px]">
                  {hoveredDeputy.deputy.nome}
                </span>
                <span className="text-[10px] font-mono font-bold bg-indigo-950 text-indigo-300 px-1.5 py-0.5 rounded border border-indigo-700">
                  {hoveredDeputy.deputy.estado || hoveredDeputy.deputy.uf}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] pt-0.5">
                <span className="text-slate-400 font-medium">Partido/UF:</span>
                <strong className="text-amber-300 font-mono">
                  {hoveredDeputy.deputy.partido || hoveredDeputy.deputy.partidoId?.toUpperCase()} / {hoveredDeputy.deputy.estado || hoveredDeputy.deputy.uf}
                </strong>
              </div>
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-slate-400">Orientação:</span>
                <span className={`font-bold ${
                  hoveredDeputy.deputy.bloco === 'base' ? 'text-emerald-400' :
                  hoveredDeputy.deputy.bloco === 'centrao' ? 'text-amber-400' : 'text-rose-400'
                }`}>
                  {hoveredDeputy.deputy.bloco === 'base' ? '🟢 Base Governamental' :
                   hoveredDeputy.deputy.bloco === 'centrao' ? '🟡 Centrão / Independente' : '🔴 Oposição'}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* SVG CONTAINER */}
        <div className="w-full max-w-4xl aspect-[16/9.5]">
          <svg
            viewBox="0 0 900 480"
            className="w-full h-full drop-shadow-lg overflow-visible"
          >
            <defs>
              {/* Radial gradient glow for podium */}
              <radialGradient id="podiumGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#d4af37" stopOpacity="0.35" />
                <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.15" />
                <stop offset="100%" stopColor="#020617" stopOpacity="0" />
              </radialGradient>

              {/* Chamber Spotlight Beam radiating from Mesa Diretora */}
              <linearGradient id="chamberLightCone" x1="0%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#d4af37" stopOpacity="0.18" />
                <stop offset="60%" stopColor="#38bdf8" stopOpacity="0.06" />
                <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
              </linearGradient>

              {/* LED Voting Dot Glow Filter */}
              <filter id="ledDotGlow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="1.2" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
              
              <filter id="ledActiveGlow" x="-100%" y="-100%" width="300%" height="300%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* BACKGROUND DIRECTIONAL SPOTLIGHT BEAM */}
            <path
              d="M 320 440 L 100 20 L 800 20 L 580 440 Z"
              fill="url(#chamberLightCone)"
              className="pointer-events-none"
            />

            {/* SUBTLE REPUBLICAN SHIELD WATERMARK AT CHAMBER BACKDROP */}
            <g transform="translate(450, 180)" opacity="0.08" className="pointer-events-none select-none">
              <circle r="120" fill="none" stroke="#d4af37" strokeWidth="2" strokeDasharray="4 4" />
              <circle r="95" fill="none" stroke="#d4af37" strokeWidth="1.5" />
              {/* 5-Pointed Republic Star */}
              <polygon points="0,-70 20,-20 70,-20 30,10 45,60 0,30 -45,60 -30,10 -70,-20 -20,-20" fill="#d4af37" />
              <circle r="25" fill="none" stroke="#000000" strokeWidth="3" />
              <text x="0" y="5" textAnchor="middle" fill="#d4af37" fontSize="12" fontWeight="bold" fontFamily="serif">
                BRASIL
              </text>
            </g>

            {/* MESA DIRETORA (PODIUM / PRESIDÊNCIA ARQUITETÔNICA DO PLENÁRIO) */}
            <g transform="translate(450, 400)" className="select-none">
              <circle r="95" fill="url(#podiumGlow)" />
              
              {/* Lower Secretarial Desk Tier */}
              <path
                d="M -78 22 A 78 78 0 0 1 78 22 L 66 38 A 66 66 0 0 0 -66 38 Z"
                fill="#0b1329"
                stroke="#334155"
                strokeWidth="1.5"
              />
              
              {/* Main Presidium Desk Arc */}
              <path
                d="M -64 6 A 64 64 0 0 1 64 6 L 52 24 A 52 52 0 0 0 -52 24 Z"
                fill="#1e293b"
                stroke="#d4af37"
                strokeWidth="1.5"
              />

              {/* Inner Desk Leather Inset */}
              <path
                d="M -46 6 A 46 46 0 0 1 46 6 L 38 18 A 38 38 0 0 0 -38 18 Z"
                fill="#020617"
                stroke="#475569"
                strokeWidth="1"
              />

              {/* Gold Republican Seal on Podium Facade */}
              <circle cx="0" cy="16" r="7" fill="#d4af37" stroke="#92400e" strokeWidth="1" />
              <circle cx="0" cy="16" r="4" fill="#020617" />
              <polygon points="0,13 1.5,15.5 4,15.5 2,17 3,19.5 0,18 -3,19.5 -2,17 -4,15.5 -1.5,15.5" fill="#d4af37" />

              {/* Speaker's Microphones */}
              <path d="M -16 6 L -14 -6 L -10 -4" fill="none" stroke="#cbd5e1" strokeWidth="1" />
              <circle cx="-10" cy="-4" r="1.5" fill="#94a3b8" />
              <path d="M 16 6 L 14 -6 L 10 -4" fill="none" stroke="#cbd5e1" strokeWidth="1" />
              <circle cx="10" cy="-4" r="1.5" fill="#94a3b8" />

              {/* Presidium Label */}
              <text
                x="0"
                y="-48"
                textAnchor="middle"
                fill="#d4af37"
                fontSize="8.5"
                fontWeight="bold"
                letterSpacing="1.5"
                fontFamily="serif"
              >
                MESA DIRETORA &bull; {house === 'camara' ? 'CÂMARA' : 'SENADO'}
              </text>

              {/* Dynamic President Portrait & Badge */}
              <g
                className="cursor-pointer group"
                onClick={() => {
                  if (currentPresident) {
                    const gYear = 2026 + (state?.ano ? state.ano - 1 : 0);
                    const gMonth = ((Math.max(1, state?.mes || 1) - 1) % 12) + 1;
                    const dynamicAge = getPoliticianDynamicAge(currentPresident, gYear, gMonth);

                    const fakeDep = {
                      id: currentPresident.id,
                      characterId: currentPresident.characterId,
                      nome: currentPresident.nome,
                      partidoId: currentPresident.partidoId,
                      partido: currentPresident.partido,
                      estado: currentPresident.estado,
                      uf: currentPresident.estado,
                      foto: currentPresident.foto,
                      dna: currentPresident.dna,
                      cargo: currentPresident.cargo,
                      idade: dynamicAge,
                      competencia: 85,
                      cadeirasControle: 1,
                      custoApoio: 60,
                      experiencia: 25,
                      traits: ['Articulador', 'Institucional', 'Liderança'],
                      bloco: 'centrao'
                    } as Deputado;

                    if (onOpenDossier) {
                      onOpenDossier(fakeDep);
                    } else {
                      setSelectedDeputyModal(fakeDep);
                    }
                  }
                }}
              >
                {/* Portrait Outer Halo Ring */}
                <circle
                  cx="0"
                  cy="-18"
                  r="23"
                  fill="#0f172a"
                  stroke="#d4af37"
                  strokeWidth="2"
                  className="transition-all duration-200 group-hover:stroke-amber-300 group-hover:scale-105"
                />

                {/* President Photo Clip */}
                <clipPath id="presidiumPhotoClip">
                  <circle cx="0" cy="-18" r="21" />
                </clipPath>
                
                <image
                  href={currentPresident.foto || (house === 'camara' ? '/photos/arthur_lira.jpg' : '/photos/rodrigo_pacheco.jpg')}
                  x="-21"
                  y="-39"
                  width="42"
                  height="42"
                  clipPath="url(#presidiumPhotoClip)"
                  preserveAspectRatio="xMidYMid slice"
                  referrerPolicy="no-referrer"
                  onError={(e: any) => {
                    const fallback = house === 'camara' ? '/photos/arthur_lira.jpg' : '/photos/rodrigo_pacheco.jpg';
                    if (e.currentTarget.getAttribute('href') !== fallback) {
                      e.currentTarget.setAttribute('href', fallback);
                    }
                  }}
                />

                {/* President Party Badge Pill */}
                <rect
                  x="-28"
                  y="2"
                  width="56"
                  height="12"
                  rx="6"
                  fill="#020617"
                  stroke="#d4af37"
                  strokeWidth="1"
                />
                <text
                  x="0"
                  y="10.5"
                  textAnchor="middle"
                  fill="#fbbf24"
                  fontSize="7.5"
                  fontWeight="black"
                  fontFamily="monospace"
                >
                  {currentPresident.partido} &bull; {currentPresident.estado}
                </text>

                {/* President Name Subtitle */}
                <text
                  x="0"
                  y="26"
                  textAnchor="middle"
                  fill="#f8fafc"
                  fontSize="8.5"
                  fontWeight="bold"
                  letterSpacing="0.5"
                >
                  {currentPresident.nome}
                </text>
              </g>

              {/* House Subtitle */}
              <text
                x="0"
                y="45"
                textAnchor="middle"
                fill="#94a3b8"
                fontSize="6.5"
                fontWeight="bold"
                fontFamily="monospace"
              >
                {house === 'camara' ? 'PRESIDÊNCIA DA CÂMARA DOS DEPUTADOS' : 'PRESIDÊNCIA DO SENADO FEDERAL'}
              </text>
            </g>

            {/* STATE SECTOR ARC LABELS (UF PERIMETER BADGES) */}
            {groupMode === 'estado' && (Object.values(ufSectors) as UfSector[]).map((sector: UfSector) => {
              const isHovered = hoveredUf === sector.uf;
              const isSelected = selectedUfFilter === sector.uf;
              const isDimmed = (selectedUfFilter !== 'TODAS' && !isSelected) || (hoveredUf && !isHovered);

              return (
                <g
                  key={sector.uf}
                  transform={`translate(${sector.x}, ${sector.y})`}
                  className="cursor-pointer transition-all duration-200"
                  onMouseEnter={() => setHoveredUf(sector.uf)}
                  onMouseLeave={() => setHoveredUf(null)}
                  onClick={() => setSelectedUfFilter(selectedUfFilter === sector.uf ? 'TODAS' : sector.uf)}
                >
                  <circle
                    r={isSelected || isHovered ? "12" : "10"}
                    fill={isSelected || isHovered ? "#3b82f6" : "#1e293b"}
                    stroke={isSelected || isHovered ? "#60a5fa" : "#475569"}
                    strokeWidth={isSelected || isHovered ? "2" : "1"}
                    opacity={isDimmed ? "0.3" : "1"}
                  />
                  <text
                    x="0"
                    y="3.5"
                    textAnchor="middle"
                    fill={isSelected || isHovered ? "#ffffff" : "#cbd5e1"}
                    fontSize="9"
                    fontWeight="black"
                    fontFamily="monospace"
                    opacity={isDimmed ? "0.4" : "1"}
                  >
                    {sector.uf}
                  </text>
                </g>
              );
            })}

            {/* PARLIAMENTARIAN SEAT PHOTO NODES (FOTOS REAIS DOS PARLAMENTARES) */}
            {mappedSeats.map((seat, idx) => {
              const isHovered = hoveredDeputy?.deputy.id === seat.deputy.id;
              const isDimmed = !seat.isHighlighted || (hoveredUf && seat.uf !== hoveredUf);
              const seatRadius = house === 'senado' ? 13 : 7.2;
              const photoUrl = getDeputyPhotoUrl(seat.deputy);
              const clipId = `seat_photo_clip_${house}_${seat.deputy.id}_${idx}`;

              return (
                <g 
                  key={`${seat.deputy.id}_${idx}`} 
                  className="transition-all duration-150 cursor-pointer"
                  onMouseEnter={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const container = e.currentTarget.closest('.relative')?.getBoundingClientRect();
                    if (container) {
                      setHoveredDeputy({
                        deputy: seat.deputy,
                        x: rect.left - container.left + rect.width / 2,
                        y: rect.top - container.top
                      });
                    }
                  }}
                  onMouseLeave={() => setHoveredDeputy(null)}
                  onClick={() => {
                    if (onOpenDossier) {
                      onOpenDossier(seat.deputy);
                    } else {
                      setSelectedDeputyModal(seat.deputy);
                    }
                    if (onSelectDeputy) onSelectDeputy(seat.deputy);
                  }}
                >
                  <defs>
                    <clipPath id={clipId}>
                      <circle cx={seat.x} cy={seat.y} r={seatRadius} />
                    </clipPath>
                  </defs>

                  {/* Party Colored Border Halo */}
                  <circle
                    cx={seat.x}
                    cy={seat.y}
                    r={seatRadius + (house === 'senado' ? 1.8 : 1.2)}
                    fill={seat.color}
                    opacity={isDimmed ? 0.2 : 0.95}
                  />

                  {/* Dark navy base background */}
                  <circle
                    cx={seat.x}
                    cy={seat.y}
                    r={seatRadius}
                    fill="#0f172a"
                  />

                  {/* Actual Politician Photo */}
                  <image
                    href={photoUrl}
                    x={seat.x - seatRadius}
                    y={seat.y - seatRadius}
                    width={seatRadius * 2}
                    height={seatRadius * 2}
                    clipPath={`url(#${clipId})`}
                    preserveAspectRatio="xMidYMid slice"
                    referrerPolicy="no-referrer"
                    opacity={isDimmed ? 0.25 : 1}
                    onError={(e: any) => {
                      const fallback = getOpenPeepsAvatarUrl(seat.deputy.characterId || seat.deputy.id || seat.deputy.nome, seat.deputy.dna);
                      if (e.currentTarget.getAttribute('href') !== fallback) {
                        e.currentTarget.setAttribute('href', fallback);
                      }
                    }}
                  />

                  {/* Inner subtle rim stroke */}
                  <circle
                    cx={seat.x}
                    cy={seat.y}
                    r={seatRadius}
                    fill="none"
                    stroke={seat.color}
                    strokeWidth={house === 'senado' ? 1.5 : 0.8}
                    opacity={isDimmed ? 0.25 : 0.9}
                  />
                </g>
              );
            })}

            {/* FLOATING ENLARGED HOVER LENS OVERLAY */}
            {hoveredDeputy && (
              (() => {
                const hoveredSeat = mappedSeats.find(s => s.deputy.id === hoveredDeputy.deputy.id);
                if (!hoveredSeat) return null;
                const hoverRadius = house === 'senado' ? 24 : 18;
                const photoUrl = getDeputyPhotoUrl(hoveredSeat.deputy);
                const hoverClipId = `lens_hover_clip_${hoveredSeat.deputy.id}`;

                return (
                  <g 
                    className="pointer-events-none transition-all duration-150"
                    style={{ filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.9))' }}
                  >
                    <defs>
                      <clipPath id={hoverClipId}>
                        <circle cx={hoveredSeat.x} cy={hoveredSeat.y} r={hoverRadius} />
                      </clipPath>
                    </defs>

                    {/* Gold Outer Glow Ring */}
                    <circle
                      cx={hoveredSeat.x}
                      cy={hoveredSeat.y}
                      r={hoverRadius + 3}
                      fill="#f59e0b"
                      opacity={0.95}
                    />

                    {/* Background */}
                    <circle
                      cx={hoveredSeat.x}
                      cy={hoveredSeat.y}
                      r={hoverRadius}
                      fill="#020617"
                    />

                    {/* Enlarged HD Photo */}
                    <image
                      href={photoUrl}
                      x={hoveredSeat.x - hoverRadius}
                      y={hoveredSeat.y - hoverRadius}
                      width={hoverRadius * 2}
                      height={hoverRadius * 2}
                      clipPath={`url(#${hoverClipId})`}
                      preserveAspectRatio="xMidYMid slice"
                      referrerPolicy="no-referrer"
                    />

                    {/* Framing Gold Ring */}
                    <circle
                      cx={hoveredSeat.x}
                      cy={hoveredSeat.y}
                      r={hoverRadius}
                      fill="none"
                      stroke="#fbbf24"
                      strokeWidth={2.5}
                    />
                  </g>
                );
              })()
            )}
          </svg>
        </div>

        {/* BOTTOM UF SELECTOR BAR */}
        <div className="w-full border-t border-slate-800 pt-3 mt-1 flex flex-wrap items-center justify-center gap-1 sm:gap-1.5 text-xs">
          <span className="text-[11px] text-slate-400 font-bold mr-1 flex items-center gap-1">
            <MapPin size={12} className="text-indigo-400" /> UFs:
          </span>
          <button
            onClick={() => setSelectedUfFilter('TODAS')}
            className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono transition-all ${
              selectedUfFilter === 'TODAS'
                ? 'bg-indigo-600 text-white shadow'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200'
            }`}
          >
            TODAS (27)
          </button>
          {BRAZIL_UFS.map(uf => {
            const count = ufSectors[uf]?.count || 0;
            const isSelected = selectedUfFilter === uf;
            return (
              <button
                key={uf}
                onClick={() => setSelectedUfFilter(isSelected ? 'TODAS' : uf)}
                onMouseEnter={() => setHoveredUf(uf)}
                onMouseLeave={() => setHoveredUf(null)}
                className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold transition-all ${
                  isSelected
                    ? 'bg-emerald-500 text-slate-950 shadow-md font-black'
                    : 'bg-slate-900/90 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-800'
                }`}
                title={`Bancada de ${uf}: ${count} cadeiras`}
              >
                {uf}
              </button>
            );
          })}
        </div>
      </div>

      {/* LEGEND STRIP & BLOC SUMMARY */}
      <div className={`grid grid-cols-1 ${groupMode === 'postura' ? 'sm:grid-cols-2 md:grid-cols-4' : 'md:grid-cols-3'} gap-3 text-xs bg-slate-950/60 p-3.5 rounded-xl border border-slate-800`}>
        {groupMode === 'postura' ? (
          <>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-emerald-500 shrink-0" />
              <div className="flex flex-col">
                <span className="font-bold text-slate-200">Base / Leal</span>
                <span className="text-[10px] text-slate-400">Opinião &ge; +40</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-amber-400 shrink-0" />
              <div className="flex flex-col">
                <span className="font-bold text-slate-200">Fisiológico / Independente</span>
                <span className="text-[10px] text-slate-400">+10 a +39</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-rose-500 shrink-0" />
              <div className="flex flex-col">
                <span className="font-bold text-slate-200">Oposição Moderada</span>
                <span className="text-[10px] text-slate-400">-30 a +9</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-purple-600 shrink-0" />
              <div className="flex flex-col">
                <span className="font-bold text-slate-200">Antagônico Radical</span>
                <span className="text-[10px] text-slate-400">&lt; -30</span>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-emerald-500 shrink-0" />
              <div className="flex flex-col">
                <span className="font-bold text-slate-200">Base Governamental</span>
                <span className="text-[10px] text-slate-400">
                  {state.congresso.deputadosBase} Deputados ({(state.congresso.deputadosBase / totalSeats * 100).toFixed(0)}%)
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-amber-400 shrink-0" />
              <div className="flex flex-col">
                <span className="font-bold text-slate-200">Centrão / Neutros</span>
                <span className="text-[10px] text-slate-400">
                  {state.congresso.deputadosCentrao} Deputados ({(state.congresso.deputadosCentrao / totalSeats * 100).toFixed(0)}%)
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-rose-500 shrink-0" />
              <div className="flex flex-col">
                <span className="font-bold text-slate-200">Oposição</span>
                <span className="text-[10px] text-slate-400">
                  {state.congresso.deputadosOposicao} Deputados ({(state.congresso.deputadosOposicao / totalSeats * 100).toFixed(0)}%)
                </span>
              </div>
            </div>
          </>
        )}
      </div>

      {/* MODAL DETAIL FOR CLICKED DEPUTY */}
      {selectedDeputyModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl relative animate-scale-up">
            <button
              onClick={() => setSelectedDeputyModal(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-100 font-bold p-1 rounded-lg hover:bg-slate-800"
            >
              ✕
            </button>

            <div className="flex items-center gap-4">
              <PoliticianPortrait
                dna={selectedDeputyModal.dna}
                name={selectedDeputyModal.nome}
                partyId={selectedDeputyModal.partidoId || selectedDeputyModal.partido}
                fallbackSrc={selectedDeputyModal.foto}
                className="w-16 h-20 rounded-xl border-2 border-indigo-500/60 shadow-md shrink-0"
              />
              <div>
                <span className="text-xs font-mono font-bold bg-indigo-950 text-indigo-300 px-2 py-0.5 rounded border border-indigo-800">
                  {selectedDeputyModal.estado || selectedDeputyModal.uf} &bull; {selectedDeputyModal.partido || selectedDeputyModal.partidoId?.toUpperCase()}
                </span>
                <h3 className="text-base font-bold text-slate-100 mt-1">
                  {selectedDeputyModal.nome}
                </h3>
                <p className="text-xs text-slate-400">
                  {selectedDeputyModal.idade || 50} anos &bull; Experiência: {selectedDeputyModal.experiencia || 10} anos
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-slate-950 p-3 rounded-xl border border-slate-800">
              <div>
                <span className="text-slate-400 block text-[10px]">Competência Política</span>
                <strong className="text-emerald-400 font-mono text-sm">{selectedDeputyModal.competencia || 50}%</strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Custo de Apoio (Emendas)</span>
                <strong className="text-amber-400 font-mono text-sm">R$ {selectedDeputyModal.custoApoio || 20} Mi</strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Lealdade ao Governo</span>
                <strong className="text-indigo-400 font-mono text-sm">{selectedDeputyModal.fidelidadeGoverno ?? selectedDeputyModal.lealdade ?? 50}%</strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Risco de Corrupção</span>
                <strong className="text-rose-400 font-mono text-sm">{selectedDeputyModal.corrupcao ?? selectedDeputyModal.corrupcaoRisco ?? 20}%</strong>
              </div>
            </div>

            {selectedDeputyModal.traits && selectedDeputyModal.traits.length > 0 && (
              <div className="space-y-1">
                <span className="text-xs text-slate-400 font-semibold block">Atributos e Perfil:</span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedDeputyModal.traits.map((t, idx) => (
                    <span key={`dep-trait-${t}-${idx}`} className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full border border-slate-700">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-2 flex items-center justify-between gap-2">
              {onOpenDossier && (
                <button
                  onClick={() => {
                    const dep = selectedDeputyModal;
                    setSelectedDeputyModal(null);
                    onOpenDossier(dep);
                  }}
                  className="px-3.5 py-2 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-bold rounded-xl cursor-pointer flex items-center gap-1.5 transition-all"
                >
                  <span>📜</span>
                  <span>Abrir Dossiê & Turnover</span>
                </button>
              )}
              <button
                onClick={() => setSelectedDeputyModal(null)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl cursor-pointer ml-auto"
              >
                Fechar Ficha
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
