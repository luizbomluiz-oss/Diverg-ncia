import React, { useState } from 'react';
import { GameState } from '../types';
import { sound } from '../utils/audio';
import { 
  getMunicipalityCashBi, 
  addMunicipalityCash, 
  getFederativeEntity, 
  formatMoedaBR 
} from '../utils/federativeFiscalLogic';
import { INDUSTRY_CATALOG_MAP } from '../data/industryCatalog';
import { decreaseOrCancelIndustryLevel, queueIndustryConstruction } from '../utils/industrySlotLogic';
import { 
  DollarSign, 
  TrendingUp, 
  Landmark, 
  Receipt, 
  Zap, 
  CheckCircle2, 
  Building2,
  HardHat,
  Plus,
  Minus,
  MapPin
} from 'lucide-react';

interface PrefeituraFinancasTabProps {
  state: GameState;
  onUpdateState: (newState: GameState) => void;
}

export const PrefeituraFinancasTab: React.FC<PrefeituraFinancasTabProps> = ({
  state,
  onUpdateState
}) => {
  const pref = state.jogadorPrefeito;
  const [feedback, setFeedback] = useState<string | null>(null);

  if (!pref) {
    return <div className="p-8 text-center text-slate-400 font-mono">Prefeito não inicializado.</div>;
  }

  const caixaBi = getMunicipalityCashBi(state, pref.municipioId, pref.uf);
  const ente = getFederativeEntity(state, pref.municipioId, 'municipio', pref.uf, pref.municipioNome);

  // Receitas e repasses calculados da economia municipal
  const arrecadacaoIPTUMi = Math.max(1, Math.round(ente.arrecadacaoPropria * 0.45 * 1000));
  const arrecadacaoISSMi = Math.max(1, Math.round(ente.arrecadacaoPropria * 0.55 * 1000));
  const repasseFPMMi = Math.max(1, Math.round(ente.repassesRecebidos * 1000));
  const receitaTotalBi = Math.max(0.001, ente.arrecadacaoPropria + ente.repassesRecebidos);
  const gastoPessoalPercentual = Number(Math.min(54, Math.max(46, (ente.despesasObrigatorias / receitaTotalBi) * 60)).toFixed(1));

  const realizarManobraFiscal = (tipo: 'refis_iptu' | 'sorteio_iss' | 'renegociacao_fornecedores') => {
    sound.playClick();
    const next = JSON.parse(JSON.stringify(state)) as GameState;

    if (tipo === 'refis_iptu') {
      addMunicipalityCash(next, pref.municipioId, 0.018, pref.uf);
      next.jogadorPrefeito!.aprovacaoLocal = Math.min(100, next.jogadorPrefeito!.aprovacaoLocal + 2);
      next.pontosPoder = (next.pontosPoder || 0) + 4;
      setFeedback('💰 Refis Municipal: Parcelamento extraordinário de IPTU com anistia de juros arrecadou R$ 18 Mi à vista (+4 ⚡ Pts).');
    } else if (tipo === 'sorteio_iss') {
      addMunicipalityCash(next, pref.municipioId, 0.012, pref.uf);
      next.jogadorPrefeito!.aprovacaoLocal = Math.min(100, next.jogadorPrefeito!.aprovacaoLocal + 3);
      next.pontosPoder = (next.pontosPoder || 0) + 5;
      setFeedback('🎟️ Campanha Nota Fiscal Cidadã: Prêmios mensais para munícipes que exigem nota de serviços impulsionaram o ISS (+R$ 12 Mi, +5 ⚡ Pts).');
    } else if (tipo === 'renegociacao_fornecedores') {
      addMunicipalityCash(next, pref.municipioId, 0.008, pref.uf);
      setFeedback('📋 Auditoria de Contratos: Repactuação de contratos de merenda e limpeza pública gerou economia de R$ 8 Mi.');
    }

    onUpdateState(next);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Header */}
      <div className="bg-[#0c101d] border border-slate-800 p-6 rounded-sm shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-sm">
            <DollarSign size={28} />
          </div>
          <div>
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400">
              Secretaria Municipal de Finanças & Receita
            </div>
            <h1 className="text-xl sm:text-2xl font-black font-serif text-slate-100">
              Finanças & Arrecadação de {pref.municipioNome}
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Controle a arrecadação própria de IPTU e ISS, fiscalize repasses de FPM e mantenha os gastos com a folha de servidores dentro do limite da LRF (54%).
            </p>
          </div>
        </div>

        <div className="bg-[#060911] border border-slate-800 px-4 py-2.5 rounded text-xs font-mono">
          <span className="text-slate-400">Caixa Livre da Prefeitura:</span>
          <span className="font-bold text-emerald-400 text-base ml-2">{formatMoedaBR(caixaBi)}</span>
        </div>
      </div>

      {feedback && (
        <div className="p-3 bg-cyan-950/50 border border-cyan-500/40 text-cyan-200 text-xs font-mono rounded flex items-center justify-between">
          <span>{feedback}</span>
          <button onClick={() => setFeedback(null)} className="text-slate-400 hover:text-white text-xs px-2">×</button>
        </div>
      )}

      {/* Indicadores de Arrecadação Municipal */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#0c101d] border border-slate-800 p-4 rounded-sm">
          <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Arrecadação de IPTU</div>
          <div className="text-xl font-black font-mono text-emerald-400 mt-1">R$ {arrecadacaoIPTUMi} Mi</div>
          <div className="text-[10px] font-mono text-slate-500 mt-1">Imposto Predial e Territorial</div>
        </div>

        <div className="bg-[#0c101d] border border-slate-800 p-4 rounded-sm">
          <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Arrecadação de ISS</div>
          <div className="text-xl font-black font-mono text-cyan-400 mt-1">R$ {arrecadacaoISSMi} Mi</div>
          <div className="text-[10px] font-mono text-slate-500 mt-1">Imposto Sobre Serviços</div>
        </div>

        <div className="bg-[#0c101d] border border-slate-800 p-4 rounded-sm">
          <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Repasse FPM (União)</div>
          <div className="text-xl font-black font-mono text-amber-400 mt-1">R$ {repasseFPMMi} Mi</div>
          <div className="text-[10px] font-mono text-slate-500 mt-1">Fundo de Participação dos Municípios</div>
        </div>

        <div className="bg-[#0c101d] border border-slate-800 p-4 rounded-sm">
          <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Gastos com Pessoal (LRF)</div>
          <div className="text-xl font-black font-mono text-slate-100 mt-1">{gastoPessoalPercentual}%</div>
          <div className="text-[10px] font-mono text-emerald-400 mt-1">Limite Máximo: 54%</div>
        </div>
      </div>

      {/* Ações de Gestão Fiscal e Caixa */}
      <div className="bg-[#0c101d] border border-slate-800 p-5 rounded-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <Zap size={14} className="text-emerald-400" /> Medidas Extraordinárias de Receita Municipal
          </span>
          <span className="text-xs font-mono text-slate-500">
            Ações de execução imediata
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-[#060911] border border-slate-800 rounded space-y-2 flex flex-col justify-between">
            <div className="space-y-1">
              <div className="text-xs font-bold text-slate-200">💰 Refis da Cidade (IPTU e Taxas)</div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Descontos de até 80% em juros de mora para contribuintes quitarem débitos tributários atrasados.
              </p>
            </div>
            <button
              onClick={() => realizarManobraFiscal('refis_iptu')}
              className="w-full py-1.5 bg-emerald-700 hover:bg-emerald-600 text-slate-950 font-mono font-bold text-xs uppercase rounded transition-all cursor-pointer"
            >
              Arrecadar R$ 18 Mi
            </button>
          </div>

          <div className="p-4 bg-[#060911] border border-slate-800 rounded space-y-2 flex flex-col justify-between">
            <div className="space-y-1">
              <div className="text-xs font-bold text-slate-200">🎟️ Programa Nota Premiada (ISS)</div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Sorteio de prêmios em dinheiro para quem pede nota fiscal em oficinas, clínicas e serviços.
              </p>
            </div>
            <button
              onClick={() => realizarManobraFiscal('sorteio_iss')}
              className="w-full py-1.5 bg-cyan-700 hover:bg-cyan-600 text-slate-950 font-mono font-bold text-xs uppercase rounded transition-all cursor-pointer"
            >
              Arrecadar R$ 12 Mi
            </button>
          </div>

          <div className="p-4 bg-[#060911] border border-slate-800 rounded space-y-2 flex flex-col justify-between">
            <div className="space-y-1">
              <div className="text-xs font-bold text-slate-200">📋 Repactuação de Contratos</div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Renegociação de valores de locação de prédios públicos e contratos de terceirização.
              </p>
            </div>
            <button
              onClick={() => realizarManobraFiscal('renegociacao_fornecedores')}
              className="w-full py-1.5 bg-amber-700 hover:bg-amber-600 text-slate-950 font-mono font-bold text-xs uppercase rounded transition-all cursor-pointer"
            >
              Economizar R$ 8 Mi
            </button>
          </div>
        </div>
      </div>

      {/* Fila de Obras e Construções Municipais */}
      {(() => {
        const obrasMunicipais = (state.construcoesEmAndamento || []).filter(
          o => (o.municipioId === pref.municipioId || o.nomeMunicipio === pref.municipioNome)
        );

        return (
          <div className="bg-[#0c101d] border border-slate-800 p-5 rounded-sm space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 flex-wrap gap-2">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded bg-emerald-950 border border-emerald-600/40 text-emerald-400">
                  <HardHat size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider font-mono">
                    🏘️ Fila de Obras da Cidade ({pref.municipioNome})
                  </h3>
                  <p className="text-xs text-slate-400">
                    Obras e ampliações locais no território municipal.
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded bg-emerald-950 border border-emerald-600/50 text-emerald-300 font-mono text-xs font-bold">
                {obrasMunicipais.length} obras na cidade
              </span>
            </div>

            {obrasMunicipais.length === 0 ? (
              <div className="p-6 text-center bg-[#060911] border border-dashed border-slate-800 rounded space-y-2">
                <p className="text-xs text-slate-400 font-mono">
                  Nenhuma obra em andamento em {pref.municipioNome}.
                </p>
                <p className="text-[11px] text-slate-500">
                  Utilize o Painel do Município no Mapa ou o Funil de Construção para autorizar licitações municipais.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {obrasMunicipais.map(obra => {
                  const ind = INDUSTRY_CATALOG_MAP[obra.tipoIndustriaId];
                  const tempoTotal = ind?.tempoConstrucao || 4;
                  const progresso = Math.max(0, Math.min(100, Math.round(((tempoTotal - obra.mesesRestantes) / tempoTotal) * 100)));
                  const custoMi = (obra.custoManutencaoMensal > 1_000_000
                    ? obra.custoManutencaoMensal / 1_000_000
                    : obra.custoManutencaoMensal * 1000).toFixed(0);

                  const esfera = obra.esfera || (obra.financiamento === 'local' ? 'municipal' : 'federal');

                  return (
                    <div
                      key={obra.id}
                      className={`p-3 bg-[#060911] border rounded space-y-2 relative ${
                        esfera === 'municipal' ? 'border-emerald-500/40' : esfera === 'estadual' ? 'border-sky-500/40' : 'border-amber-500/40'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="text-xs font-bold text-slate-100">
                            {obra.nomeIndustria || ind?.nome}
                          </h4>
                          <span className={`text-[10px] font-mono font-bold block mt-0.5 ${
                            esfera === 'municipal' ? 'text-emerald-400' : esfera === 'estadual' ? 'text-sky-400' : 'text-amber-400'
                          }`}>
                            {esfera === 'municipal' ? '🏘️ Financiamento Municipal' : esfera === 'estadual' ? '🏢 Obra Estadual' : '🏛️ PAC Federal'}
                          </span>
                        </div>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-950 text-slate-300 border border-slate-700 font-bold whitespace-nowrap">
                          {obra.mesesRestantes}m restantes
                        </span>
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px] font-mono text-slate-400">
                          <span>{obra.status === 'em_obras' ? '⚡ Em Execução' : '⏳ Na Fila'}</span>
                          <strong className="text-emerald-400">{progresso}%</strong>
                        </div>
                        <div className="w-full bg-slate-900 h-1.5 rounded overflow-hidden border border-slate-800">
                          <div className="bg-emerald-400 h-full transition-all" style={{ width: `${progresso}%` }} />
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-[10px] font-mono pt-1 border-t border-slate-800">
                        <span className="text-slate-400">R$ {custoMi} Mi/mês</span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            title="Diminuir nível ou cancelar obra"
                            onClick={() => {
                              sound.playClick();
                              const res = decreaseOrCancelIndustryLevel(state, obra.municipioId);
                              if (res.success) onUpdateState(res.updatedState);
                            }}
                            className="w-5 h-5 rounded bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-700/60 font-black flex items-center justify-center cursor-pointer active:scale-95"
                          >
                            <Minus size={11} />
                          </button>
                          <span className="text-slate-300 font-bold px-1">
                            Nível {obra.nivel || 1}
                          </span>
                          <button
                            type="button"
                            title="Aumentar +1 Nível"
                            onClick={() => {
                              sound.playClick();
                              const res = queueIndustryConstruction(state, {
                                uf: obra.uf,
                                microrregiaoId: obra.microrregiaoId,
                                municipioId: obra.municipioId,
                                tipoIndustriaId: obra.tipoIndustriaId,
                                nomeMunicipio: obra.nomeMunicipio,
                                microrregiaoNome: obra.microrregiaoNome,
                                esfera: 'municipal'
                              });
                              if (res.success) onUpdateState(res.updatedState);
                            }}
                            className="w-5 h-5 rounded bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border border-emerald-700/60 font-black flex items-center justify-center cursor-pointer active:scale-95"
                          >
                            <Plus size={11} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })()}
    </div>
  );
};
