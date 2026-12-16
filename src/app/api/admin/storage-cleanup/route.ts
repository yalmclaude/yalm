import { NextRequest, NextResponse } from "next/server";
import { del, list } from "@vercel/blob";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { prisma } from "@/lib/prisma";

// Files uploaded less than this long ago are never touched: a coffret being filled in
// uploads its files before it is saved.
const GRACE_MS = 24 * 60 * 60 * 1000;

// Everything the site stores (coffrets and their photos, videos, audio messages, products,
// formules, settings such as the home videos…) as one text, to look each file up in.
async function siteDataText() {
  const tables = await Promise.all([
    prisma.category.findMany(),
    prisma.product.findMany(),
    prisma.productImage.findMany(),
    prisma.pack.findMany(),
    prisma.packItem.findMany(),
    prisma.howItWorksStep.findMany(),
    prisma.coffret.findMany(),
    prisma.coffretPhoto.findMany(),
    prisma.coffretVideo.findMany(),
    prisma.coffretMessage.findMany(),
    prisma.coffretProduct.findMany(),
    prisma.setting.findMany(),
    prisma.quote.findMany(),
  ]);
  return JSON.stringify(tables);
}

// A file counts as used if its address or its name appears anywhere in the site data,
// in any spelling (encoded or not): when in doubt, it is kept.
function isUsed(text: string, b: { url: string; pathname: string }) {
  const url = b.url.split("?")[0];
  const variants = [url, b.pathname];
  for (const v of [url, b.pathname]) {
    try {
      variants.push(decodeURIComponent(v), encodeURI(decodeURIComponent(v)));
    } catch {
      // keep the raw spellings only
    }
  }
  return variants.some((v) => v && text.includes(v));
}

async function allBlobs() {
  const blobs: { url: string; pathname: string; size: number; uploadedAt: Date }[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ cursor, limit: 1000 });
    blobs.push(...page.blobs);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return blobs;
}

// POST { confirm?: boolean }: without confirm, only reports; with confirm, deletes the
// unused files and reports what was freed.
export async function POST(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
  const { confirm } = (await request.json().catch(() => ({}))) as { confirm?: boolean };

  try {
    const [blobs, text] = await Promise.all([allBlobs(), siteDataText()]);
    const now = Date.now();
    const unused = blobs.filter(
      (b) => !isUsed(text, b) && now - new Date(b.uploadedAt).getTime() > GRACE_MS,
    );
    const totalBytes = blobs.reduce((s, b) => s + b.size, 0);
    const unusedBytes = unused.reduce((s, b) => s + b.size, 0);

    if (confirm && unused.length > 0) {
      for (let i = 0; i < unused.length; i += 500) {
        await del(unused.slice(i, i + 500).map((b) => b.url));
      }
    }

    return NextResponse.json({
      totalFiles: blobs.length,
      totalBytes,
      unusedFiles: unused.length,
      unusedBytes,
      deleted: Boolean(confirm && unused.length > 0),
      sample: unused
        .sort((a, b) => b.size - a.size)
        .slice(0, 8)
        .map((b) => ({ name: b.pathname, size: b.size })),
    });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
