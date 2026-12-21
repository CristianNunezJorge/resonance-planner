// Only "folder/name.webp" or "folder/folder/name.webp", with lowercase letters, digits and hyphens: the icons and the
// illustrations are files of public/ (D30, D142)
const IMAGE_PATH = /^(?:[a-z0-9-]+\/)+[a-z0-9-]+\.webp$/

/**
 * The address of a character image (icon or illustration) on this site, or null when the path from the API does not
 * look like a file of public/. A path such as "/evil.example/x.webp" would otherwise become "//evil.example/x.webp",
 * another site.
 */
export function characterImageUrl(path: string | null): string | null {
  return path !== null && IMAGE_PATH.test(path) ? `/${path}` : null
}
