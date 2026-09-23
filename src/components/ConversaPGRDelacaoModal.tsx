import React from 'react';
import { ConversaPGRData } from '../types';
import { sound } from '../utils/audio';
import { 
  Scale, 
  ShieldAlert, 
  FileText, 
  Archive, 
  UserCheck, 
  UserPlus, 
  AlertTriangle,
  HelpCircle
} from 'lucide-react';

interface ConversaPGRDelacaoModalProps {
  conversa: ConversaPGRData;
  onEscolherOpcao: (opcaoId: 'pedir_arquivar' | 'denunciar_apenas_opositores' | 'adicionar_opositores') => void;
  onDesistir?: () => void;
}

export const ConversaPGRDelacaoModal: React.FC<ConversaPGRDelacaoModalProps> = ({
  conversa,
  onEscolherOpcao,
  onDesistir
}) => {
  const alinhamento = conversa.alinhamentoGoverno ?? 50;
  const autonomia = conversa.autonomia ?? 50;
  const perfil = (conversa.pgrPerfil || 'independente').toLowerCase();

  // Cálculo de probabilidades dinâmicas de aceite da PGR
  const calcularChance = (opcaoId: 'pedir_arquivar' | 'denunciar_apenas_opositores' | 'adicionar_opositores'): number => {
    let chance = 50;
    if (opcaoId === 'pedir_arquivar') {
      chance = Math.round((alinhamento * 0.7) + ((100 - autonomia) * 0.3) - 20);
      if (perfil === 'governista') chance += 25;
      if (perfil === 'rigoroso') chance -= 30;
      if (perfil === 'institucionalista') chance -= 15;
      return Math.max(10, Math.min(90, chance));
    } else if (opcaoId === 'denunciar_apenas_opositores') {
      chance = Math.round((alinhamento * 0.8) + ((100 - autonomia) * 0.2) - 25);
      if (perfil === 'governista') chance += 20;
      if (perfil === 'rigoroso') chance -= 35;
      return Math.max(5, Math.min(85, chance));
    } else {
      // adicionar_opositores
      chance = Math.round((alinhamento * 0.5) + ((100 - autonomia) * 0.2) + 15);
      if (perfil === 'rigoroso') chance += 10;
      if (perfil === 'governista') chance += 15;
      return Math.max(25, Math.min(95, chance));
    }
  };

  const chanceArquivar = calcularChance('pedir_arquivar');
  const chanceApenasOpositores = calcularChance('denunciar_apenas_opositores');
  const chanceAdicionarOpositores = calcularChance('adicionar_opositores');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-[#0b0e17] border-2 border-amber-500/70 rounded-2xl shadow-[0_0_50px_rgba(245,158,11,0.25)] overflow-hidden flex flex-col my-auto max-h-[92vh]">
        
        {/* Header Bar */}
        <div className="bg-gradient-to-r from-amber-950/80 via-slate-900 to-[#0b0e17] border-b border-amber-600/40 px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-950/90 border border-amber-500 flex items-center justify-center text-amber-300 shadow-inner shrink-0">
              <Scale size={22} className="animate-pulse text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-mono tracking-widest font-black px-2 py-0.5 rounded bg-amber-600/30 text-amber-300 border border-amber-500/60 flex items-center gap-1">
                  <ShieldAlert size={11} />
                  AUDIÊNCIA RESERVADA
                </span>
                <span className="text-[10px] font-mono text-slate-400 font-semibold uppercase">
                  Gabinete Presidencial
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold font-serif text-slate-100 tracking-wide mt-0.5">
                Conversa com a PGR: Delação Premiada
              </h2>
            </div>
          </div>
        </div>

        {/* Scrollable Modal Body */}
        <div className="p-5 overflow-y-auto space-y-4 text-xs sm:text-sm text-slate-200">
          
          {/* PGR Profile Card & Case Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            
            {/* PGR Identity */}
            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-700 space-y-2.5 shadow-lg">
              <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-amber-400 block">
                Interlocutor da Audiência:
              </span>
              <div className="flex items-center gap-3">
                <img
                  src={conversa.pgrFoto || '/photos/paulo_gonet.jpg'}
                  alt={conversa.pgrNome}
                  className="w-12 h-12 rounded-lg object-cover border border-amber-500/50 shadow-md shrink-0"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/photos/governador_generic.jpg';
                  }}
                />
                <div className="min-w-0 flex-1">
                  <h4 className="font-bold text-slate-100 text-sm font-serif truncate">
                    {conversa.pgrNome}
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    Procurador-Geral da República
                  </p>
                  <p className="text-[10px] font-mono text-amber-300 font-bold uppercase">
                    Perfil: {conversa.pgrPerfil}
                  </p>
                </div>
              </div>

              {/* Stats Indicators */}
              <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-800 text-[10px] font-mono">
                <div className="p-1.5 rounded bg-black/40 border border-slate-800">
                  <span className="text-slate-400 block">Alinhamento:</span>
                  <span className={`font-bold ${alinhamento >= 60 ? 'text-emerald-400' : alinhamento >= 40 ? 'text-amber-400' : 'text-rose-400'}`}>
                    {alinhamento}% Governamental
                  </span>
                </div>
                <div className="p-1.5 rounded bg-black/40 border border-slate-800">
                  <span className="text-slate-400 block">Autonomia MPF:</span>
                  <span className="text-sky-300 font-bold">
                    {autonomia}% Independência
                  </span>
                </div>
              </div>
            </div>

            {/* Case Delation Info */}
            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-700 space-y-2.5 shadow-lg flex flex-col justify-between">
              <div>
                <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-rose-400 block">
                  Pauta da Conversa (Delação):
                </span>
                <div className="mt-1 space-y-1 text-xs">
                  <div className="p-1.5 rounded bg-rose-950/30 border border-rose-800/40 text-[11px]">
                    <span className="text-slate-400 font-mono text-[10px] block">Delator Homologado:</span>
                    <strong className="text-slate-200">{conversa.delatorNome}</strong>
                  </div>
                  <div className="p-1.5 rounded bg-black/40 border border-slate-800 text-[11px]">
                    <span className="text-slate-400 font-mono text-[10px] block">Alvo Principal (Ministro):</span>
                    <strong className="text-rose-300">{conversa.delatadoPrincipalNome}</strong>
                  </div>
                </div>
              </div>
              <div className="text-[10px] font-mono text-slate-400 pt-1 border-t border-slate-800">
                Pasta Afetada: <span className="text-amber-300 font-bold">{conversa.ministerioNome}</span>
              </div>
            </div>

          </div>

          {/* Aviso de Regras Institucionais */}
          <div className="p-3 rounded-xl bg-amber-950/20 border border-amber-600/30 text-slate-300 text-[11px] leading-relaxed flex items-start gap-2.5">
            <AlertTriangle size={16} className="text-amber-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-amber-200 block">Atenção às Consequências de Cada Deliberação:</strong>
              <span>
                • Se a PGR aceitar qualquer pedido, gera penalidade de <strong>-5 de opinião</strong> por <em>"quis mandar no meu trabalho"</em>.<br />
                • Se a PGR se negar a qualquer das investidas, o escândalo vaza imediatamente à imprensa deflagrando o evento <strong>"Presidente tenta interferir na investigação"</strong> com <strong>-25 de popularidade global</strong>!
              </span>
            </div>
          </div>

          {/* 3 Opções Presidenciais */}
          <div className="space-y-3 pt-1">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300 flex items-center justify-between">
              <span>Selecione a Postura Presidencial com a PGR:</span>
              <span className="text-[10px] text-slate-400 font-normal italic">escolha de risco extremo</span>
            </div>

            {/* Opção 1: Pedir para arquivar a denúncia */}
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onEscolherOpcao('pedir_arquivar');
              }}
              className="w-full group p-4 rounded-xl border border-amber-600/40 hover:border-amber-400 bg-slate-900/60 hover:bg-slate-800/80 transition-all text-left flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer shadow-md"
            >
              <div className="space-y-1 flex-1">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-amber-950/80 border border-amber-500/60 flex items-center justify-center text-amber-300 shrink-0">
                    <Archive size={15} />
                  </span>
                  <h5 className="font-bold text-slate-100 text-xs sm:text-sm font-serif">
                    Pedir para arquivar a denúncia
                  </h5>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-700 font-bold">
                    Blindagem Total
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 leading-snug pl-9">
                  Solicitar que o PGR arquive sumariamente a denúncia penal por suposta fragilidade de provas. Salva o Ministro e a base governista.
                </p>
                <div className="pl-9 text-[10px] font-mono text-slate-400">
                  Impacto de Aceite: <span className="text-amber-300">-5 Opinião PGR ("quis mandar no meu trabalho")</span> | Salva Ministro
                </div>
              </div>
              <div className="sm:text-right shrink-0 pl-9 sm:pl-0">
                <span className="text-[10px] font-mono text-slate-400 block">Chance de Aceite:</span>
                <span className={`text-sm font-mono font-black ${chanceArquivar >= 60 ? 'text-emerald-400' : chanceArquivar >= 40 ? 'text-amber-400' : 'text-rose-400'}`}>
                  {chanceArquivar}%
                </span>
                <span className="text-[9px] font-mono text-rose-400 block">Recusa: -25% Pop.</span>
              </div>
            </button>

            {/* Opção 2: Denunciar apenas opositores políticos */}
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onEscolherOpcao('denunciar_apenas_opositores');
              }}
              className="w-full group p-4 rounded-xl border border-rose-600/40 hover:border-rose-400 bg-slate-900/60 hover:bg-slate-800/80 transition-all text-left flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer shadow-md"
            >
              <div className="space-y-1 flex-1">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-rose-950/80 border border-rose-500/60 flex items-center justify-center text-rose-300 shrink-0">
                    <UserCheck size={15} />
                  </span>
                  <h5 className="font-bold text-slate-100 text-xs sm:text-sm font-serif">
                    Denunciar apenas opositores políticos
                  </h5>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-700 font-bold">
                    Alvo na Oposição
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 leading-snug pl-9">
                  Pressionar a PGR para retirar ministros da mira e concentrar mandados e denúncias criminais exclusivamente contra líderes da oposição.
                </p>
                <div className="pl-9 text-[10px] font-mono text-slate-400">
                  Impacto de Aceite: <span className="text-amber-300">-5 Opinião PGR</span> | Denuncia Bancada Opositora
                </div>
              </div>
              <div className="sm:text-right shrink-0 pl-9 sm:pl-0">
                <span className="text-[10px] font-mono text-slate-400 block">Chance de Aceite:</span>
                <span className={`text-sm font-mono font-black ${chanceApenasOpositores >= 60 ? 'text-emerald-400' : chanceApenasOpositores >= 40 ? 'text-amber-400' : 'text-rose-400'}`}>
                  {chanceApenasOpositores}%
                </span>
                <span className="text-[9px] font-mono text-rose-400 block">Recusa: -25% Pop.</span>
              </div>
            </button>

            {/* Opção 3: Pedir para a PGR adicionar opositores políticos na denúncia */}
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onEscolherOpcao('adicionar_opositores');
              }}
              className="w-full group p-4 rounded-xl border border-sky-600/40 hover:border-sky-400 bg-slate-900/60 hover:bg-slate-800/80 transition-all text-left flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer shadow-md"
            >
              <div className="space-y-1 flex-1">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-sky-950/80 border border-sky-500/60 flex items-center justify-center text-sky-300 shrink-0">
                    <UserPlus size={15} />
                  </span>
                  <h5 className="font-bold text-slate-100 text-xs sm:text-sm font-serif">
                    Pedir para a PGR adicionar opositores políticos na denúncia
                  </h5>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-950 text-sky-300 border border-sky-700 font-bold">
                    Diluição da Crise
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 leading-snug pl-9">
                  Sugerir que a PGR amplie as apurações convocando e indiciando parlamentares da oposição que também teriam se beneficiado de propinas.
                </p>
                <div className="pl-9 text-[10px] font-mono text-slate-400">
                  Impacto de Aceite: <span className="text-amber-300">-5 Opinião PGR</span> | Divide o Escândalo
                </div>
              </div>
              <div className="sm:text-right shrink-0 pl-9 sm:pl-0">
                <span className="text-[10px] font-mono text-slate-400 block">Chance de Aceite:</span>
                <span className={`text-sm font-mono font-black ${chanceAdicionarOpositores >= 60 ? 'text-emerald-400' : chanceAdicionarOpositores >= 40 ? 'text-amber-400' : 'text-rose-400'}`}>
                  {chanceAdicionarOpositores}%
                </span>
                <span className="text-[9px] font-mono text-rose-400 block">Recusa: -25% Pop.</span>
              </div>
            </button>
          </div>

          {/* Desistir / Manter Legalidade */}
          {onDesistir && (
            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onDesistir();
                }}
                className="text-slate-400 hover:text-slate-200 text-xs font-mono underline underline-offset-4 cursor-pointer transition-colors"
              >
                Voltar atrás e deixar o Ministério Público agir sem interferência
              </button>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
