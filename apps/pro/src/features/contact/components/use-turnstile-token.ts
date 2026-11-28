'use client';

import { useCallback, useEffect, useState } from 'react';

import type { SubmitStatus } from '../engine/use-conversation';

type TurnstileToken = {
  token: string;
  setToken: (token: string) => void;
  /** Muda quando o token é descartado (envio que falhou, saída da revisão): como `key` do widget, força um desafio novo. */
  widgetKey: number;
  /** O widget não conseguiu gerar o token (não carregou, deu erro ou não respondeu a tempo); ver `TurnstileChallenge`. */
  isUnavailable: boolean;
  markUnavailable: () => void;
};

const isFailure = (status: SubmitStatus): boolean => status !== 'idle' && status !== 'submitting';

/**
 * Token do Turnstile da revisão. Descartado (e o widget recriado) quando:
 * - um envio falha: o servidor consome o token na verificação, ele vale uma vez;
 * - o visitante sai da revisão (`isActive` falso): o widget desmonta, o `onExpire` (~5 min) deixa de disparar
 *   e um token guardado poderia voltar vencido.
 * Um widget novo começa sem o aviso de indisponível; um token que chega depois do aviso também o desfaz.
 * @example const turnstile = useTurnstileToken(conversation.submitStatus, isReview);
 */
export function useTurnstileToken(submitStatus: SubmitStatus, isActive: boolean): TurnstileToken {
  const [token, setTokenState] = useState('');
  const [widgetKey, setWidgetKey] = useState(0);
  const [isUnavailable, setIsUnavailable] = useState(false);

  useEffect(() => {
    if (isActive && !isFailure(submitStatus)) return;
    setTokenState('');
    setIsUnavailable(false);
    setWidgetKey((current) => current + 1);
  }, [submitStatus, isActive]);

  const setToken = useCallback((next: string) => {
    setTokenState(next);
    if (next) setIsUnavailable(false);
  }, []);
  const markUnavailable = useCallback(() => setIsUnavailable(true), []);

  return { token, setToken, widgetKey, isUnavailable, markUnavailable };
}
