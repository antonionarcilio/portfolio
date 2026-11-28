# Receitas de animação e presets

Leia ao implementar o Fluxo 2. Todos os valores vão para `apps/pro/src/shared/animations.ts` como constantes nomeadas (`ICON_<NOME>_SECONDS`…), nunca números soltos no `.tsx`.

## Presets de velocidade (duração de um ciclo)
Alinhados aos ícones atuais (nudge 0,7 s; link 0,9 s; stroke 0,8 s; close 0,5 s).
| Preset | Segundos |
|---|---|
| rápido | 0,4 |
| normal | 0,7 |
| lento | 1,2 |
O usuário também pode dar segundos exatos. Delay é sempre em segundos (0 = sem delay). Se a animação tem várias partes em sequência, a velocidade vale para cada parte e o *stagger* entre elas é uma constante própria.

## Descrição → código (todas com `animate` escopado ao `<svg>`)
| Descrição | Receita |
|---|---|
| desloca e volta ("empurra") | `animate('[data-x]', { x: [0, UNIDADES, 0] }, { duration, ease: ICON_SOFT_EASING })` — modelo: `nudge-icons.tsx` |
| gira | `{ rotate: [0, graus, 0] }` com `transformOrigin`/`transformBox: 'fill-box'` no elemento; para segurar a pose, use `kind: 'state'` — modelo: `arrow-up-right-icon.tsx` |
| desenha o traço | `drawStrokes(animate, seletores, { drawSeconds, staggerSeconds })` (`pathLength` 0→1) — modelo: `undo-icon.tsx` |
| pisca / acende em ordem | `fadeSequence(animate, seletores, stagger)` — modelo: `sun-icon.tsx` |
| partes se afastam e voltam | um `animate` por parte, em `Promise.all` — modelo: `link-icon.tsx` |
| pulsa (escala) | `{ scale: [1, 1.15, 1] }` com `transformBox: 'fill-box'` e `transformOrigin: 'center'` |
| sobe e balança (vapor) | ver `tea-cup-icon.tsx` |

## Cuidados
- `playCycle` precisa devolver uma `Promise` que resolve só quando TUDO terminou (`Promise.all`); o `useLoopingCycle` usa isso para repetir ou terminar.
- O ciclo termina na pose de repouso: o ícone parado sempre aparece completo e igual ao `.svg` original.
- Um ciclo que resolve em menos de 50 ms (`ICON_CYCLE_MINIMUM_MILLISECONDS`) é tratado como pausado e encerra o loop.
- Delay num ícone em loop (`auto`) se repete a cada ciclo. Se o usuário quer atraso só na primeira vez, avise que isso não é suportado hoje.
- `prefers-reduced-motion` e "pausar animações" já são tratados por `AnimatedIcon`; não reimplemente.
- Não use a Web Animations API como o ícone `meditation-round` (exceção histórica): fica fora do botão global de pausa.
