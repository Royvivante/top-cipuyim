/**
 * Maps a relative storage path to a public image URL.
 * Uses Supabase Storage public URL. Client-safe (no server deps).
 */
export function getImageUrl(path: string): string {
  if (!path) return "/placeholder.png";
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/images/${path}`;
}
