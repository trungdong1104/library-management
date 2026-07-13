const COVER_BASE = "http://localhost:5000";

export const getCoverUrl = (coverImage) => {
  if (!coverImage) return null;
  if (coverImage.startsWith("http")) return coverImage;
  return `${COVER_BASE}${coverImage}`;
};
