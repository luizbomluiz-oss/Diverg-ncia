import React, { useState, useEffect } from 'react';
import { GameState } from '../types';
import { sound } from '../utils/audio';
import { 
  X, 
  Download, 
  Share2, 
  Award, 
  Copy, 
  Check, 
  BarChart2, 
  FileText, 
  Sparkles,
  RotateCcw,
  Send,
  MessageSquare
} from 'lucide-react';

interface MandateStatisticsModalProps {
  state: GameState;
  onClose: () => void;
  onRestart?: () => void;
  isEndGame?: boolean;
}

function formatIdeologia(ideologia?: string): string {
  if (!ideologia) return 'Centro';
  const map: Record<string, string> = {
    extrema_esquerda: 'Extrema-Esquerda',
    esquerda: 'Esquerda Trabalhista',
    social_democrata: 'Social-Democrata',
    centro: 'Centro Pragmático',
    direita: 'Direita Conservadora',
    liberal: 'Liberal Econômico',
    conservador: 'Conservador Patriota',
    extrema_direita: 'Extrema-Direita',
    ecologista: 'Ecologista / Verde',
    libertario: 'Libertário',
    socialista: 'Socialista',
    centrista: 'Centrista',
    nacionalista: 'Nacionalista',
    comunista: 'Comunista'
  };
  return map[ideologia] || ideologia.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

export const MandateStatisticsModal: React.FC<MandateStatisticsModalProps> = ({
  state,
  onClose,
  onRestart,
  isEndGame = false
}) => {
  const [activeTab, setActiveTab] = useState<'graficos' | 'card' | 'promessas'>('card');
  const [chartMetric, setChartMetric] = useState<'pib' | 'aprovacao' | 'inflacao'>('pib');
  const [copied, setCopied] = useState(false);
  const [cardDataUrl, setCardDataUrl] = useState<string | null>(null);
  const [isGeneratingCard, setIsGeneratingCard] = useState(true);

  const history = state.popularidade.historico || [];
  const res = state.resultadoFinal || {
    pontuacao: 500,
    tituloConquistado: state.statusJogo === 'impeachment' 
      ? 'Processo de Impeachment Aprovado' 
      : state.statusJogo === 'reeleito' 
      ? 'Reeleito com Sucesso' 
      : 'Fim de Mandato Presidencial',
    motivoFim: state.statusJogo === 'impeachment' 
      ? 'O Congresso Nacional aprovou o processo de Impeachment.' 
      : 'Mandato encerrado na República.',
    destaques: []
  };

  const appUrl = 'https://jogo-divergencia.vercel.app/';

  const shareText = `🇧🇷 Meu balanço presidencial em "Divergência - Simulador da República"!\n👤 Presidente(a): ${state.presidente.nome} ${state.presidente.sobrenome} (${state.presidente.partido})\n🏆 Resultado: ${res.tituloConquistado} (${res.pontuacao} pts)\n📈 PIB: ${state.economia.pibGrowth}% | Aprovação: ${state.popularidade.geral}%\n🎮 Governe você também o Brasil em:`;

  // Draw exportable JPEG Card on Canvas
  useEffect(() => {
    let isMounted = true;
    setIsGeneratingCard(true);

    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 675;
    const ctx = canvas.getContext('2d');

    if (!ctx) return;

    // Background Gradient
    const bgGradient = ctx.createLinearGradient(0, 0, 1200, 675);
    bgGradient.addColorStop(0, '#0f172a');
    bgGradient.addColorStop(0.5, '#020617');
    bgGradient.addColorStop(1, '#090d16');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, 1200, 675);

    // Decorative Gold Outer Frame
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 6;
    ctx.strokeRect(16, 16, 1168, 643);

    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2;
    ctx.strokeRect(22, 22, 1156, 631);

    // DRAW VECTOR BRAZILIAN FLAG BADGE
    ctx.save();
    // Green Shield
    ctx.fillStyle = '#059669';
    ctx.beginPath();
    ctx.roundRect(48, 42, 42, 42, 8);
    ctx.fill();
    // Yellow Diamond
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(69, 46);
    ctx.lineTo(85, 63);
    ctx.lineTo(69, 80);
    ctx.lineTo(53, 63);
    ctx.closePath();
    ctx.fill();
    // Blue Circle
    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath();
    ctx.arc(69, 63, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Title Text next to Vector Flag Badge
    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 30px serif';
    ctx.fillText('DIVERGÊNCIA', 102, 66);

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('SIMULADOR POLÍTICO & ECONÔMICO DA REPÚBLICA', 102, 88);

    // Right side App URL Badge
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(810, 48, 340, 36, 8);
    ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 13px monospace';
    ctx.fillText('jogo-divergencia.vercel.app', 822, 71);

    // Divider Line
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(48, 105);
    ctx.lineTo(1152, 105);
    ctx.stroke();

    // Left Column: President Details & Result (X: 48, Y: 120, W: 450, H: 495)
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(48, 120, 450, 495, 16);
    ctx.fill();
    ctx.strokeStyle = '#f59e0b40';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // President Profile Header inside Left Box
    const avatarX = 96;
    const avatarY = 162;
    const avatarR = 30;

    const tituloOficial = state.presidente.genero === 'feminino' ? 'PRESIDENTA' : 'PRESIDENTE';
    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText(tituloOficial, 140, 146);

    const nomeCompleto = `${state.presidente.nome} ${state.presidente.sobrenome}`.toUpperCase();
    let nameFontSize = 18;
    if (nomeCompleto.length > 25) nameFontSize = 13;
    else if (nomeCompleto.length > 18) nameFontSize = 15;

    ctx.fillStyle = '#f8fafc';
    ctx.font = `bold ${nameFontSize}px sans-serif`;

    // Measure & Truncate if overflowing
    const maxTextW = 330;
    let displayName = nomeCompleto;
    if (ctx.measureText(displayName).width > maxTextW) {
      while (displayName.length > 3 && ctx.measureText(displayName + '...').width > maxTextW) {
        displayName = displayName.slice(0, -1);
      }
      displayName += '...';
    }
    ctx.fillText(displayName, 140, 168);

    const ideologiaFormatada = formatIdeologia(state.presidente.ideologia);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '12px sans-serif';
    ctx.fillText(`Partido: ${state.presidente.partido}  •  ${ideologiaFormatada}`, 140, 188);

    // Result Badge Banner
    const isWin = state.statusJogo === 'reeleito' || state.statusJogo === 'vitoria';
    const isImp = state.statusJogo === 'impeachment';
    ctx.fillStyle = isImp ? '#881337' : isWin ? '#064e3b' : '#1e293b';
    ctx.beginPath();
    ctx.roundRect(72, 212, 402, 46, 10);
    ctx.fill();
    ctx.strokeStyle = isImp ? '#f43f5e' : isWin ? '#10b981' : '#f59e0b';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(res.tituloConquistado, 88, 241);

    // Score Circle/Badge Box
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.roundRect(72, 272, 402, 75, 12);
    ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '12px sans-serif';
    ctx.fillText('PONTUAÇÃO PRESIDENCIAL FINAL:', 88, 298);

    ctx.fillStyle = '#f59e0b';
    ctx.font = 'black 34px monospace';
    ctx.fillText(`${res.pontuacao} PTS`, 88, 334);

    // Key Highlights in Left Box
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '13.5px sans-serif';
    let lineY = 380;
    ctx.fillText(`• Meses de Governo: ${state.mes} meses`, 88, lineY);
    lineY += 26;
    ctx.fillText(`• Leis Aprovadas: ${(state.leis || []).filter(l => l.status === 'aprovada' || l.status === 'aguardando_sancao').length} leis`, 88, lineY);
    lineY += 26;
    ctx.fillText(`• Popularidade Final: ${state.popularidade.geral}%`, 88, lineY);
    lineY += 26;
    ctx.fillText(`• Inflação IPCA Final: ${state.economia.inflation}%`, 88, lineY);
    lineY += 26;
    ctx.fillText(`• PIB Final: ${state.economia.pibGrowth}%`, 88, lineY);

    // Right Column: Chart & Key Metrics (X: 520, Y: 120, W: 632, H: 495)
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(520, 120, 632, 495, 16);
    ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('TRAJETÓRIA DO PIB & APROVAÇÃO POPULAR', 544, 152);

    // Chart Box
    const chartX = 544;
    const chartY = 170;
    const chartW = 584;
    const chartH = 240;

    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.roundRect(chartX, chartY, chartW, chartH, 10);
    ctx.fill();
    ctx.strokeStyle = '#1e293b';
    ctx.stroke();

    // Chart Gridlines
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    for (let i = 1; i <= 4; i++) {
      const y = chartY + (chartH / 5) * i;
      ctx.beginPath();
      ctx.moveTo(chartX + 10, y);
      ctx.lineTo(chartX + chartW - 10, y);
      ctx.stroke();
    }

    // Plot History Data
    const dataPoints = history.length > 0 ? history : [
      { mes: 1, ano: 2023, pib: 1.5, aprovacao: 50, inflacao: 4.5 },
      { mes: state.mes, ano: state.ano, pib: state.economia?.pibGrowth ?? 2.3, aprovacao: state.popularidade?.geral ?? 50, inflacao: state.economia?.inflation ?? 4.2 }
    ];

    // Plot PIB (Blue Line)
    const maxPib = Math.max(6, ...dataPoints.map(d => d.pib || 0));
    const minPib = Math.min(-2, ...dataPoints.map(d => d.pib || 0));
    const pibRange = (maxPib - minPib) || 1;

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    dataPoints.forEach((pt, idx) => {
      const x = chartX + 20 + (idx / Math.max(1, dataPoints.length - 1)) * (chartW - 40);
      const val = pt.pib || 0;
      const y = chartY + chartH - 20 - ((val - minPib) / pibRange) * (chartH - 40);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Plot Approval (Amber Line)
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    dataPoints.forEach((pt, idx) => {
      const x = chartX + 20 + (idx / Math.max(1, dataPoints.length - 1)) * (chartW - 40);
      const val = pt.aprovacao || 50;
      const y = chartY + chartH - 20 - (val / 100) * (chartH - 40);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Chart Legend
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(554, 424, 16, 10);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '12px sans-serif';
    ctx.fillText('Crescimento do PIB (%)', 576, 433);

    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(720, 424, 16, 10);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '12px sans-serif';
    ctx.fillText('Aprovação Popular (%)', 742, 433);

    // Key Stats Grid below chart
    const statBoxY = 450;
    const statBoxW = 180;
    const statBoxH = 75;

    // Stat 1: PIB Final
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.roundRect(544, statBoxY, statBoxW, statBoxH, 8);
    ctx.fill();
    ctx.strokeStyle = '#1e293b';
    ctx.stroke();
    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px sans-serif';
    ctx.fillText('PIB FINAL', 556, statBoxY + 22);
    ctx.fillStyle = state.economia.pibGrowth >= 2 ? '#34d399' : '#f87171';
    ctx.font = 'bold 22px monospace';
    ctx.fillText(`${state.economia.pibGrowth}%`, 556, statBoxY + 54);

    // Stat 2: Inflação IPCA
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.roundRect(740, statBoxY, statBoxW, statBoxH, 8);
    ctx.fill();
    ctx.strokeStyle = '#1e293b';
    ctx.stroke();
    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px sans-serif';
    ctx.fillText('INFLAÇÃO IPCA', 752, statBoxY + 22);
    ctx.fillStyle = state.economia.inflation <= 5 ? '#34d399' : '#f87171';
    ctx.font = 'bold 22px monospace';
    ctx.fillText(`${state.economia.inflation}%`, 752, statBoxY + 54);

    // Stat 3: Aprovação
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.roundRect(936, statBoxY, statBoxW, statBoxH, 8);
    ctx.fill();
    ctx.strokeStyle = '#1e293b';
    ctx.stroke();
    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px sans-serif';
    ctx.fillText('APROVAÇÃO', 948, statBoxY + 22);
    const currentPop = state.popularidade?.geral ?? 50;
    ctx.fillStyle = currentPop >= 50 ? '#34d399' : '#fbbf24';
    ctx.font = 'bold 22px monospace';
    ctx.fillText(`${currentPop}%`, 948, statBoxY + 54);

    // Bottom Watermark Footer Line inside Canvas Right Column
    ctx.fillStyle = '#64748b';
    ctx.font = '12px monospace';
    ctx.fillText('DIVERGÊNCIA: SIMULADOR DA REPÚBLICA  •  jogo-divergencia.vercel.app', 544, 580);

    // Helper to finish card generation with or without avatar
    const finalizeCanvas = () => {
      if (isMounted) {
        setCardDataUrl(canvas.toDataURL('image/jpeg', 0.92));
        setIsGeneratingCard(false);
      }
    };

    // Draw Avatar photo or initials circle
    if (state.presidente.foto && typeof window !== 'undefined') {
      const avatarImg = new Image();
      avatarImg.crossOrigin = 'anonymous';
      avatarImg.src = state.presidente.foto;
      avatarImg.onload = () => {
        if (!isMounted) return;
        try {
          ctx.save();
          ctx.beginPath();
          ctx.arc(avatarX, avatarY, avatarR, 0, Math.PI * 2);
          ctx.closePath();
          ctx.clip();
          ctx.drawImage(avatarImg, avatarX - avatarR, avatarY - avatarR, avatarR * 2, avatarR * 2);
          ctx.restore();

          // Gold border around photo
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(avatarX, avatarY, avatarR, 0, Math.PI * 2);
          ctx.stroke();
        } catch (e) {
          // ignore CORS clip errors
        }
        finalizeCanvas();
      };
      avatarImg.onerror = () => {
        // Fallback Initials Circle
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(avatarX, avatarY, avatarR, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        ctx.fillStyle = '#f59e0b';
        ctx.font = 'bold 20px sans-serif';
        const inicial = (state.presidente.nome[0] || 'P') + (state.presidente.sobrenome[0] || '');
        ctx.fillText(inicial, avatarX - 12, avatarY + 7);

        finalizeCanvas();
      };
    } else {
      // Fallback Initials Circle
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(avatarX, avatarY, avatarR, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = '#f59e0b';
      ctx.font = 'bold 20px sans-serif';
      const inicial = (state.presidente.nome[0] || 'P') + (state.presidente.sobrenome[0] || '');
      ctx.fillText(inicial, avatarX - 12, avatarY + 7);

      finalizeCanvas();
    }

    return () => {
      isMounted = false;
    };
  }, [state, appUrl]);

  const handleDownloadJpeg = () => {
    if (!cardDataUrl) return;
    sound.playClick();
    const a = document.createElement('a');
    a.href = cardDataUrl;
    a.download = `desempenho-presidencial-${state.presidente.nome.toLowerCase().replace(/\s+/g, '-')}.jpg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleCopyLink = () => {
    sound.playClick();
    navigator.clipboard.writeText(`${shareText}\n${appUrl}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleShareWhatsApp = () => {
    sound.playClick();
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(`${shareText}\n${appUrl}`)}`;
    window.open(url, '_blank');
  };

  const handleShareTelegram = () => {
    sound.playClick();
    const url = `https://t.me/share/url?url=${encodeURIComponent(appUrl)}&text=${encodeURIComponent(shareText)}`;
    window.open(url, '_blank');
  };

  const handleShareTwitter = () => {
    sound.playClick();
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(appUrl)}`;
    window.open(url, '_blank');
  };

  const handleShareFacebook = () => {
    sound.playClick();
    const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(appUrl)}`;
    window.open(url, '_blank');
  };

  const handleShareLinkedIn = () => {
    sound.playClick();
    const url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(appUrl)}`;
    window.open(url, '_blank');
  };

  const handleShareReddit = () => {
    sound.playClick();
    const url = `https://www.reddit.com/submit?url=${encodeURIComponent(appUrl)}&title=${encodeURIComponent(shareText)}`;
    window.open(url, '_blank');
  };

  const handleNativeShare = async () => {
    sound.playClick();
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Divergência - Simulador da República',
          text: shareText,
          url: appUrl
        });
      } catch (err) {
        // user cancelled
      }
    } else {
      handleCopyLink();
    }
  };

  // Process data for interactive SVG chart
  const dataPoints = history.length > 0 ? history : [
    { mes: 1, ano: 2023, pib: 1.5, aprovacao: 50, inflacao: 4.5, rejeicao: 30 },
    { mes: state.mes, ano: state.ano, pib: state.economia?.pibGrowth ?? 2.3, aprovacao: state.popularidade?.geral ?? 50, inflacao: state.economia?.inflation ?? 4.2, rejeicao: state.popularidade?.rejeicao ?? 35 }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto font-sans">
      <div className="bg-slate-900 text-slate-100 rounded-2xl border border-amber-500/50 p-5 sm:p-7 max-w-4xl w-full shadow-2xl space-y-5 my-auto relative">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/40 flex items-center justify-center text-amber-400 text-xl font-bold">
              📊
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold font-cinzel text-slate-100">
                Balanço Histórico do Mandato Presidencial
              </h2>
              <p className="text-xs text-slate-400">
                Presidente {state.presidente.nome} {state.presidente.sobrenome} ({state.presidente.partido}) &bull; {state.mes} meses governados
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="p-2 rounded-full bg-slate-800 text-slate-400 hover:text-slate-100 hover:bg-slate-700 transition-colors cursor-pointer"
            title="Fechar"
          >
            <X size={20} />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
          <button
            onClick={() => {
              sound.playClick();
              setActiveTab('card');
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'card'
                ? 'bg-amber-500 text-slate-950 shadow-lg'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Share2 size={15} />
            <span>📸 Exportar Card & Redes Sociais</span>
          </button>

          <button
            onClick={() => {
              sound.playClick();
              setActiveTab('graficos');
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'graficos'
                ? 'bg-amber-500 text-slate-950 shadow-lg'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <BarChart2 size={15} />
            <span>📈 Gráficos de Evolução do País</span>
          </button>

          <button
            onClick={() => {
              sound.playClick();
              setActiveTab('promessas');
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'promessas'
                ? 'bg-amber-500 text-slate-950 shadow-lg'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <FileText size={15} />
            <span>📜 Resumo de Leis & Promessas</span>
          </button>
        </div>

        {/* TAB 1: SHARE CARD (JPEG GENERATOR & EXPANDED REDES SOCIAIS) */}
        {activeTab === 'card' && (
          <div className="space-y-4">
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col items-center justify-center space-y-3">
              <span className="text-xs text-amber-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles size={14} /> Infográfico Oficial da República Gerado Automaticamente
              </span>

              {/* Card Preview Container */}
              <div className="w-full max-w-2xl rounded-xl overflow-hidden border-2 border-amber-500/40 shadow-2xl bg-slate-950 relative aspect-[16/9] flex items-center justify-center">
                {isGeneratingCard || !cardDataUrl ? (
                  <div className="text-center space-y-2 p-6">
                    <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                    <span className="text-xs text-slate-400">Gerando Card de Desempenho em Alta Resolução...</span>
                  </div>
                ) : (
                  <img 
                    src={cardDataUrl} 
                    alt="Card de Desempenho Presidencial" 
                    className="w-full h-full object-contain"
                  />
                )}
              </div>

              <p className="text-[11px] text-slate-400 text-center max-w-lg">
                Baixe o card oficial em JPEG ou compartilhe o resultado da sua gestão diretamente nas redes sociais!
              </p>
            </div>

            {/* Action Share Buttons - Grid with expanded social platforms */}
            <div className="space-y-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Escolha a Rede Social para Compartilhar:
              </span>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  onClick={handleDownloadJpeg}
                  disabled={!cardDataUrl}
                  className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-md disabled:opacity-50"
                  title="Baixar imagem em alta resolução"
                >
                  <Download size={15} />
                  <span>Baixar JPEG</span>
                </button>

                <button
                  onClick={handleShareWhatsApp}
                  className="p-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-md"
                >
                  <MessageSquare size={15} />
                  <span>WhatsApp</span>
                </button>

                <button
                  onClick={handleShareTelegram}
                  className="p-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-md"
                >
                  <Send size={15} />
                  <span>Telegram</span>
                </button>

                <button
                  onClick={handleShareTwitter}
                  className="p-2.5 rounded-xl bg-sky-700 hover:bg-sky-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-md"
                >
                  <Share2 size={15} />
                  <span>X / Twitter</span>
                </button>

                <button
                  onClick={handleShareFacebook}
                  className="p-2.5 rounded-xl bg-blue-700 hover:bg-blue-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-md"
                >
                  <Share2 size={15} />
                  <span>Facebook</span>
                </button>

                <button
                  onClick={handleShareLinkedIn}
                  className="p-2.5 rounded-xl bg-indigo-700 hover:bg-indigo-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-md"
                >
                  <Share2 size={15} />
                  <span>LinkedIn</span>
                </button>

                <button
                  onClick={handleShareReddit}
                  className="p-2.5 rounded-xl bg-orange-700 hover:bg-orange-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-md"
                >
                  <Share2 size={15} />
                  <span>Reddit</span>
                </button>

                <button
                  onClick={handleCopyLink}
                  className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer border border-amber-500/30"
                >
                  {copied ? <Check size={15} className="text-emerald-400" /> : <Copy size={15} />}
                  <span>{copied ? 'Copiado!' : 'Copiar Texto + Link'}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: INTERACTIVE SVG CHARTS */}
        {activeTab === 'graficos' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between bg-slate-950 p-2 rounded-xl border border-slate-800">
              <span className="text-xs font-bold text-slate-400 px-2">Selecione o Indicador:</span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setChartMetric('pib')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    chartMetric === 'pib' ? 'bg-sky-500 text-slate-950' : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  📈 PIB (%)
                </button>
                <button
                  onClick={() => setChartMetric('aprovacao')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    chartMetric === 'aprovacao' ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  👥 Aprovação x Rejeição (%)
                </button>
                <button
                  onClick={() => setChartMetric('inflacao')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    chartMetric === 'inflacao' ? 'bg-rose-500 text-slate-950' : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  📉 Inflação IPCA (%)
                </button>
              </div>
            </div>

            {/* SVG Rendered Line Chart */}
            <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
                <span>Evolução Mês a Mês ({dataPoints.length} registros)</span>
                <span className="text-amber-400 font-bold">
                  {chartMetric === 'pib' ? 'Crescimento Anual do PIB' : chartMetric === 'aprovacao' ? 'Pesquisa de Opinião Pública' : 'IPCA Inflação'}
                </span>
              </div>

              <div className="h-56 w-full relative">
                <svg className="w-full h-full overflow-visible" viewBox="0 0 800 200" preserveAspectRatio="none">
                  {/* Horizontal Gridlines */}
                  <line x1="0" y1="20" x2="800" y2="20" stroke="#1e293b" strokeDasharray="4 4" />
                  <line x1="0" y1="60" x2="800" y2="60" stroke="#1e293b" strokeDasharray="4 4" />
                  <line x1="0" y1="100" x2="800" y2="100" stroke="#1e293b" strokeDasharray="4 4" />
                  <line x1="0" y1="140" x2="800" y2="140" stroke="#1e293b" strokeDasharray="4 4" />
                  <line x1="0" y1="180" x2="800" y2="180" stroke="#1e293b" strokeDasharray="4 4" />

                  {/* Chart Line Drawing */}
                  {chartMetric === 'pib' && (() => {
                    const vals = dataPoints.map(d => d.pib || 0);
                    const min = Math.min(-2, ...vals);
                    const max = Math.max(6, ...vals);
                    const range = (max - min) || 1;
                    const points = dataPoints.map((d, i) => {
                      const x = (i / Math.max(1, dataPoints.length - 1)) * 800;
                      const y = 180 - (((d.pib || 0) - min) / range) * 160;
                      return `${x},${y}`;
                    }).join(' ');

                    return (
                      <>
                        <polyline fill="none" stroke="#38bdf8" strokeWidth="3" points={points} />
                        {dataPoints.map((d, i) => {
                          const x = (i / Math.max(1, dataPoints.length - 1)) * 800;
                          const y = 180 - (((d.pib || 0) - min) / range) * 160;
                          return (
                            <circle key={i} cx={x} cy={y} r="4" fill="#38bdf8" className="hover:r-6 transition-all">
                              <title>Mês {d.mes}: PIB {d.pib}%</title>
                            </circle>
                          );
                        })}
                      </>
                    );
                  })()}

                  {chartMetric === 'aprovacao' && (() => {
                    const pointsAprov = dataPoints.map((d, i) => {
                      const x = (i / Math.max(1, dataPoints.length - 1)) * 800;
                      const y = 180 - ((d.aprovacao || 50) / 100) * 160;
                      return `${x},${y}`;
                    }).join(' ');

                    const pointsRej = dataPoints.map((d, i) => {
                      const x = (i / Math.max(1, dataPoints.length - 1)) * 800;
                      const y = 180 - ((d.rejeicao || 30) / 100) * 160;
                      return `${x},${y}`;
                    }).join(' ');

                    return (
                      <>
                        <polyline fill="none" stroke="#f59e0b" strokeWidth="3" points={pointsAprov} />
                        <polyline fill="none" stroke="#f43f5e" strokeWidth="2" strokeDasharray="3 3" points={pointsRej} />
                      </>
                    );
                  })()}

                  {chartMetric === 'inflacao' && (() => {
                    const vals = dataPoints.map(d => d.inflacao || 4);
                    const min = Math.min(1, ...vals);
                    const max = Math.max(12, ...vals);
                    const range = (max - min) || 1;
                    const points = dataPoints.map((d, i) => {
                      const x = (i / Math.max(1, dataPoints.length - 1)) * 800;
                      const y = 180 - (((d.inflacao || 4) - min) / range) * 160;
                      return `${x},${y}`;
                    }).join(' ');

                    return (
                      <>
                        <polyline fill="none" stroke="#f43f5e" strokeWidth="3" points={points} />
                        {dataPoints.map((d, i) => {
                          const x = (i / Math.max(1, dataPoints.length - 1)) * 800;
                          const y = 180 - (((d.inflacao || 4) - min) / range) * 160;
                          return (
                            <circle key={i} cx={x} cy={y} r="4" fill="#f43f5e">
                              <title>Mês {d.mes}: IPCA {d.inflacao}%</title>
                            </circle>
                          );
                        })}
                      </>
                    );
                  })()}
                </svg>
              </div>

              {/* Chart Stats Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-800 text-xs">
                <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">PIB Inicial x Final:</span>
                  <strong className="text-slate-100 font-mono">
                    {dataPoints[0]?.pib || 1.5}% &rarr; {state.economia?.pibGrowth ?? 2.3}%
                  </strong>
                </div>

                <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Aprovação Inicial x Final:</span>
                  <strong className="text-amber-300 font-mono">
                    {dataPoints[0]?.aprovacao || 50}% &rarr; {state.popularidade?.geral ?? 50}%
                  </strong>
                </div>

                <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Inflação IPCA Atual:</span>
                  <strong className="text-rose-300 font-mono">
                    {state.economia?.inflation ?? 4.2}% ao ano
                  </strong>
                </div>

                <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Saldo Orçamentário Final:</span>
                  <strong className="text-emerald-400 font-mono">
                    R$ {state.economia.superavitDeficit || 0} Bi
                  </strong>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PROMISES & LAWS SUMMARY */}
        {activeTab === 'promessas' && (
          <div className="space-y-4">
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
              <h3 className="text-xs font-bold uppercase text-amber-400 tracking-wider flex items-center gap-1.5">
                <Award size={15} /> Promessas de Campanha Eleitoral
              </h3>

              {(!state.promessas || state.promessas.length === 0) ? (
                <p className="text-xs text-slate-400 italic">Nenhuma promessa de campanha registrada neste mandato.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {state.promessas.map((p, idx) => (
                    <div 
                      key={idx} 
                      className={`p-3 rounded-lg border flex items-center justify-between ${
                        p.cumprida 
                          ? 'bg-emerald-950/40 border-emerald-800 text-emerald-200' 
                          : 'bg-rose-950/40 border-rose-800 text-rose-200'
                      }`}
                    >
                      <div>
                        <strong className="block text-slate-100 flex items-center gap-1.5">
                          {p.icone && <span>{p.icone}</span>}
                          {p.titulo}
                        </strong>
                        <span className="text-[10px] opacity-80">Meta: {p.alvoFormatado || p.alvo}</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        p.cumprida ? 'bg-emerald-800 text-emerald-100' : 'bg-rose-800 text-rose-100'
                      }`}>
                        {p.cumprida ? 'Cumprida ✓' : 'Não Cumprida ✗'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
              <h3 className="text-xs font-bold uppercase text-amber-400 tracking-wider flex items-center gap-1.5">
                <FileText size={15} /> Leis Aprovadas & Promulgadas no Congresso
              </h3>

              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1 text-xs">
                {(state.leis || []).filter(l => l.status === 'aprovada' || l.status === 'aguardando_sancao').map((lei, idx) => (
                  <div key={idx} className="p-2.5 rounded bg-slate-900 border border-slate-800 flex items-center justify-between">
                    <div>
                      <strong className="text-slate-100 font-serif">{lei.titulo}</strong>
                      <span className="text-[10px] text-slate-400 block">{lei.descricao}</span>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-emerald-950 border border-emerald-700 text-emerald-300 text-[10px] font-bold">
                      Aprovada
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Footer Buttons */}
        <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-3">
          {isEndGame && onRestart ? (
            <button
              onClick={() => {
                sound.playClick();
                onRestart();
              }}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs shadow-xl flex items-center gap-2 cursor-pointer transition-all active:scale-95"
            >
              <RotateCcw size={16} />
              <span>Iniciar Novo Mandato Presidencial</span>
            </button>
          ) : (
            <div className="text-xs text-slate-400">
              💡 Compartilhe suas conquistas nas redes para comparar seus números com outros presidentes.
            </div>
          )}

          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs cursor-pointer transition-all"
          >
            Fechar Janela
          </button>
        </div>

      </div>
    </div>
  );
};
