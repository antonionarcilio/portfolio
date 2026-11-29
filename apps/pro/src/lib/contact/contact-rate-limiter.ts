import 'server-only';

import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

/** Devolve `true` quando o endereço ainda pode enviar (ou quando o Upstash está indisponível e a política libera). */
export type ContactRateLimiter = (clientAddress: string) => Promise<boolean>;

type UpstashCredentials = { url: string; token: string };

/**
 * Uma política por rota: o `prefix` separa os contadores no Redis. `whenUnavailable` diz o que fazer se o Upstash der
 * erro: `allow` (a rota tem outra barreira contra robôs) ou `deny` (o limite é a única barreira da rota).
 */
export type RateLimitPolicy = {
  prefix: string;
  maximumRequests: number;
  window: Parameters<typeof Ratelimit.slidingWindow>[1];
  whenUnavailable: 'allow' | 'deny';
};

/**
 * Envio da mensagem: 3 a cada 10 minutos por IP. Com o Upstash fora do ar libera: o Turnstile (barreira contra robôs
 * desta rota, fail-closed) continua valendo, e recusar aqui derrubaria o formulário inteiro.
 */
export const CONTACT_SUBMISSION_POLICY: RateLimitPolicy = {
  prefix: 'contact-form',
  maximumRequests: 3,
  window: '10 m',
  whenUnavailable: 'allow',
};

/**
 * Checagem de e-mail no meio do chat: mais folgada que o envio (o visitante pode corrigir o e-mail algumas
 * vezes), mas limitada para a rota não virar um verificador gratuito de e-mails descartáveis. Aqui o limite é a única
 * barreira (sem Turnstile), então com o Upstash fora do ar nega: o chat trata 429 como "sem checagem" e segue, e o
 * envio final confere o e-mail de novo no servidor.
 */
export const EMAIL_CHECK_POLICY: RateLimitPolicy = {
  prefix: 'contact-email-check',
  maximumRequests: 15,
  window: '10 m',
  whenUnavailable: 'deny',
};

/**
 * Limite por IP (janela deslizante) guardado no Upstash Redis — serverless não compartilha memória
 * entre instâncias, então um contador local não serviria.
 * @example const isAllowed = createContactRateLimiter({ url, token }, CONTACT_SUBMISSION_POLICY); await isAllowed(ip);
 */
export function createContactRateLimiter(
  { url, token }: UpstashCredentials,
  { prefix, maximumRequests, window, whenUnavailable }: RateLimitPolicy,
): ContactRateLimiter {
  const limiter = new Ratelimit({
    redis: new Redis({ url, token }),
    limiter: Ratelimit.slidingWindow(maximumRequests, window),
    prefix,
  });
  return async (clientAddress) => {
    try {
      return (await limiter.limit(clientAddress)).success;
    } catch (error) {
      // Upstash fora do ar, banco apagado ou token inválido. O que fazer é da política da rota (ver `whenUnavailable`);
      // lentidão (>5 s) o próprio Ratelimit já libera. O evento serve para alerta: quem lê os logs vê que o limite parou.
      const reason = error instanceof Error ? error.message : 'unknown';
      console.error(
        JSON.stringify({
          scope: 'contact',
          event: 'rate_limit_unavailable',
          policy: prefix,
          action: whenUnavailable,
          reason,
        }),
      );
      return whenUnavailable === 'allow';
    }
  };
}
