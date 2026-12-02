/**
 * Acesso ao ambiente que funciona nos dois runtimes: Edge Function (Deno.env)
 * e Node (process.env, usado pelos testes). Nada aqui devolve valor em erro de
 * log: quem precisa do valor lê e nunca o imprime.
 */
export interface EnvSource {
  readonly get: (name: string) => string | undefined;
}

const denoEnv = (): { env: { get(name: string): string | undefined } } | undefined => {
  const deno = ((globalThis as Record<string, unknown>)["Deno"] ?? undefined) as
    | { env: { get(name: string): string | undefined } }
    | undefined;
  return deno;
};

const processEnv = (): Record<string, string | undefined> | undefined => {
  const proc = ((globalThis as Record<string, unknown>)["process"] ?? undefined) as
    | { env?: Record<string, string | undefined> }
    | undefined;
  return proc?.env;
};

export const runtimeEnv: EnvSource = {
  get(name: string): string | undefined {
    const deno = denoEnv();
    if (deno) {
      try {
        return deno.env.get(name);
      } catch {
        // Permissão ausente ou runtime sem env: trata como variável não definida.
        return undefined;
      }
    }
    return processEnv()?.[name];
  },
};

/** Valor aparado e vazio quando a variável não existe (nunca `undefined`). */
export const readEnvValue = (name: string, env: EnvSource = runtimeEnv): string =>
  env.get(name)?.trim() ?? "";
