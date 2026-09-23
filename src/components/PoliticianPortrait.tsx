import React, { useState } from 'react';
import { PoliticianDNA } from '../types';
import { getOpenPeepsAvatarUrl, generateOfflineVectorAvatarDataUrl, getMayorStaticDna, getMayorCanonicalId } from '../utils/portraitGenerator';
import { getCachedPoliticianPortrait } from '../utils/politicianApi';

export interface PoliticianPortraitProps {
  politician?: any;
  dna?: PoliticianDNA;
  name?: string;
  partyId?: string;
  identifier?: string | number;
  gender?: 'masculino' | 'feminino';
  age?: number;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
  className?: string;
  fallbackSrc?: string;
  photoUrl?: string;
  showPin?: boolean;
  showOfficialBadge?: boolean;
}

const SIZE_CLASSES = {
  xs: 'w-8 h-8',
  sm: 'w-10 h-10',
  md: 'w-14 h-14',
  lg: 'w-20 h-24',
  xl: 'w-28 h-32',
  '2xl': 'w-36 h-44',
  full: 'w-full h-full'
};

export const PoliticianPortrait: React.FC<PoliticianPortraitProps> = ({
  politician,
  dna: propDna,
  name,
  partyId,
  identifier,
  size = 'md',
  className = '',
  showOfficialBadge = false,
  fallbackSrc,
  photoUrl,
}) => {
  const sizeClass = size === 'full' ? 'w-full h-full' : (SIZE_CLASSES[size] || SIZE_CLASSES.md);
  
  const isMayor = (
    (typeof politician?.cargo === 'string' && politician.cargo.toLowerCase().includes('prefeito')) ||
    (typeof identifier === 'string' && (identifier.startsWith('pref-') || identifier.startsWith('muni-'))) ||
    (typeof politician?.id === 'string' && (politician.id.startsWith('pref-') || politician.id.startsWith('muni-'))) ||
    Boolean(politician?.municipioNome || politician?.municipioId)
  );

  const mayorId = isMayor 
    ? getMayorCanonicalId(politician?.uf, politician?.municipioNome, politician?.id || (typeof identifier === 'string' ? identifier : undefined))
    : undefined;

  const dna = propDna || politician?.dna || (isMayor ? getMayorStaticDna({
    id: mayorId,
    municipioId: politician?.municipioId,
    municipioNome: politician?.municipioNome,
    uf: politician?.uf,
    nome: name || politician?.nome || politician?.name,
    prefeitoNome: politician?.prefeitoNome,
    partido: partyId || politician?.partido,
    prefeitoPartido: politician?.prefeitoPartido
  }) : undefined);

  const displayName = name || politician?.name || politician?.nome || 'Retrato Oficial';
  const displayParty = partyId || politician?.partyId || politician?.partidoId || politician?.partido || 'BR';
  const seed = String(
    mayorId ||
    politician?.id || 
    politician?.characterId || 
    identifier || 
    (politician?.nome ? `${politician.nome}-${politician?.partido || ''}-${politician?.municipioNome || politician?.uf || ''}` : '') ||
    (name ? `${name}-${partyId || ''}` : '') ||
    'politico'
  );

  const isGovernor = (
    (typeof politician?.cargo === 'string' && politician.cargo.toLowerCase().includes('governador')) ||
    (typeof identifier === 'string' && (identifier.startsWith('gov-') || identifier.startsWith('governador-'))) ||
    (typeof politician?.id === 'string' && (politician.id.startsWith('gov-') || politician.id.startsWith('governador-')))
  );

  // Only resolve Governor UF when it is explicitly a governor
  const explicitKey = politician?.id || identifier || name || politician?.name || politician?.nome;
  const lookupKey = isGovernor ? (politician?.uf || explicitKey || 'politico') : (explicitKey || 'politico');
  const cachedPhoto = getCachedPoliticianPortrait(lookupKey);

  // Filter out identical generic photos so unique avatars are generated instead
  const isValidSpecificPhoto = (url?: string): boolean => {
    if (!url) return false;
    if (url === '/photos/governador_generic.jpg' || url === '/photos/prefeito_generic.jpg') return false;
    if (url.includes('ui-avatars.com')) return false;
    return true;
  };

  const getInitialUrl = (): string => {
    if (isValidSpecificPhoto(fallbackSrc)) return fallbackSrc!;
    if (isValidSpecificPhoto(photoUrl)) return photoUrl!;
    if (isValidSpecificPhoto(politician?.foto)) return politician.foto!;
    if (isValidSpecificPhoto(politician?.avatarUrl)) return politician.avatarUrl!;
    if (isValidSpecificPhoto(cachedPhoto)) return cachedPhoto;
    return getOpenPeepsAvatarUrl(seed, dna);
  };

  const [currentSrc, setCurrentSrc] = useState<string>(getInitialUrl);
  const [fallbackStage, setFallbackStage] = useState<number>(0);

  // Sync if photoUrl, politician, or seed changes
  React.useEffect(() => {
    setCurrentSrc(getInitialUrl());
    setFallbackStage(0);
  }, [fallbackSrc, photoUrl, politician?.foto, politician?.avatarUrl, cachedPhoto, seed]);

  const handleFallback = (_e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    if (fallbackStage === 0) {
      // Stage 1: Try dynamic deterministic OpenPeeps avatar
      const openPeeps = getOpenPeepsAvatarUrl(seed, dna);
      if (currentSrc !== openPeeps) {
        setFallbackStage(1);
        setCurrentSrc(openPeeps);
        return;
      }
    }

    // Stage 2: Guaranteed zero-network SVG data URL (never fails, zero loop, 100% unique per seed)
    setFallbackStage(2);
    const offlineSvg = generateOfflineVectorAvatarDataUrl(seed, displayName, displayParty, dna);
    setCurrentSrc(offlineSvg);
  };

  return (
    <div 
      className={`relative ${sizeClass} bg-[#0c101d] border border-amber-500/40 rounded-xl shadow-2xl shrink-0 overflow-hidden select-none group ${className}`}
      title={`${displayName} (${String(displayParty).toUpperCase()})`}
    >
      <img
        key={currentSrc}
        src={currentSrc}
        alt={displayName}
        className="w-full h-full object-cover rounded-md"
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={handleFallback}
      />
      
      {/* CAMADA / OVERLAY SVG INSTITUCIONAL DE GOLA DE TERNO COM GRAVATA (Apenas para avatares desenhados via DNA) */}
      {(size !== 'xs' && size !== 'sm' && dna && !currentSrc.startsWith('/photos/') && !photoUrl && !politician?.foto) && (
        <div className="absolute bottom-0 inset-x-0 h-8 sm:h-10 bg-gradient-to-t from-slate-950 via-slate-900/80 to-transparent flex items-end justify-center pb-0.5 pointer-events-none">
          <svg viewBox="0 0 100 30" className="w-full h-7 opacity-95">
            <path d="M 0 30 L 35 12 L 50 22 L 65 12 L 100 30 Z" fill={dna?.suitColor || '#1E293B'} />
            <polygon points="45,2 55,2 52,22 48,22" fill="#2563EB" />
            <polygon points="40,2 50,14 36,14" fill="#FFFFFF" />
            <polygon points="60,2 50,14 64,14" fill="#FFFFFF" />
          </svg>
        </div>
      )}

      {showOfficialBadge && (size === 'xl' || size === '2xl' || size === 'full') && (
        <span className="absolute top-2 right-2 z-10 bg-gradient-to-r from-amber-600 to-amber-500 border border-amber-300 text-slate-950 font-bold text-[10px] tracking-wider uppercase px-2 py-0.5 rounded-sm shadow-lg pointer-events-none">
          OFICIAL
        </span>
      )}
    </div>
  );
};
