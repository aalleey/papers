import { OG_IMAGE_SIZE, renderPaperWalaOgImage } from "@/lib/og-image";

export const alt = "PaperWala – #1 Online Paper Maker, Test Series & Board Exam Studio";
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return renderPaperWalaOgImage();
}
