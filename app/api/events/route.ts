import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { isAdminAuthenticated } from "@/lib/auth"

export const dynamic = "force-dynamic"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get("category")
    const status = searchParams.get("status")
    const featured = searchParams.get("featured")

    const where: Record<string, unknown> = {}
    if (category && category !== "all") where.category = category
    if (status && status !== "all") where.status = status
    if (featured === "true") where.featured = true

    const tournaments = await prisma.tournament.findMany({
      where,
      orderBy: [{ featured: "desc" }, { date: "asc" }, { createdAt: "desc" }],
    })

    return NextResponse.json({ tournaments })
  } catch (error) {
    console.error("GET /api/events error:", error)
    return NextResponse.json(
      {
        error: "Failed to fetch tournaments. Please verify DATABASE_URL.",
        tournaments: [],
      },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const isAdmin = await isAdminAuthenticated()
    if (!isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const {
      title,
      category,
      status,
      date,
      endDate,
      time,
      location,
      district,
      prizePool,
      entryFee,
      timeControl,
      rounds,
      participants,
      registrationLink,
      contactPhone,
      description,
      imageUrl,
      imagePublicId,
      featured,
    } = body

    if (!title || !date || !time || !location || !description || !imageUrl) {
      return NextResponse.json(
        {
          error:
            "Missing required fields: title, date, time, location, description, and imageUrl are required.",
        },
        { status: 400 }
      )
    }

    const tournament = await prisma.tournament.create({
      data: {
        title: String(title).trim(),
        category: category || "classical",
        status: status || "upcoming",
        date: new Date(date),
        endDate: endDate ? new Date(endDate) : null,
        time: String(time).trim(),
        location: String(location).trim(),
        district: district ? String(district).trim() : "Hyderabad",
        prizePool: prizePool ? String(prizePool).trim() : "Trophies & Medals",
        entryFee: entryFee ? String(entryFee).trim() : "Free",
        timeControl: timeControl ? String(timeControl).trim() : null,
        rounds: rounds ? Number(rounds) : null,
        participants: participants ? String(participants).trim() : null,
        registrationLink: registrationLink
          ? String(registrationLink).trim()
          : null,
        contactPhone: contactPhone ? String(contactPhone).trim() : null,
        description: String(description).trim(),
        imageUrl: String(imageUrl).trim(),
        imagePublicId: imagePublicId ? String(imagePublicId).trim() : null,
        featured: Boolean(featured),
      },
    })

    return NextResponse.json({ tournament }, { status: 201 })
  } catch (error) {
    console.error("POST /api/events error:", error)
    return NextResponse.json(
      { error: "Failed to create tournament." },
      { status: 500 }
    )
  }
}
