'use client';

import { Turnstile } from '@marsidev/react-turnstile';
import { useCallback, useEffect, useRef } from 'react';

/**
 * Quanto esperar pelo token antes de avisar que a verificação não carregou. Em geral ele chega em ~1 s; se a
 * Cloudflare pedir interação, a espera para (o visitante está resolvendo o desafio).
 */
const TOKEN_WAIT_MILLISECONDS = 10_000;

type TurnstileChallengeProps = {
  siteKey: string;
  onTokenChange: (token: string) => void;
  /** O token não veio: script bloqueado (bloqueador de anúncios, rede), erro do widget ou demora acima do limite. */
  onUnavailable: () => void;
};

/** Dispara `onUnavailable` se nada parar a espera em `TOKEN_WAIT_MILLISECONDS`; devolve a função que para. */
function useTokenWait(onUnavailable: () => void): () => void {
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    timerRef.current = setTimeout(onUnavailable, TOKEN_WAIT_MILLISECONDS);
    return () => clearTimeout(timerRef.current);
  }, [onUnavailable]);
  return useCallback(() => clearTimeout(timerRef.current), []);
}

/**
 * Widget do Cloudflare Turnstile na revisão do chat. `interaction-only`: invisível, só aparece quando a
 * Cloudflare exige interação. O token expira em ~5 min e vale uma vez — limpo em `onExpire`/`onError`, e o
 * widget é recriado (via `key`) depois de um envio que falhou (ver `useTurnstileToken`). Sem token (script
 * bloqueado, erro, navegador sem suporte ou demora), avisa por `onUnavailable` em vez de deixar o botão travado em
 * silêncio.
 * @example <TurnstileChallenge key={turnstile.widgetKey} siteKey={siteKey} onTokenChange={turnstile.setToken} onUnavailable={turnstile.markUnavailable} />
 */
export function TurnstileChallenge({ siteKey, onTokenChange, onUnavailable }: TurnstileChallengeProps) {
  const stopWaiting = useTokenWait(onUnavailable);
  const fail = () => {
    stopWaiting();
    onTokenChange('');
    onUnavailable();
  };

  return (
    <Turnstile
      siteKey={siteKey}
      options={{ appearance: 'interaction-only', size: 'flexible' }}
      scriptOptions={{ onError: fail }}
      onSuccess={(token) => {
        stopWaiting();
        onTokenChange(token);
      }}
      onBeforeInteractive={stopWaiting}
      onExpire={() => onTokenChange('')}
      onError={fail}
      onUnsupported={fail}
    />
  );
}
