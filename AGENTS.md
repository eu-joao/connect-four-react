# Instruções para agentes

## Orientações gerais

- Antes de alterar arquivos, consulte este documento, `CONTRIBUTING.md`, a documentação relevante e os templates em `.github/`.
- Siga as convenções específicas deste repositório; elas prevalecem sobre exemplos genéricos das skills.
- Use as skills em `.agents/skills/` quando a tarefa corresponder à descrição de cada uma.
- As skills compartilhadas têm como fonte de verdade o repositório [eu-joao/devops](https://github.com/eu-joao/devops/tree/main/.agents/skills). Trate as cópias locais como versões sincronizadas: não faça alterações específicas nelas sem também atualizar a fonte compartilhada.
- Não presuma comandos, scripts, ferramentas ou verificações que não estejam documentados no projeto.
- Não publique alterações, crie commits, faça push ou abra PR sem solicitação explícita do usuário.

## Skills disponíveis

- [criar-issue](.agents/skills/criar-issue/SKILL.md): criar ou redigir issues seguindo os templates e convenções do repositório.
- [commit-push-pr](.agents/skills/commit-push-pr/SKILL.md): organizar commits, publicar branches e abrir PRs conforme o fluxo documentado.
- [estilo-de-contribuicao](.agents/skills/estilo-de-contribuicao/SKILL.md): redigir descrições de PR e mensagens de contribuição.
- [revisar-pr](.agents/skills/revisar-pr/SKILL.md): revisar PRs de forma técnica e somente de leitura.
- [validar-e-acompanhar-ci](.agents/skills/validar-e-acompanhar-ci/SKILL.md): selecionar validações adequadas e acompanhar os checks de CI.
