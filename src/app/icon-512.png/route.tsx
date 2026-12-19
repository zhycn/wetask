import { appIcon } from "@/lib/app-icon";

export const dynamic = "force-static";

export const size = { width: 512, height: 512 };
export const contentType = "image/png";

export async function GET() {
  return appIcon(size.width);
}
