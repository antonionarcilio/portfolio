import 'server-only';

import { z } from 'zod';

const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

/** Acima disso a Cloudflare conta como indisponível: a rota não fica pendurada esperando. */
const SITEVERIFY_TIMEOUT_MILLISECONDS = 5_000;

const siteverifyResponseSchema = z.object({ success: z.boolean() });

/**
 * `verified`: token válido. `rejected`: a Cloudflare recusou o token (robô, vencido, já usado). `unavailable`: não deu
 * para perguntar à Cloudflare (rede, demora, erro 5xx ou resposta inesperada) — o envio é barrado do mesmo jeito, mas
 * com outro código e outro log, para não confundir uma queda da Cloudflare com um robô.
 */
export type TurnstileVerdict = 'verified' | 'rejected' | 'unavailable';

export type VerifyTurnstileToken = (token: string, clientAddress: string | null) => Promise<TurnstileVerdict>;

async function askCloudflare(body: URLSearchParams): Promise<TurnstileVerdict> {
  const response = await fetch(SITEVERIFY_URL, {
    method: 'POST',
    body,
    signal: AbortSignal.timeout(SITEVERIFY_TIMEOUT_MILLISECONDS),
  });
  if (!response.ok) return 'unavailable';
  const parsed = siteverifyResponseSchema.safeParse(await response.json());
  if (!parsed.success) return 'unavailable';
  return parsed.data.success ? 'verified' : 'rejected';
}

/**
 * Cria o verificador do token do Turnstile (a prova que o servidor tem de que o desafio foi resolvido).
 * @example const verify = createTurnstileVerifier(secret); await verify(token, ip); // 'verified'
 */
export function createTurnstileVerifier(secretKey: string): VerifyTurnstileToken {
  return async (token, clientAddress) => {
    const body = new URLSearchParams({ secret: secretKey, response: token });
    if (clientAddress) body.set('remoteip', clientAddress);
    return askCloudflare(body).catch((): TurnstileVerdict => 'unavailable');
  };
}
