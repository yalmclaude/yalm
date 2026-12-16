import { NextRequest, NextResponse } from "next/server";
import { del, list } from "@vercel/blob";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { getHomeVideos, saveHomeVideos } from "@/lib/settings";

// Home videos are uploaded under this folder of the Blob store; coffret files live
// elsewhere, so only files in it are ever deleted here.
const FOLDER = "accueil/";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
  return NextResponse.json({ videos: await getHomeVideos() });
}

export async function PUT(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
  const data = await request.json().catch(() => null);
  const videos = await saveHomeVideos(data?.videos);

  // Free the storage: delete every home-video file that is no longer in the list
  // (the one just removed, and any left over from earlier removals).
  let deleted = 0;
  try {
    const keep = new Set(videos.map((v) => v.url));
    const unused: string[] = [];
    let cursor: string | undefined;
    do {
      const page = await list({ prefix: FOLDER, cursor, limit: 1000 });
      for (const b of page.blobs) if (!keep.has(b.url)) unused.push(b.url);
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);
    if (unused.length > 0) {
      await del(unused);
      deleted = unused.length;
    }
  } catch (error) {
    console.error("home-videos cleanup failed", error);
  }

  return NextResponse.json({ videos, deleted });
}
