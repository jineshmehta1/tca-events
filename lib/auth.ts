import crypto from "crypto"
import { cookies } from "next/headers"

export const ADMIN_COOKIE_NAME = "tce_admin_session"
const SESSION_DURATION_MS = 1000 * 60 * 60 * 24 * 7 // 7 days

function getSessionSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    process.env.ADMIN_PASSWORD ||
    "fallback-dev-secret-change-in-env"
  )
}

export function verifyAdminPassword(inputPassword: string): boolean {
  const expected = process.env.ADMIN_PASSWORD
  if (!expected || !inputPassword) return false

  const a = Buffer.from(inputPassword, "utf8")
  const b = Buffer.from(expected, "utf8")
  if (a.length !== b.length) return false

  return crypto.timingSafeEqual(a, b)
}

export function createSessionToken(): string {
  const payload = JSON.stringify({
    role: "admin",
    exp: Date.now() + SESSION_DURATION_MS,
  })
  const encodedPayload = Buffer.from(payload, "utf8").toString("base64url")
  const signature = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encodedPayload)
    .digest("base64url")

  return `${encodedPayload}.${signature}`
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token || !token.includes(".")) return false
  const [encodedPayload, providedSignature] = token.split(".")
  if (!encodedPayload || !providedSignature) return false

  const expectedSignature = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encodedPayload)
    .digest("base64url")

  const sigA = Buffer.from(providedSignature, "utf8")
  const sigB = Buffer.from(expectedSignature, "utf8")
  if (sigA.length !== sigB.length || !crypto.timingSafeEqual(sigA, sigB)) {
    return false
  }

  try {
    const payload = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8")
    ) as { role?: string; exp?: number }

    if (payload.role !== "admin") return false
    if (!payload.exp || Date.now() > payload.exp) return false
    return true
  } catch {
    return false
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies()
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value
  return verifySessionToken(token)
}
