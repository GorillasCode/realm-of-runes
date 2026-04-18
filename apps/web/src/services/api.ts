/** Empty string = same-origin (e.g. nginx `/api` proxy in Docker). */
function apiBase(): string {
  const v = import.meta.env.VITE_API_URL as string | undefined;
  if (v === "") return "";
  if (v === undefined) return "http://localhost:3001".replace(/\/$/, "");
  return String(v).replace(/\/$/, "");
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function parseJson<T>(res: Response): Promise<T> {
  const text = await res.text();
  if (!text) return undefined as T;
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new ApiError(res.status, "Invalid JSON response");
  }
}

export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${apiBase()}${path}`);
  const body = await parseJson<{ error?: string } & T>(res);
  if (!res.ok) {
    throw new ApiError(res.status, body.error ?? res.statusText);
  }
  return body as T;
}

export async function apiPost<T, B = unknown>(
  path: string,
  body: B
): Promise<T> {
  const res = await fetch(`${apiBase()}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const parsed = await parseJson<{ error?: string } & T>(res);
  if (!res.ok) {
    throw new ApiError(res.status, parsed.error ?? res.statusText);
  }
  return parsed as T;
}
