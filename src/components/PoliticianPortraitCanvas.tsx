import React, { useEffect, useRef, useState, useMemo } from 'react';
import { 
  PoliticianDNA, 
  getDeterministicDNA,
  getPortraitLayers
} from '../utils/portraitGenerator';

export interface PoliticianPortraitCanvasProps {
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

export const PoliticianPortraitCanvas: React.FC<PoliticianPortraitCanvasProps> = ({
  dna: providedDna,
  name,
  partyId,
  identifier,
  gender,
  age,
  size = 'md',
  className = '',
  showPin = true,
  showOfficialBadge = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // Deriva o DNA visual garantindo determinismo
  const dna: PoliticianDNA = useMemo(() => {
    if (providedDna) return providedDna;
    const idSeed = identifier || name || 'politico_oficial';
    return getDeterministicDNA(idSeed, name, partyId, gender, age);
  }, [providedDna, identifier, name, partyId, gender, age]);

  const seed = useMemo(() => {
    return String(name || identifier || 'politico_oficial');
  }, [name, identifier]);

  const layers = useMemo(() => {
    return getPortraitLayers(dna, seed);
  }, [dna, seed]);

  // Renderização em tempo real via HTML5 Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 400;
    const height = 500;
    canvas.width = width;
    canvas.height = height;

    // Limpa o canvas com fundo escuro de gabinete
    ctx.clearRect(0, 0, width, height);

    const faceImg = new Image();
    faceImg.crossOrigin = 'anonymous';
    faceImg.src = layers.baseFaceUrl;

    faceImg.onload = () => {
      // 1. Desenha a base facial com iluminação de estúdio profissional
      ctx.save();
      ctx.filter = 'contrast(1.08) brightness(1.02) saturate(1.05)';
      ctx.drawImage(faceImg, 0, 0, width, height);
      ctx.restore();

      // 2. Filtro sutil de vinheta para efeito de retrato oficial de gabinete
      ctx.save();
      const gradient = ctx.createRadialGradient(width / 2, height / 2, height * 0.3, width / 2, height / 2, height * 0.7);
      gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0.45)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();

      setIsLoaded(true);
    };

    faceImg.onerror = () => {
      setIsLoaded(true);
    };
  }, [layers, dna.eyewear]);

  const sizeClass = size === 'full' ? 'w-full h-full' : (SIZE_CLASSES[size] || SIZE_CLASSES.md);

  return (
    <div 
      className={`relative ${sizeClass} bg-gradient-to-b from-slate-900 via-[#0f172a] to-[#080c14] border-2 border-amber-500/60 rounded-xl p-1 shadow-2xl shrink-0 overflow-hidden select-none group ${className}`}
      title={name ? `${name} (${partyId ? partyId.toUpperCase() : 'BR'})` : undefined}
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full object-cover rounded-lg transform transition-transform duration-500 group-hover:scale-105"
      />

      {/* Selo Oficial de Gabinete */}
      {showOfficialBadge && (size === 'xl' || size === '2xl' || size === 'full') && (
        <span className="absolute top-2 right-2 z-10 bg-gradient-to-r from-amber-600 to-amber-500 border border-amber-300 text-slate-950 font-bold text-[10px] tracking-wider uppercase px-2 py-0.5 rounded-sm shadow-lg pointer-events-none">
          OFICIAL
        </span>
      )}

      {/* Pin de Partido / Estado */}
      {showPin && dna.pinBadge && partyId && (
        <div className="absolute bottom-2 left-2 z-10 pointer-events-none flex items-center gap-1 bg-slate-950/80 px-2 py-0.5 rounded border border-amber-500/40 backdrop-blur-sm">
          <span 
            className="inline-block w-2 h-2 rounded-full bg-amber-400 shadow-sm animate-pulse"
            title={partyId.toUpperCase()} 
          />
          <span className="text-[9px] font-mono font-bold text-amber-300 uppercase">
            {partyId}
          </span>
        </div>
      )}
    </div>
  );
};
