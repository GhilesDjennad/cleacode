// Le rôle est stocké dans app_metadata : modifiable uniquement côté serveur ou en SQL,
// jamais par l'utilisateur lui-même.
export function estAdmin(appMetadata: unknown): boolean {
  if (typeof appMetadata !== "object" || appMetadata === null) return false;
  return (appMetadata as { role?: unknown }).role === "admin";
}
