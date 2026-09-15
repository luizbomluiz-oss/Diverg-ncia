import React from 'react';
import { PoliticianDNA } from '../types';
import { getOpenPeepsAvatarUrl } from '../utils/portraitGenerator';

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
}) => {
  const sizeClass = size === 'full' ? 'w-full h-full' : (SIZE_CLASSES[size] || SIZE_CLASSES.md);
  
  const dna = propDna || politician?.dna;
  const seed = politician?.id || politician?.characterId || identifier || name || 'politico';
  const generatedUrl = getOpenPeepsAvatarUrl(seed, dna);
  const avatarUrl = fallbackSrc || politician?.foto || politician?.avatarUrl || generatedUrl;

  const handleFallback = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    if (e.currentTarget.src !== generatedUrl) {
      e.currentTarget.src = generatedUrl;
    } else {
      e.currentTarget.src = getOpenPeepsAvatarUrl('fallback_seed', dna);
    }
  };

  const displayName = name || politician?.name || politician?.nome || 'Retrato Oficial';
  const displayParty = partyId || politician?.partyId || politician?.partidoId || politician?.partido || 'BR';

  return (
    <div 
      className={`relative ${sizeClass} bg-[#0c101d] border border-amber-500/40 rounded-xl shadow-2xl shrink-0 overflow-hidden select-none group ${className}`}
      title={`${displayName} (${String(displayParty).toUpperCase()})`}
    >
      <img
        key={avatarUrl}
        src={avatarUrl}
        alt={displayName}
        className="w-full h-full object-cover rounded-md"
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={handleFallback}
      />
      
      {/* CAMADA / OVERLAY SVG INSTITUCIONAL DE GOLA DE TERNO COM GRAVATA */}
      {(size !== 'xs' && size !== 'sm') && (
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
