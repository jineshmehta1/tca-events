import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { isAdminAuthenticated } from "@/lib/auth"
import { getCloudinary, isSignedUploadConfigured } from "@/lib/cloudinary"

export const dynamic = "force-dynamic"

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const tournament = await prisma.tournament.findUnique({ where: { id } })
    if (!tournament) {
      return NextResponse.json(
        { error: "Tournament not found." },
        { status: 404 }
      )
    }
    return NextResponse.json({ tournament })
  } catch (error) {
    console.error("GET /api/events/[id] error:", error)
    return NextResponse.json(
      { error: "Failed to fetch tournament." },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const isAdmin = await isAdminAuthenticated()
    if (!isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params
    const existing = await prisma.tournament.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { error: "Tournament not found." },
        { status: 404 }
      )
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

    // If image was replaced, clean up old Cloudinary asset
    if (
      imagePublicId &&
      existing.imagePublicId &&
      imagePublicId !== existing.imagePublicId &&
      isSignedUploadConfigured()
    ) {
      try {
        await getCloudinary().uploader.destroy(existing.imagePublicId)
      } catch (err) {
        console.warn("Failed to delete old Cloudinary image:", err)
      }
    }

    const tournament = await prisma.tournament.update({
      where: { id },
      data: {
        ...(title !== undefined && { title: String(title).trim() }),
        ...(category !== undefined && { category }),
        ...(status !== undefined && { status }),
        ...(date !== undefined && { date: new Date(date) }),
        ...(endDate !== undefined && {
          endDate: endDate ? new Date(endDate) : null,
        }),
        ...(time !== undefined && { time: String(time).trim() }),
        ...(location !== undefined && { location: String(location).trim() }),
        ...(district !== undefined && {
          district: district ? String(district).trim() : "Hyderabad",
        }),
        ...(prizePool !== undefined && {
          prizePool: prizePool ? String(prizePool).trim() : "Trophies & Medals",
        }),
        ...(entryFee !== undefined && {
          entryFee: entryFee ? String(entryFee).trim() : "Free",
        }),
        ...(timeControl !== undefined && {
          timeControl: timeControl ? String(timeControl).trim() : null,
        }),
        ...(rounds !== undefined && {
          rounds: rounds ? Number(rounds) : null,
        }),
        ...(participants !== undefined && {
          participants: participants ? String(participants).trim() : null,
        }),
        ...(registrationLink !== undefined && {
          registrationLink: registrationLink
            ? String(registrationLink).trim()
            : null,
        }),
        ...(contactPhone !== undefined && {
          contactPhone: contactPhone ? String(contactPhone).trim() : null,
        }),
        ...(description !== undefined && {
          description: String(description).trim(),
        }),
        ...(imageUrl !== undefined && { imageUrl: String(imageUrl).trim() }),
        ...(imagePublicId !== undefined && {
          imagePublicId: imagePublicId ? String(imagePublicId).trim() : null,
        }),
        ...(featured !== undefined && { featured: Boolean(featured) }),
      },
    })

    return NextResponse.json({ tournament })
  } catch (error) {
    console.error("PATCH /api/events/[id] error:", error)
    return NextResponse.json(
      { error: "Failed to update tournament." },
      { status: 500 }
    )
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const isAdmin = await isAdminAuthenticated()
    if (!isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params
    const existing = await prisma.tournament.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { error: "Tournament not found." },
        { status: 404 }
      )
    }

    if (existing.imagePublicId && isSignedUploadConfigured()) {
      try {
        await getCloudinary().uploader.destroy(existing.imagePublicId)
      } catch (err) {
        console.warn("Failed to delete Cloudinary image:", err)
      }
    }

    await prisma.tournament.delete({ where: { id } })
    return NextResponse.json({ deleted: true })
  } catch (error) {
    console.error("DELETE /api/events/[id] error:", error)
    return NextResponse.json(
      { error: "Failed to delete tournament." },
      { status: 500 }
    )
  }
}
