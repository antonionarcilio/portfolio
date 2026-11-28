/**
 * Cor do filamento aceso (`--color-bulb-on`): é o estado inicial do `core`, igual ao da imagem. É atributo e não
 * `style` de propósito: o Framer escreve a cor animada em outro lugar, e um `style` inline venceria e a congelaria.
 */
const LIT_COLOR = '#ff7c00';

/** Desfoque do halo, em unidades do viewBox (~400 de largura): o brilho se espalha pouco, só junto ao filamento. */
const GLOW_BLUR_UNITS = 1.2;

type NeonGlowFilterProps = { id: string };

/**
 * Filtro de desfoque do halo, para ficar dentro do `<defs>` do <svg>. O `id` é por camada: duas ilustrações na mesma
 * página não podem repetir o mesmo id.
 * @example <defs><NeonGlowFilter id="hero-idea-glow" /></defs>
 */
export function NeonGlowFilter({ id }: NeonGlowFilterProps) {
  return (
    <filter id={id} x="-200%" y="-200%" width="500%" height="500%">
      <feGaussianBlur stdDeviation={GLOW_BLUR_UNITS} />
    </filter>
  );
}

type NeonFilamentProps = {
  /** Nome da lâmpada: é o `data-bulb` que `animateBulbLevels` e companhia usam para achá-la. */
  bulb: string;
  /** O `d` do contorno do filamento, copiado do SVG da ilustração. */
  outline: string;
  /** O `id` do `NeonGlowFilter` desta camada. */
  glowFilterId: string;
};

/**
 * Uma lâmpada: o `core` (o filamento, que começa laranja como na imagem, por cima dela e no mesmo lugar, e depois vai
 * ao preto e volta ao laranja) e o `halo` (o mesmo contorno, laranja e desfocado, que só aparece enquanto ela acende).
 * O contorno fino do `core` esconde a franja do filamento da imagem por baixo.
 * @example <NeonFilament bulb="lamp" outline={LAMP_FILAMENT_PATH} glowFilterId="criteria-lamp-glow" />
 */
export function NeonFilament({ bulb, outline, glowFilterId }: NeonFilamentProps) {
  return (
    <g data-bulb={bulb}>
      <path
        data-part="halo"
        d={outline}
        className="fill-bulb-on stroke-bulb-on"
        strokeWidth={2}
        filter={`url(#${glowFilterId})`}
        style={{ opacity: 0 }}
      />
      <path data-part="core" d={outline} fill={LIT_COLOR} stroke={LIT_COLOR} strokeWidth={0.5} />
    </g>
  );
}
