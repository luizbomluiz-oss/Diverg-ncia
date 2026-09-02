const fs = require('fs');
let content = fs.readFileSync('src/components/GabineteTab.tsx', 'utf8');

const promisesSection = `
      {/* Promessas de Governo */}
      {state.promessas && state.promessas.length > 0 && (
        <div className="bg-slate-900 rounded-xl border border-slate-800 p-5 shadow-sm">
          <h2 className="text-sm font-bold text-slate-100 uppercase tracking-wider mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
            Metas do Plano de Governo
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {state.promessas.map(promessa => {
              // Calculate progress based on type
              let progress = 0;
              let currentValText = '';
              let targetValText = '';
              
              if (promessa.tipo === 'pib') {
                progress = Math.min(100, Math.max(0, (state.economia.pibGrowth / promessa.alvo) * 100));
                currentValText = \`\${state.economia.pibGrowth.toFixed(1)}%\`;
                targetValText = \`\${promessa.alvo.toFixed(1)}%\`;
              } else if (promessa.tipo === 'desemprego') {
                progress = Math.min(100, Math.max(0, ((20 - state.economia.unemployment) / (20 - promessa.alvo)) * 100));
                currentValText = \`\${state.economia.unemployment.toFixed(1)}%\`;
                targetValText = \`\${promessa.alvo.toFixed(1)}%\`;
              } else if (promessa.tipo === 'inflacao') {
                progress = Math.min(100, Math.max(0, ((15 - state.economia.inflation) / (15 - promessa.alvo)) * 100));
                currentValText = \`\${state.economia.inflation.toFixed(1)}%\`;
                targetValText = \`\${promessa.alvo.toFixed(1)}%\`;
              } else if (promessa.tipo === 'superavit') {
                progress = Math.min(100, Math.max(0, (state.economia.superavitDeficit / promessa.alvo) * 100));
                currentValText = \`R$ \${state.economia.superavitDeficit} Bi\`;
                targetValText = \`R$ \${promessa.alvo} Bi\`;
              } else if (promessa.tipo === 'popularidade') {
                progress = Math.min(100, Math.max(0, (state.popularidade.geral / promessa.alvo) * 100));
                currentValText = \`\${Math.round(state.popularidade.geral)}%\`;
                targetValText = \`\${promessa.alvo}%\`;
              } else if (promessa.tipo === 'orcamento_livre') {
                progress = Math.min(100, Math.max(0, (state.economia.orcamentoLivre / promessa.alvo) * 100));
                currentValText = \`R$ \${Math.round(state.economia.orcamentoLivre)} Bi\`;
                targetValText = \`R$ \${promessa.alvo} Bi\`;
              } else if (promessa.tipo === 'governabilidade') {
                progress = Math.min(100, Math.max(0, (state.congresso.governabilidade / promessa.alvo) * 100));
                currentValText = \`\${Math.round(state.congresso.governabilidade)}%\`;
                targetValText = \`\${promessa.alvo}%\`;
              }

              const isSuccess = progress >= 100;

              return (
                <div key={promessa.id} className="bg-slate-950 p-3 rounded-lg border border-slate-800 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between mb-1">
                      <strong className="text-xs text-slate-200">{promessa.titulo}</strong>
                      {isSuccess ? (
                        <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/50 px-1.5 py-0.5 rounded">CUMPRIDA</span>
                      ) : (
                        <span className="text-[10px] text-amber-400 font-mono">{Math.round(progress)}%</span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-500 mb-3 line-clamp-2">{promessa.descricao}</p>
                  </div>
                  
                  <div>
                    <div className="w-full bg-slate-800 rounded-full h-1.5 mb-1.5 overflow-hidden">
                      <div 
                        className={\`h-1.5 rounded-full transition-all \${isSuccess ? 'bg-emerald-500' : 'bg-indigo-500'}\`} 
                        style={{ width: \`\${progress}%\` }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-[9px] font-mono">
                      <span className="text-slate-400">Atual: {currentValText}</span>
                      <span className="text-slate-500">Alvo: {targetValText}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
`;

content = content.replace(/<\/div>\n      <\/div>\n\n      \{\/\* Main Grid \*\/\}/, '</div>\n      </div>\n' + promisesSection + '\n      {/* Main Grid */}');

fs.writeFileSync('src/components/GabineteTab.tsx', content);
