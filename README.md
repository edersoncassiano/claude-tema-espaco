# Tema Espaço para o Claude Desktop

Um tema animado para a aba Code do Claude Desktop. O fundo é um céu estrelado com nebulosas
e um planeta com anel, e ele reage ao que o Claude está fazendo:

| Estado do Claude | O que o fundo faz |
| --- | --- |
| Parado | Estrelas piscam devagar e as nebulosas se movem lentamente |
| Trabalhando | Riscos de luz saem do centro, como uma dobra espacial, e as nebulosas brilham mais |
| Esperando você (permissão ou pergunta) | Um halo âmbar pulsa em volta do planeta |
| Terminou | Estrelas cadentes cruzam a tela por cerca de 6 segundos |

As cores do app também mudam para tons escuros de azul-violeta, e os painéis ficam foscos
sobre o fundo para o texto continuar legível.

*English: an animated space theme for the Claude Desktop Code tab. The starry backdrop warps
while Claude works, pulses an amber beacon while it waits for you, and sends shooting stars
across the screen when it finishes.*

## Instalação

Na linha de comando de uma sessão do Claude Code no terminal:

```
/plugin install tema-espaco --marketplace edersoncassiano/claude-tema-espaco
```

Responda `y` para adicionar o marketplace e escolha o escopo (o escopo de usuário vem
primeiro; Enter confirma).

Ou direto no shell:

```bash
claude plugin install tema-espaco --marketplace edersoncassiano/claude-tema-espaco
```

No Claude Desktop, onde `/plugin` não roda: clique no **+** ao lado da caixa de mensagem,
depois **Plugins**, **Add marketplace** com `edersoncassiano/claude-tema-espaco`, e então
**Add plugin**.

Instalado no escopo de usuário, o tema aparece nas sessões locais da aba Code do Claude
Desktop. O terminal não desenha temas.

## Uso

- `/espaco off` volta ao visual normal do app.
- `/espaco` liga o tema de novo.

Com "reduzir movimento" ativado no sistema, o fundo fica parado.

## Como funciona

É um mod do Claude Code (hooks module):

- `hooks/register.tsx` aplica o tema com `$.theme.set` no início da sessão, ouve o evento
  `session.state` (`busy`, `waiting`, `idle`) e escolhe qual versão da cena desenhar.
- `hooks/scene.ts` monta a cena em SVG puro com animações CSS, uma vez por carga.
- `hooks/make-colors.js` gera a paleta completa do app a partir de poucas cores.

## Licença

MIT. Veja [LICENSE](LICENSE).

`hooks/make-colors.js` e `hooks/make-colors.d.ts` vêm sem alterações da skill
`plugin-authoring` do Claude Code, que pede para copiá-los para dentro de cada mod. Eles
pertencem à Anthropic e não estão cobertos pela licença MIT deste repositório.
