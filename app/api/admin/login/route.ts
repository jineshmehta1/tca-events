import { NextResponse } from "next/server"
import {
  ADMIN_COOKIE_NAME,
  createSessionToken,
  verifyAdminPassword,
} from "@/lib/auth"

export async function POST(request: Request) {
  try {
    if (!process.env.ADMIN_PASSWORD) {
      return NextResponse.json(
        { error: "ADMIN_PASSWORD is not configured in environment variables." },
        { status: 500 }
      )
    }

    const body = await request.json()
    const password = typeof body?.password === "string" ? body.password : ""

    if (!verifyAdminPassword(password)) {
      return NextResponse.json(
        { error: "Invalid admin password." },
        { status: 401 }
      )
    }

    const token = createSessionToken()
    const response = NextResponse.json({ authenticated: true })
    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    })

    return response
  } catch {
    return NextResponse.json(
      { error: "Failed to process login request." },
      { status: 400 }
    )
  }
}
