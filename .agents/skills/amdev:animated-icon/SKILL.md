---
name: amdev:animated-icon
description: Em apps/pro, cuida de ícones com motion. (1) Sempre que uma tarefa adicionar, editar ou revisar um ícone (import de .svg de _assets/icons, <Image> de ícone, ícone num botão/link/menu de página nova, ícone vindo de protótipo Figma ou Pencil), verifica se esse ícone já existe animado no catálogo ANIMATED_ICONS e, se existir, usa <AnimatedIcon> em vez da imagem estática; se não existir, pergunta ao usuário se deve ganhar motion. (2) Transforma um ícone SVG estático em ícone animado (migra o .svg para .tsx inline, registra no catálogo, troca todos os usos e apaga o .svg) a partir de descrição da animação, velocidade, delay, trigger e loop/ciclo único. Use sempre que o usuário falar de ícone animado, motion/animação em ícone, "anima esse ícone", "esse ícone já tem animação?", trocar ícone estático por animado, ou quando você mesmo for colocar um ícone em qualquer componente de apps/pro — mesmo que o usuário não mencione animação.
---

# Ícones animados (apps/pro)

O catálogo vive em `apps/pro/src/shared/components/animated-icon/` (leia `animated-icon.tsx`, `types.ts` e `animated-icon-registry.ts` antes de mexer). Cada ícone é o desenho SVG inline mais a função que o anima; o componente `<AnimatedIcon name=… trigger=… />` decide quando tocar e respeita "pausar animações" e `prefers-reduced-motion`.

**Por que esta skill existe:** o mesmo ícone (a seta ←) já estava animado no botão Voltar do chat de contato, mas na seção de recomendados do projeto entrou como `.svg` estático, porque ninguém checou o catálogo. O ponto central é: **antes de usar qualquer ícone, descubra se ele já tem motion.**

## Fluxo 1 — Verificar o ícone (sempre que um ícone aparecer)

1. **Identifique o ícone.** Pelo nome do arquivo (`lucide-arrow-left.svg`, `solar-link.svg`), pelo nome no Figma/Pencil (`Icon/arrow-left`) ou pelo desenho. O nome da biblioteca (prefixo `lucide-`, `solar-`) é a chave mais confiável.
2. **Consulte o inventário** (script desta skill, rode da raiz do repositório):
   ```bash
   S=.agents/skills/amdev:animated-icon/scripts/icon-inventory.sh
   bash $S find arrow-left      # catálogo + .svgs que casam com o termo
   bash $S status               # todo .svg: ANIMADO ou estático, e nº de usos
   bash $S usages lucide-arrow-left.svg   # onde ele aparece (import, string, CSS)
   ```
3. **Confirme que é o mesmo ícone.** O nome basta quando é idêntico ao `.svg` de origem citado no comentário do catálogo (`/** Seta ← de lucide-arrow-left.svg */`). Se o nome não bate (renomeado no Figma, ícone sem prefixo de biblioteca), compare o `d` do `<path>` do SVG com o `<Graphic>` do catálogo. Se ainda houver dúvida, pergunte — trocar por um ícone parecido mas diferente é pior do que não trocar.
4. **Decida:**
   - **Existe animado → use-o sem perguntar** (veja "Como aplicar" abaixo) e avise no resumo. O usuário já decidiu isso ao animar o ícone da primeira vez; perguntar de novo é ruído.
   - **Não existe animado → pergunte** se deve ganhar motion (uma pergunta curta com as opções "Sim, animar" / "Não, manter estático"). Se sim, siga o Fluxo 2; se não, use o `.svg` como sempre e não pergunte de novo na mesma tarefa.
5. **Liste os outros usos estáticos** do mesmo ícone (`usages`). Troque só o arquivo que você está tocando; mencione os demais no resumo e ofereça migrá-los. Trocar telas que o usuário não pediu é escopo extra.

### Como aplicar um ícone que já existe animado
- `<AnimatedIcon name="arrow-left" sizePixels={16} trigger="parent" />` no lugar do `<Image src={…svg}>`; remova o import do `.svg` que ficou sem uso nesse arquivo.
- **Trigger:** copie o dos usos vizinhos do mesmo ícone (`grep -rn '<AnimatedIcon name="arrow-left"' apps/pro/src`). Sem referência: ícone dentro de botão/link/item de menu → `parent` (marque o hospedeiro com `data-animated-icon-host` se o pai direto não for o elemento interativo); ícone solto e decorativo → `hover`; ícone sem interação → mantenha estático (`trigger="controlled"` sem `isPlaying`).
- **Cor e tamanho:** os desenhos do catálogo são pretos (ou brancos, como `arrow-up-white`). Se o uso atual tinge o ícone por CSS/filtro/opacidade, passe `className` para o invólucro. Se a cor pedida não existe no catálogo, pergunte antes de criar variante.
- Interface sem texto: o ícone é `aria-hidden`; o rótulo acessível continua no botão (`aria-label` via `next-intl`).

## Fluxo 2 — Transformar um SVG estático em ícone animado

### 2.1 Colete os 5 parâmetros
| Parâmetro | O que vira no código |
|---|---|
| Descrição da animação | quais partes se mexem e como (`data-*` no SVG + chamadas `animate`) |
| Velocidade | duração, constante `ICON_<NOME>_SECONDS` |
| Delay | `delay` nas chamadas `animate`, constante `ICON_<NOME>_DELAY_SECONDS` |
| Trigger | prop `trigger` de cada uso: `auto`, `hover`, `parent`, `controlled`, `mount` |
| Loop ou ciclo único | `auto` repete; os outros tocam UM ciclo por ativação |

Se faltar algum, faça **uma única pergunta** só com o que falta, já com uma sugestão por item (ex.: `parent`, sem delay, ciclo único, velocidade normal) para o usuário só confirmar ou ajustar. Velocidade aceita preset ou segundos — veja `references/animation-recipes.md` (presets e receitas de código).

Limites do motor que você precisa explicar quando o pedido esbarrar neles:
- **Loop só existe com `trigger="auto"`.** "Loop enquanto o mouse está em cima" não é suportado: hover/parent/controlled tocam um ciclo por ativação. Ofereça `auto`, ciclo único, ou (se o usuário quiser mesmo) estender `useLoopingCycle` como tarefa à parte.
- **Trigger é do uso, não do ícone.** Ele fica na prop de cada `<AnimatedIcon>`; a definição do ícone só diz *como* animar.
- **`cycle` vs `state`:** se a animação volta ao repouso sozinha (puxa e solta, desenha, pisca) é `cycle`; se fica na pose enquanto o gatilho durar e volta ao sair (gira e segura) é `state`.

### 2.2 Implemente (siga as convenções de `apps/pro/AGENTS.md`)
1. **Confirme que não existe** (Fluxo 1, passos 1–3) e liste os usos: `bash $S usages <nome>.svg`. Procure também caminhos em string (`iconSrc="/icons/…"`), `public/`, CSS `url()`/`mask`.
2. **Crie `animated-icon/<nome>-icon.tsx`** (kebab-case, sem abreviações): converta o SVG para JSX (`class`→`className`, `stroke-width`→`strokeWidth`, `fill-rule`→`fillRule`…), com `ref`, `aria-hidden`, `width/height={sizePixels}` e o mesmo `viewBox`. Mantenha `black`/`white` fixos como os outros do catálogo. Marque as partes móveis com `data-*`. Comentário em português: `/** Desenho de lucide-xxx.svg inline; … */` — esse comentário é como o inventário reconhece a origem, então cite o nome exato do `.svg`.
3. **Escreva a animação** com `animate` do Framer Motion (nunca CSS `@keyframes`/`transition`: o botão global de pausar animações só enxerga o Framer — skill `amdev:shared-animation-values`). Reaproveite helpers existentes (`drawStrokes`, `fadeSequence`, `nudgeCycle`, `scribble-path`, `shuffle`) antes de escrever um novo.
4. **Constantes em `apps/pro/src/shared/animations.ts`**, no bloco de ícones animados, com comentário em português do *porquê* e das unidades (viewBox 24×24). Easing: `ICON_SOFT_EASING`. Antes de criar, procure valor equivalente já existente e reuse.
5. **Registre em `animated-icon-registry.ts`** (import + entrada em `ANIMATED_ICONS`; o nome da chave é kebab-case sem o prefixo da biblioteca).
6. **Migre todos os usos** do `.svg` para `<AnimatedIcon name=… trigger=…>`:
   - uso em JSX com `<Image>`/`<img>` → troque pelo componente;
   - uso em dado (ex.: `icon: whatsappIcon` em `contact-fields.ts`, `iconSrc` string) → faça o dado carregar o `AnimatedIconName` e quem renderiza usar `AnimatedIcon` (siga o padrão de `command-item.tsx`, que já aceita `icon` string/nome);
   - uso que não deve animar → `trigger="controlled"` sem `isPlaying` (renderiza estático);
   - se algum uso não puder virar componente sem refatoração grande (ex.: CSS `mask-image`), pare e pergunte em vez de duplicar o desenho.
7. **Apague o `.svg`** de `_assets/icons/` só quando `bash $S usages <nome>.svg` não devolver mais nada fora do catálogo. Duas cópias do mesmo desenho divergem em silêncio.
8. **Valide:** `npx pnpm --filter pro typecheck` e `npx pnpm --filter pro lint`. Não rode `next build` na pasta onde o usuário mantém o `next dev` (sobrescreve `.next` e derruba o servidor com 500). Se o servidor dev estiver rodando, descreva como conferir no navegador em vez de afirmar que "ficou bom" sem ver.

## Fluxo 3 — Protótipo (Figma / Pencil) ou página nova

- Para cada ícone do protótipo, rode o Fluxo 1. Em Figma use o nome da camada/componente (`get_design_context`); o Pencil (`ped.dev`) pode estar desconectado — se a ferramenta falhar, peça o nome dos ícones ou um print e siga com isso.
- Se o protótipo descreve movimento para o ícone (smart-animate, nota de comentário), use isso como a "descrição da animação" no Fluxo 2 e pergunte só os parâmetros que o protótipo não define.
- Página nova com botão de ícone que já existe animado: o botão usa `<AnimatedIcon>` com `trigger="parent"` desde a primeira versão, sem passar pelo `.svg`.

## Resumo final (formato fixo, curto)
- **Reutilizados:** ícone → local → trigger usado.
- **Perguntados:** ícone → resposta do usuário.
- **Criados:** ícone, arquivos tocados, constantes novas, `.svg` removido (sim/não e por quê).
- **Outros usos estáticos não tocados:** lista de arquivos, com oferta de migrar.
- **Validação:** o que rodou e o resultado real.
Nunca faça `git add`/commit/branch; o usuário cuida do Git.
