import React, { useState } from 'react';
import { PoliticianDNA } from '../types';
import { PoliticianPortrait } from './PoliticianPortrait';

interface AvatarProps {
  src?: string;
  name: string;
  partyId?: string;
  identifier?: string | number;
  gender?: 'masculino' | 'feminino';
  dna?: PoliticianDNA;
  fallbackIcon?: string;
  className?: string;
  usePortraitFallback?: boolean;
}

export const Avatar: React.FC<AvatarProps> = ({
  src,
  name,
  partyId,
  identifier,
  gender,
  dna,
  fallbackIcon = '🏛️',
  className = 'w-11 h-11 rounded-xl',
  usePortraitFallback = true
}) => {
  const [imgError, setImgError] = useState(false);

  React.useEffect(() => {
    setImgError(false);
  }, [src]);

  const isGeneric = src === '/photos/governador_generic.jpg' || src === '/photos/prefeito_generic.jpg';
  const isUrl = src && (
    src.startsWith('http://') || 
    src.startsWith('https://') || 
    src.startsWith('/')
  ) && !isGeneric;

  // Se houver DNA explícito OU se for genérico OU se não for URL válida (ex: emoji '👨‍💼', '👩‍💼', undefined), e usePortraitFallback for true
  if (dna || isGeneric || (!isUrl && usePortraitFallback) || (imgError && usePortraitFallback)) {
    return (
      <PoliticianPortrait
        dna={dna}
        name={name}
        partyId={partyId}
        identifier={identifier}
        gender={gender}
        fallbackSrc={!imgError && isUrl ? src : undefined}
        className={className}
      />
    );
  }

  const getInitials = (str: string) => {
    if (!str) return '🏛️';
    const cleaned = str.replace(/^(Dr\.|Dra\.|Ministro|Min\.|Procurador|Proc\.|Desembargador|Des\.|Deputado|Deputados|Deputada|Dep\.|Senador|Senadora|Sen\.)\s*/i, '');
    const parts = cleaned.trim().split(' ').filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return parts[0] ? parts[0].substring(0, 2).toUpperCase() : '🏛️';
  };

  // If src is an emoji / non-URL string
  if (src && !isUrl) {
    return (
      <div className={`${className} bg-slate-900 border border-slate-700 text-slate-100 flex items-center justify-center shadow-inner shrink-0 text-xl select-none`}>
        {src}
      </div>
    );
  }

  if (!src || imgError || !isUrl) {
    const initials = getInitials(name);
    return (
      <div className={`${className} bg-gradient-to-br from-slate-800 to-slate-950 border border-slate-700 text-amber-400 font-bold font-mono flex items-center justify-center shadow-inner shrink-0 text-xs tracking-wider select-none`}>
        {initials.length <= 3 ? initials : fallbackIcon}
      </div>
    );
  }

  return (
    <div className={`${className} bg-slate-900 border border-slate-700 overflow-hidden shrink-0 shadow flex items-center justify-center`}>
      <img
        src={src}
        alt={name}
        className="w-full h-full object-cover"
        onError={() => setImgError(true)}
        referrerPolicy="no-referrer"
        loading="lazy"
      />
    </div>
  );
};



