const CSRF_COOKIE_NAME = "licensing_csrf"

let memoryCsrfToken: string | null = null

function readCookie(name: string): string | null {
  if (typeof document === "undefined") {
    return null
  }
  const prefix = `${encodeURIComponent(name)}=`
  const parts = document.cookie.split(";")
  for (const part of parts) {
    const trimmed = part.trim()
    if (trimmed.startsWith(prefix)) {
      return decodeURIComponent(trimmed.slice(prefix.length))
    }
  }
  return null
}

/** Store CSRF token received from auth responses as an in-memory fallback. */
export function setCsrfToken(token: string | null): void {
  memoryCsrfToken = token
}

/** Clear stored in-memory CSRF token on logout or session reset. */
export function clearCsrfToken(): void {
  memoryCsrfToken = null
}

/** Resolve active CSRF token from browser cookie first, then memory fallback. */
export function getCsrfToken(): string | null {
  return readCookie(CSRF_COOKIE_NAME) ?? memoryCsrfToken
}
