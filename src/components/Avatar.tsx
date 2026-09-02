import React, { useState } from 'react';

interface AvatarProps {
  src?: string;
  name: string;
  fallbackIcon?: string;
  className?: string;
}

export const Avatar: React.FC<AvatarProps> = ({
  src,
  name,
  fallbackIcon = '🏛️',
  className = 'w-11 h-11 rounded-xl'
}) => {
  const [imgError, setImgError] = useState(false);

  React.useEffect(() => {
    setImgError(false);
  }, [src]);

  const isUrl = src && (src.startsWith('http://') || src.startsWith('https://') || src.startsWith('/'));

  const getInitials = (str: string) => {
    if (!str) return '🏛️';
    const cleaned = str.replace(/^(Dr\.|Dra\.|Ministro|Min\.|Procurador|Proc\.|Desembargador|Des\.|Deputado|Deputados|Deputada|Dep\.|Senador|Senadora|Sen\.)\s*/i, '');
    const parts = cleaned.trim().split(' ').filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return parts[0] ? parts[0].substring(0, 2).toUpperCase() : '🏛️';
  };

  // If src is an emoji / non-URL string (e.g. '🏛️', '🌟', '💼', '🎓', '👤')
  if (src && !isUrl) {
    return (
      <div className={`${className} bg-slate-900 border border-amber-500/40 text-slate-100 flex items-center justify-center shadow-inner shrink-0 text-xl select-none`}>
        {src}
      </div>
    );
  }

  if (!src || imgError || !isUrl) {
    const initials = getInitials(name);
    return (
      <div className={`${className} bg-gradient-to-br from-slate-800 to-slate-950 border border-amber-500/40 text-amber-400 font-bold font-mono flex items-center justify-center shadow-inner shrink-0 text-xs tracking-wider select-none`}>
        {initials.length <= 3 ? initials : fallbackIcon}
      </div>
    );
  }

  return (
    <div className={`${className} bg-slate-900 border border-amber-500/40 overflow-hidden shrink-0 shadow flex items-center justify-center`}>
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


