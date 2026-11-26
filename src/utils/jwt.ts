interface JwtPayload {
  id?: unknown;
}

function decodeBase64Url(value: string) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));

  return new TextDecoder().decode(bytes);
}

// Decoded only to read the URL user ID; the server still authorizes the token.
export function getUserIdFromToken(
  token: string | null | undefined
): string | null {
  if (!token) return null;

  const parts = token.split(".");

  if (parts.length !== 3) return null;

  try {
    const payload: unknown = JSON.parse(decodeBase64Url(parts[1]));

    if (
      typeof payload !== "object" ||
      payload === null ||
      !("id" in payload)
    ) {
      return null;
    }

    const { id } = payload as JwtPayload;

    if (typeof id !== "string") return null;

    const trimmedId = id.trim();

    return trimmedId.length > 0 ? trimmedId : null;
  } catch {
    return null;
  }
}
