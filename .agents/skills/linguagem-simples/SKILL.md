---
name: "linguagem-simples"
description: "Use ao escrever ou revisar documentação, README, issue, PR, commit, comentário no GitHub ou resposta no chat, para o texto sair claro, coerente e sucinto."
---

# Linguagem simples

Escreva para uma pessoa que não acompanhou a tarefa e quer entender na primeira leitura. Use o idioma do leitor ou do projeto.

## Regras

1. A primeira frase diz o problema ou a resposta.
2. Use frases completas. Cada uma traz algo novo; se apagá-la não muda nada, apague.
3. Diga quem faz o quê, e em que condição.
4. Use palavras comuns. Não invente siglas nem nomes; explique os que forem necessários.
5. Ligue as ideias: diga o porquê, não só o quê.
6. Não repita o que o leitor já vê no diff, como a lista de arquivos alterados.
7. Não afirme o que não foi verificado. Se não souber o motivo ou a condição, pergunte ou diga que não sabe.

## Ordem por tipo de texto

| Texto | Ordem |
|---|---|
| PR e commit | problema, solução, detalhes necessários |
| Issue de bug | o que quebra, como reproduzir, o esperado |
| Chat e comentário | resposta, motivo se necessário |
| Tutorial | objetivo, pré-requisitos, passos |
| Decisão técnica | decisão, contexto, consequências |

Se o projeto tiver um modelo de PR, issue ou commit, siga o modelo e aplique as regras dentro dele.

## Evite

- Resumo, lista e conclusão dizendo a mesma coisa.
- Adjetivos sem prova: "robusto", "abrangente", "significativo".
- Aberturas vazias: "Vale ressaltar que".
- Títulos, negritos e bullets em excesso.
- Frases inteiras dentro de células de tabela.
- Checklist de autoavaliação com tudo marcado.
- Estilo telegráfico: "Login quebrado. Usuário afetado."

## Exemplos

### Frase

Antes: "Vale ressaltar que foi identificado um problema no fluxo de login, o qual acaba impactando a experiência do usuário."

Depois: "O login falha quando a senha tem acentos."

### Commit ou PR

Antes:

```text
Definir metodologia de custos e precificação para o acesso mensal

- plano.md: Nova seção 3.6 completa com 7 subseções e 7 tabelas
- Cotação 5,40; Markup 30% (fator 1,4286); Hora R$ 52,46

Critérios de aceite atendidos:
✅ Escopo definido
✅ Custos documentados
```

Depois:

```text
docs: define o preço do plano mensal

O plano mensal não tinha uma regra de preço. A seção 3.6 define três
faixas, calculadas pelo custo direto mais 30% de markup:
- Básico: R$ 1.171
- Pro: R$ 2.257
- Enterprise: R$ 4.429

Closes #10
```

### Documentação

Antes: "Esta seção estabelece a metodologia para classificar e atribuir os custos das ferramentas e serviços de fornecedores, distinguindo entre custos fixos, variáveis e mistos."

Depois: "Esta seção mostra como o custo de cada fornecedor entra no preço. Ele pode ser fixo, variar por cliente ou misturar os dois."

## Antes de enviar

Releia como quem chegou agora: dá para saber o que aconteceu e o que fazer só com a primeira frase e o que vem logo depois? Corte o que sobrar.
