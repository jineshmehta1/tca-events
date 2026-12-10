import { NextResponse } from "next/server"
import { isAdminAuthenticated } from "@/lib/auth"
import {
  getCloudinary,
  isCloudinaryConfigured,
  isSignedUploadConfigured,
  isUnsignedUploadConfigured,
} from "@/lib/cloudinary"

export async function POST(request: Request) {
  try {
    const isAdmin = await isAdminAuthenticated()
    if (!isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    if (!isCloudinaryConfigured()) {
      return NextResponse.json(
        {
          error:
            "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME and CLOUDINARY_UPLOAD_PRESET (or API key/secret) in .env.",
        },
        { status: 500 }
      )
    }

    const formData = await request.formData()
    const file = formData.get("file")

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "No image file provided." },
        { status: 400 }
      )
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "Only image files are allowed." },
        { status: 400 }
      )
    }

    // 10MB max limit
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Image size must be less than 10MB." },
        { status: 400 }
      )
    }

    // Prefer unsigned upload preset when configured
    if (isUnsignedUploadConfigured()) {
      const cloudName = process.env.CLOUDINARY_CLOUD_NAME!
      const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET!

      const cloudForm = new FormData()
      cloudForm.append("file", file)
      cloudForm.append("upload_preset", uploadPreset)
      cloudForm.append("folder", "telangana-chess-events")

      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        {
          method: "POST",
          body: cloudForm,
        }
      )

      const data = await res.json()
      if (!res.ok) {
        return NextResponse.json(
          { error: data?.error?.message || "Cloudinary upload failed." },
          { status: 500 }
        )
      }

      return NextResponse.json({
        url: data.secure_url,
        publicId: data.public_id,
      })
    }

    // Fallback to signed upload when API key & secret are configured
    if (isSignedUploadConfigured()) {
      const arrayBuffer = await file.arrayBuffer()
      const buffer = Buffer.from(arrayBuffer)
      const base64DataUri = `data:${file.type};base64,${buffer.toString("base64")}`

      const cloudinary = getCloudinary()
      const uploadResult = await cloudinary.uploader.upload(base64DataUri, {
        folder: "telangana-chess-events",
        resource_type: "image",
      })

      return NextResponse.json({
        url: uploadResult.secure_url,
        publicId: uploadResult.public_id,
      })
    }

    return NextResponse.json(
      { error: "Cloudinary upload configuration is incomplete." },
      { status: 500 }
    )
  } catch (error) {
    console.error("Cloudinary upload error:", error)
    return NextResponse.json(
      { error: "Failed to upload image to Cloudinary." },
      { status: 500 }
    )
  }
}
