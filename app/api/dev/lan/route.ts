import { networkInterfaces } from "os";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ url: null });
  }

  const nets = networkInterfaces();
  const addresses: string[] = [];
  for (const entries of Object.values(nets)) {
    for (const entry of entries || []) {
      if (entry.family === "IPv4" && !entry.internal) addresses.push(entry.address);
    }
  }

  const host = addresses[0] || null;
  return NextResponse.json({
    host,
    url: host ? `http://${host}:3000` : null,
    httpsUrl: host ? `https://${host}:3000` : null,
  });
}
