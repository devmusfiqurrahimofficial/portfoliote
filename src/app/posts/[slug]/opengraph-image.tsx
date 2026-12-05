import { ImageResponse } from "next/og";
import { getCachedPostBySlug, getCachedSiteSettings } from "@/services/public-data.service";

export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function PostOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [settings, post] = await Promise.all([
    getCachedSiteSettings(),
    getCachedPostBySlug(slug),
  ]);

  const brand = settings.geoSeo.brandName || settings.brandName;
  const title = post?.title || "Engineering & SEO Insights";
  const category = post?.category || "Technical Guide";
  const author = post?.authorName || settings.founderName;
  const readingTime = post?.readingTimeMinutes ? `${post.readingTimeMinutes} min read` : "";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          background: "linear-gradient(135deg, #020617 0%, #0f172a 60%, #172554 100%)",
          color: "#f8fafc",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div
            style={{
              display: "flex",
              padding: "8px 18px",
              borderRadius: "9999px",
              background: "rgba(99,102,241,0.2)",
              border: "1px solid rgba(129,140,248,0.4)",
              color: "#c7d2fe",
              fontSize: "20px",
              fontWeight: 600,
            }}
          >
            {category}
          </div>
          <div style={{ fontSize: "22px", fontWeight: 700, color: "#38bdf8" }}>{brand}</div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "18px",
            maxWidth: "1020px",
          }}
        >
          <div
            style={{
              fontSize: title.length > 65 ? "46px" : "54px",
              fontWeight: 800,
              lineHeight: 1.15,
              letterSpacing: "-0.025em",
            }}
          >
            {title}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(148,163,184,0.25)",
            paddingTop: "24px",
            fontSize: "20px",
            color: "#cbd5e1",
          }}
        >
          <span>By {author}</span>
          <span>{readingTime}</span>
        </div>
      </div>
    ),
    size
  );
}
