/**
 * Cloudinary product image delivery helper.
 *
 * When NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME is configured in .env.local,
 * local `/images/...` paths and public IDs resolve to optimized
 * `https://res.cloudinary.com/...` URLs with `f_auto,q_auto`.
 * You can also paste full `https://res.cloudinary.com/...` URLs directly
 * into CLOUDINARY_PUBLIC_IDS or product media records.
 */

export interface CloudinaryTransformOptions {
  width?: number;
  height?: number;
  crop?: "fill" | "fit" | "limit" | "scale";
  quality?: "auto" | "auto:best" | "auto:good";
}

const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim() || "";
const CLOUD_FOLDER = (process.env.NEXT_PUBLIC_CLOUDINARY_FOLDER?.trim() || "fenzo").replace(
  /^\/+|\/+$/g,
  ""
);

/**
 * Map local product image paths to Cloudinary public IDs (or full Cloudinary URLs).
 */
export const CLOUDINARY_PUBLIC_IDS: Record<string, string> = {
  "/images/hero-vinyl-speaker-v2.jpg": "hero-vinyl-speaker",
  "/images/card-vinyl-speaker-v2.jpg": "card-vinyl-speaker",
  "/images/card-nfc-discs-v2.jpg": "card-nfc-discs",
  "/images/spotlight-tree-lamp.jpg": "spotlight-tree-lamp",
  "/images/card-tree-lamp.jpg": "card-tree-lamp",
  "/images/card-proj-slides.jpg": "card-proj-slides",
  "/images/footer-arctic-horizon.jpg": "footer-arctic-horizon",
};

function buildTransformSegment(opts: CloudinaryTransformOptions): string {
  const parts = [`f_auto`, `q_${opts.quality ?? "auto"}`];
  if (opts.width) parts.push(`w_${opts.width}`);
  if (opts.height) parts.push(`h_${opts.height}`);
  if (opts.crop) parts.push(`c_${opts.crop}`);
  return parts.join(",");
}

export function cloudinaryUrl(
  src: string,
  options: CloudinaryTransformOptions = {}
): string {
  if (!src) return src;

  // Inject optimizations if a full Cloudinary URL is already provided
  if (src.startsWith("https://res.cloudinary.com/")) {
    const marker = "/image/upload/";
    const idx = src.indexOf(marker);
    if (idx !== -1 && (options.width || options.quality)) {
      const prefix = src.slice(0, idx + marker.length);
      const rest = src.slice(idx + marker.length);
      if (!rest.startsWith("f_auto")) {
        return `${prefix}${buildTransformSegment(options)}/${rest}`;
      }
    }
    return src;
  }

  // Leave other external URLs untouched
  if (src.startsWith("http://") || src.startsWith("https://")) {
    return src;
  }

  const mapped = CLOUDINARY_PUBLIC_IDS[src];
  if (mapped && mapped.startsWith("https://res.cloudinary.com/")) {
    return cloudinaryUrl(mapped, options);
  }

  // Fallback gracefully to local public/images when Cloudinary cloud name is not yet configured
  if (!CLOUD_NAME) {
    return src;
  }

  const publicId = mapped
    ? `${CLOUD_FOLDER ? `${CLOUD_FOLDER}/` : ""}${mapped}`
    : `${CLOUD_FOLDER ? `${CLOUD_FOLDER}/` : ""}${src.replace(/^\/images\//, "").replace(/\.[^.]+$/, "")}`;

  const transforms = buildTransformSegment(options);
  return `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/${transforms}/${publicId}`;
}
