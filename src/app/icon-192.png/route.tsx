import { appIcon } from "@/lib/app-icon";

export const dynamic = "force-static";

export const size = { width: 192, height: 192 };
export const contentType = "image/png";

export async function GET() {
  return appIcon(size.width);
}
