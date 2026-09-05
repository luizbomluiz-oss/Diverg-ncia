# Directivas de Engenharia & Prevenção de Regressões

Para evitar a ocorrência de erros recorrentes à medida que a aplicação evolui, todas as modificações no projeto devem seguir rigorosamente as seguintes regras e protocolos:

## 1. Integridade dos Ativos e Fotos de Figuras Públicas
- **Armazenamento Local:** Todas as fotos oficiais de autoridades (STF, PGR, Governadores, Suplentes) devem estar armazenadas localmente em `public/photos/` em formato JPEG/PNG válido.
- **Mapeamento Explicito:** O dicionário `EXPLICIT_PORTRAITS` em `src/utils/politicianApi.ts` e `governorApi.ts` deve apontar obrigatoriamente para as rotas locais (`/photos/<autoridade>.jpg`).
- **Validação de Ativos:** Nunca utilizar URLs de banco de imagens genéricos (*Unsplash*, *UI Avatars*) para figuras públicas reais.

## 2. Sanitização de Estado e Compatibilidade de Saves (`localStorage`)
- **Prevenção de Dados Obsoletos:** Sempre que a estrutura ou os ativos de um personagem mudarem, o utilitário `src/utils/storage.ts` deve conter um gancho de sanitização (`sanitizeGameState`) ao carregar e salvar partidas.
- **Isolamento de Estado:** Atributos estáticos de cadastro (como fotos e biografias) devem ser derivados ou normalizados em tempo de execução para evitar que um *game save* desatualizado sobreponha correções de código.

## 3. Verificação em 2 Etapas (Build & Lint)
- **Validação de Tipagem:** Nenhuma alteração pode ser finalizada sem a aprovação do `lint_applet` (`tsc --noEmit`).
- **Compilação Zerada:** Executar sempre `compile_applet` para assegurar que a versão de produção está construindo sem advertências fatais.

## 4. Arquitetura e Separação de Responsabilidades
- `src/types.ts`: Contratos de interface e tipos globais imutáveis.
- `src/data/`: Bancos de dados estáticos e cenários iniciais.
- `src/utils/`: Lógica de simulação, motores de cálculo e sanitização.
- `src/components/`: Interface do usuário desacoplada de regras de negócio.
