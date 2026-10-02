export type AyoProviderName = "openai" | "groq";

export interface AyoProvider {
  name: AyoProviderName;
  apiKey: string;
  endpoint: string;
  model: string;
  supportsStoreFlag: boolean;
}

export interface ProviderRequestOptions {
  instructions: string;
  maxOutputTokens: number;
  schema: Record<string, unknown>;
  schemaName: string;
}

export type ProviderFailureKind =
  | "timeout"
  | "network"
  | "rate_limited"
  | "auth"
  | "not_found"
  | "server_error"
  | "client_error"
  | "empty_output"
  | "malformed_output"
  | "schema_invalid";

export interface ProviderFailure {
  provider: AyoProviderName;
  kind: ProviderFailureKind;
  status: number | null;
  code: string | null;
  retryAfter: string | null;
}

export interface ProviderSuccess<T> {
  ok: true;
  provider: AyoProvider;
  value: T;
  payload: unknown;
  attempts: number;
  usedFallback: boolean;
}

export interface ProviderExhausted {
  ok: false;
  failure: ProviderFailure;
  attempts: number;
  usedFallback: boolean;
}

export type ProviderResult<T> = ProviderSuccess<T> | ProviderExhausted;

interface ProviderEnvironment {
  AYO_PROVIDER_ORDER?: string;
  OPENAI_API_KEY?: string;
  OPENAI_MODEL?: string;
  GROQ_API_KEY?: string;
  GROQ_MODEL?: string;
}

interface ProviderLogger {
  info(message: string, metadata: Record<string, unknown>): void;
  warn(message: string, metadata: Record<string, unknown>): void;
}

interface RouteProviderRequest<T> {
  providers: readonly AyoProvider[];
  input: string;
  options: ProviderRequestOptions;
  validate: (value: unknown) => value is T;
  requestId: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
  logger?: ProviderLogger;
}

const DEFAULT_PROVIDER_ORDER: readonly AyoProviderName[] = ["openai", "groq"];
export const DEFAULT_PROVIDER_TIMEOUT_MS = 18_000;

function providerOrder(value: string | undefined): AyoProviderName[] {
  const requested = (value ?? "")
    .split(",")
    .map((name) => name.trim().toLowerCase())
    .filter((name): name is AyoProviderName => name === "openai" || name === "groq");
  const unique = [...new Set(requested)];

  // AYO_PROVIDER_ORDER controls priority, not availability. Appending omitted
  // providers avoids accidentally disabling a configured fallback through a typo.
  for (const name of DEFAULT_PROVIDER_ORDER) {
    if (!unique.includes(name)) unique.push(name);
  }
  return unique;
}

export function configuredProviders(
  environment: ProviderEnvironment = process.env as ProviderEnvironment,
): AyoProvider[] {
  const configured: Record<AyoProviderName, AyoProvider | null> = {
    openai: environment.OPENAI_API_KEY
      ? {
          name: "openai",
          apiKey: environment.OPENAI_API_KEY,
          endpoint: "https://api.openai.com/v1/responses",
          model: environment.OPENAI_MODEL || "gpt-6-astra",
          supportsStoreFlag: true,
        }
      : null,
    groq: environment.GROQ_API_KEY
      ? {
          name: "groq",
          apiKey: environment.GROQ_API_KEY,
          endpoint: "https://api.groq.com/openai/v1/responses",
          model: environment.GROQ_MODEL || "openai/gpt-oss-20b",
          supportsStoreFlag: false,
        }
      : null,
  };

  return providerOrder(environment.AYO_PROVIDER_ORDER)
    .map((name) => configured[name])
    .filter((provider): provider is AyoProvider => provider !== null);
}

export function ayoResponseHeaders(
  baseHeaders: Record<string, string>,
  requestId: string,
  success?: Pick<ProviderSuccess<unknown>, "provider" | "usedFallback">,
): Record<string, string> {
  return {
    ...baseHeaders,
    "Cache-Control": "no-store",
    "X-Ayo-Request-Id": requestId,
    ...(success
      ? {
          "X-Ayo-Provider": success.provider.name,
          "X-Ayo-Failover": success.usedFallback ? "true" : "false",
        }
      : {}),
  };
}

function extractOutputText(payload: unknown): string | null {
  if (!payload || typeof payload !== "object") return null;
  const output = (payload as { output?: unknown }).output;
  if (!Array.isArray(output)) return null;

  for (const item of output) {
    if (!item || typeof item !== "object") continue;
    const content = (item as { content?: unknown }).content;
    if (!Array.isArray(content)) continue;
    for (const part of content) {
      if (!part || typeof part !== "object") continue;
      if ((part as { type?: unknown }).type === "output_text") {
        const text = (part as { text?: unknown }).text;
        if (typeof text === "string") return text;
      }
    }
  }
  return null;
}

async function providerErrorCode(response: Response): Promise<string | null> {
  try {
    const payload: unknown = await response.json();
    if (!payload || typeof payload !== "object") return null;
    const error = (payload as { error?: unknown }).error;
    if (!error || typeof error !== "object") return null;
    const code = (error as { code?: unknown }).code;
    return typeof code === "string" ? code : null;
  } catch {
    return null;
  }
}

function httpFailure(
  provider: AyoProvider,
  response: Response,
  code: string | null,
): ProviderFailure {
  const status = response.status;
  let kind: ProviderFailureKind = "client_error";

  if (code === "json_validate_failed") kind = "schema_invalid";
  else if (status === 408) kind = "timeout";
  else if (status === 429) kind = "rate_limited";
  else if (status === 401 || status === 403) kind = "auth";
  else if (status === 404) kind = "not_found";
  else if (status >= 500) kind = "server_error";

  return {
    provider: provider.name,
    kind,
    status,
    code,
    retryAfter: response.headers.get("retry-after"),
  };
}

function thrownFailure(provider: AyoProvider, error: unknown): ProviderFailure {
  const errorName =
    error && typeof error === "object" && "name" in error
      ? String((error as { name: unknown }).name)
      : "";
  const kind = errorName === "TimeoutError" || errorName === "AbortError"
    ? "timeout"
    : "network";

  return {
    provider: provider.name,
    kind,
    status: null,
    code: null,
    retryAfter: null,
  };
}

function canTryFallback(failure: ProviderFailure): boolean {
  return failure.kind !== "client_error";
}

function requestPayload(
  provider: AyoProvider,
  input: string,
  options: ProviderRequestOptions,
): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    model: provider.model,
    instructions: options.instructions,
    input,
    max_output_tokens: options.maxOutputTokens,
    text: {
      format: {
        type: "json_schema",
        name: options.schemaName,
        strict: provider.name === "openai",
        schema: options.schema,
      },
    },
  };
  if (provider.supportsStoreFlag) payload.store = false;
  return payload;
}

async function requestProvider(
  provider: AyoProvider,
  input: string,
  options: ProviderRequestOptions,
  timeoutMs: number,
  fetchImpl: typeof fetch,
): Promise<Response> {
  return fetchImpl(provider.endpoint, {
    method: "POST",
    signal: AbortSignal.timeout(timeoutMs),
    headers: {
      Authorization: `Bearer ${provider.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(requestPayload(provider, input, options)),
  });
}

function outputFailure(
  provider: AyoProvider,
  kind: Extract<ProviderFailureKind, "empty_output" | "malformed_output" | "schema_invalid">,
): ProviderFailure {
  return {
    provider: provider.name,
    kind,
    status: null,
    code: null,
    retryAfter: null,
  };
}

export async function routeStructuredProvider<T>({
  providers,
  input,
  options,
  validate,
  requestId,
  timeoutMs = DEFAULT_PROVIDER_TIMEOUT_MS,
  fetchImpl = fetch,
  logger = console,
}: RouteProviderRequest<T>): Promise<ProviderResult<T>> {
  if (providers.length === 0) {
    throw new Error("routeStructuredProvider requires at least one provider");
  }

  let lastFailure: ProviderFailure | null = null;
  let attempts = 0;

  for (let index = 0; index < providers.length; index += 1) {
    const provider = providers[index];
    attempts += 1;
    const attemptStartedAt = Date.now();
    let failure: ProviderFailure | null = null;

    try {
      const response = await requestProvider(provider, input, options, timeoutMs, fetchImpl);
      if (!response.ok) {
        failure = httpFailure(provider, response, await providerErrorCode(response));
      } else {
        let payload: unknown;
        try {
          payload = await response.json();
        } catch {
          failure = outputFailure(provider, "malformed_output");
          payload = null;
        }

        if (!failure) {
          const outputText = extractOutputText(payload);
          if (outputText === null || outputText.trim().length === 0) {
            failure = outputFailure(provider, "empty_output");
          } else {
            let parsed: unknown;
            try {
              parsed = JSON.parse(outputText);
            } catch {
              failure = outputFailure(provider, "malformed_output");
            }

            if (!failure && !validate(parsed)) {
              failure = outputFailure(provider, "schema_invalid");
            }

            if (!failure) {
              logger.info("Ayo provider attempt succeeded", {
                event: "ayo_provider_succeeded",
                requestId,
                provider: provider.name,
                attempt: index + 1,
                usedFallback: index > 0,
                durationMs: Date.now() - attemptStartedAt,
              });
              return {
                ok: true,
                provider,
                value: parsed as T,
                payload,
                attempts: index + 1,
                usedFallback: index > 0,
              };
            }
          }
        }
      }
    } catch (error) {
      failure = thrownFailure(provider, error);
    }

    lastFailure = failure ?? outputFailure(provider, "malformed_output");
    logger.warn("Ayo provider attempt failed", {
      event: "ayo_provider_failed",
      requestId,
      provider: provider.name,
      attempt: index + 1,
      kind: lastFailure.kind,
      status: lastFailure.status,
      code: lastFailure.code,
      durationMs: Date.now() - attemptStartedAt,
      willFallback: index < providers.length - 1 && canTryFallback(lastFailure),
    });

    if (!canTryFallback(lastFailure)) break;
  }

  return {
    ok: false,
    failure: lastFailure!,
    attempts,
    usedFallback: attempts > 1,
  };
}
