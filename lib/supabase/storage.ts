import { createClient } from "@/lib/supabase/client";

const BUCKET = "images";

/**
 * Upload an image to Supabase Storage.
 * Generates a UUID-based filename to avoid collisions.
 */
export async function uploadImage(
  file: File,
  folder: string
): Promise<{ path: string } | { error: string }> {
  const supabase = createClient();
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
  const uuid = crypto.randomUUID();
  const path = `${folder}/${uuid}.${ext}`;

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, { upsert: false });

  if (error) {
    console.error("uploadImage error:", error);
    return { error: error.message };
  }

  return { path };
}

/**
 * Replace an existing image: uploads new file, then deletes old one.
 * Only deletes old image after the new upload succeeds.
 */
export async function replaceImage(
  oldPath: string,
  file: File,
  folder: string
): Promise<{ path: string } | { error: string }> {
  const result = await uploadImage(file, folder);

  if ("error" in result) {
    return result;
  }

  // New upload succeeded — safe to delete old image
  if (oldPath) {
    const delResult = await deleteImage(oldPath);
    if (!delResult.success) {
      console.error("replaceImage: failed to delete old image:", oldPath, delResult.error);
    }
  }

  return result;
}

/**
 * Delete an image from Supabase Storage.
 */
export async function deleteImage(
  path: string
): Promise<{ success: boolean; error?: string }> {
  if (!path) return { success: true };

  const supabase = createClient();
  const { error } = await supabase.storage.from(BUCKET).remove([path]);

  if (error) {
    console.error("deleteImage error:", error);
    return { success: false, error: error.message };
  }

  return { success: true };
}
