const MORSE_ALPHABET: Readonly<Record<string, string>> = {
  A: '.-',
  B: '-...',
  C: '-.-.',
  D: '-..',
  E: '.',
  F: '..-.',
  G: '--.',
  H: '....',
  I: '..',
  J: '.---',
  K: '-.-',
  L: '.-..',
  M: '--',
  N: '-.',
  O: '---',
  P: '.--.',
  Q: '--.-',
  R: '.-.',
  S: '...',
  T: '-',
  U: '..-',
  V: '...-',
  W: '.--',
  X: '-..-',
  Y: '-.--',
  Z: '--..',
  '0': '-----',
  '1': '.----',
  '2': '..---',
  '3': '...--',
  '4': '....-',
  '5': '.....',
  '6': '-....',
  '7': '--...',
  '8': '---..',
  '9': '----.',
};

const DOT_UNITS = 1;
const DASH_UNITS = 3;
const SYMBOL_GAP_UNITS = 1;
const LETTER_GAP_UNITS = 3;
const WORD_GAP_UNITS = 7;

/** Um trecho do sinal: aceso ou apagado, medido em unidades (a duração de um ponto). */
export type MorseSignal = { isOn: boolean; units: number };

export type MorseKeyframes = { opacity: number[]; times: number[]; durationSeconds: number };

/** Maiúsculas e sem acento (`você` → `VOCE`); o que não existe no alfabeto Morse é descartado. */
function normalizeMorseText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toUpperCase();
}

function encodeLetter(letter: string): MorseSignal[] {
  const symbols = [...(MORSE_ALPHABET[letter] ?? '')];
  return symbols.flatMap((symbol, index) => {
    const onSignal = { isOn: true, units: symbol === '.' ? DOT_UNITS : DASH_UNITS };
    return index === 0 ? [onSignal] : [{ isOn: false, units: SYMBOL_GAP_UNITS }, onSignal];
  });
}

function encodeWord(word: string): MorseSignal[] {
  const letters = [...word].map(encodeLetter).filter((signals) => signals.length > 0);
  return letters.flatMap((signals, index) =>
    index === 0 ? signals : [{ isOn: false, units: LETTER_GAP_UNITS }, ...signals],
  );
}

/**
 * Como trocar a frase do easter egg do hero: edite `pro.home.heroMorseMessage` em `messages/pt-BR.json` e em
 * `messages/en.json`. Vale A–Z e 0–9 (sem acento, `você` vira `VOCE`); pontuação é ignorada e o espaço separa
 * palavras. Cada letra leva em média ~0,9 s com a unidade de 0,1 s (`HERO_MORSE_UNIT_SECONDS`), então a frase
 * atual (31 caracteres) dura cerca de 25 s.
 *
 * Traduz o texto em sinais alternados aceso/apagado, começando e terminando acesos (sem silêncio nas pontas).
 * @example encodeMorseSignals('SOS') // ponto, ponto, ponto, pausa de letra, traço, traço, traço, ...
 */
export function encodeMorseSignals(text: string): MorseSignal[] {
  const words = normalizeMorseText(text)
    .split(/\s+/)
    .map(encodeWord)
    .filter((signals) => signals.length > 0);
  return words.flatMap((signals, index) =>
    index === 0 ? signals : [{ isOn: false, units: WORD_GAP_UNITS }, ...signals],
  );
}

/**
 * Transforma os sinais em keyframes de opacidade (0 ou 1) para UMA chamada de `animate`: cada mudança leva
 * `switchSeconds`, que precisa ser bem menor que uma unidade para o ponto continuar sendo um ponto.
 * @example buildMorseKeyframes(encodeMorseSignals('E'), 0.12, 0.02) // opacity: [0, 1, 1, 0]
 */
export function buildMorseKeyframes(
  signals: readonly MorseSignal[],
  unitSeconds: number,
  switchSeconds: number,
): MorseKeyframes {
  const points: Array<{ seconds: number; opacity: number }> = [];
  let cursorSeconds = 0;
  signals.forEach(({ isOn, units }) => {
    const endSeconds = cursorSeconds + units * unitSeconds;
    if (isOn) {
      points.push({ seconds: cursorSeconds, opacity: 0 }, { seconds: cursorSeconds + switchSeconds, opacity: 1 });
      points.push({ seconds: endSeconds, opacity: 1 }, { seconds: endSeconds + switchSeconds, opacity: 0 });
    }
    cursorSeconds = endSeconds;
  });
  const durationSeconds = points.length > 0 ? points[points.length - 1].seconds : 0;
  return {
    opacity: points.map(({ opacity }) => opacity),
    times: points.map(({ seconds }) => seconds / durationSeconds),
    durationSeconds,
  };
}
