import { NextRequest } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { apiAdmin } from "@/lib/auth";
import { fail, handleError, ok } from "@/lib/api";

export const runtime = "nodejs";

const allowed = ["image/jpeg", "image/png", "image/webp", "image/avif"];

export async function POST(req: NextRequest) {
  try {
    const admin = await apiAdmin();
    if (!admin) return fail("Admin access required", 403);

    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return fail("No file provided.", 400);
    if (!allowed.includes(file.type)) return fail("Please upload a JPG, PNG, WebP or AVIF image.", 422);
    if (file.size > 4 * 1024 * 1024) return fail("Images must be under 4 MB.", 422);

    const ext = file.type === "image/jpeg" ? "jpg" : file.type.split("/")[1];
    const name = `${crypto.randomUUID()}.${ext}`;
    const dir = path.join(process.cwd(), "public", "uploads");
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));

    return ok({ url: `/uploads/${name}` }, { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
