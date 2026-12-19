import { appIcon } from "@/lib/app-icon";

export const dynamic = "force-static";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export async function GET() {
  return appIcon(size.width);
}
