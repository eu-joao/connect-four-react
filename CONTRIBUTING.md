# Contribuindo

## Estratégia de branches

Adotamos Trunk-Based Development:

- `main` é a única branch permanente e deve permanecer funcional.
- Crie branches curtas e descritivas para cada alteração, sempre a partir de `main`, sem exigir número de issue.
- Use prefixos como `feat/`, `fix/`, `refactor/`, `test/`, `docs/` e `chore/`.
- Abra PRs diretamente para `main` e aguarde os checks e a revisão humana antes do merge.
- Faça merge assim que a alteração estiver pronta e exclua a branch após o merge.
- Evite branches de integração ou desenvolvimento de longa duração.
- Não crie tags manualmente. O release-please abre o PR de release e cria a tag ao fazer o merge.

## Commits

Use Conventional Commits, em português e no imperativo. Tipos comuns: `feat`, `fix`, `docs`, `refactor`, `test` e `chore`.

## Releases

As versões e o changelog são gerados pelo release-please a partir dos Conventional Commits na `main`. A automação abre um PR de release com a nova versão e o changelog. Faça o merge quando a versão estiver pronta; a tag e o GitHub Release são criados na sequência.

O workflow reutilizável fica no repositório `eu-joao/devops`. Aqui ficam apenas o chamador e os arquivos de configuração.

Não edite `version.txt`, `CHANGELOG.md` nem `.release-please-manifest.json` à mão. As seções do changelog estão em `release-please-config.json`: `feat` em Adicionado, `fix` em Corrigido e `docs` em Documentação.

## Pull requests

Direcione os PRs para `main`. Descreva objetivamente o que mudou e informe a issue relacionada quando existir. Use o template do repositório.

- Cada PR deve tratar de uma alteração coesa e revisável.
- Mantenha o diff limitado ao necessário para atender ao escopo da issue ou solicitação.
- Não inclua reformatações, reorganizações ou melhorias não relacionadas sem necessidade explícita.
- Não faça merge sem revisão humana.

## Triagem de issues

Use a matriz de Eisenhower para avaliar a importância e a urgência de cada issue. Atribua um único label de prioridade:

- `P1` (`#DC4C3E`) — Q1: importante e urgente; fazer agora.
- `P2` (`#C77100`) — Q2: importante, mas não urgente; planejar.
- `P3` (`#4180FF`) — Q3: urgente, mas não importante; delegar.
- `P4` (`#999999`) — Q4: nem importante nem urgente; reconsiderar ou eliminar.

Combine o label de prioridade com os labels de tipo disponíveis no repositório, como `bug`, `enhancement` ou `documentation`. Não invente labels que não existam.
