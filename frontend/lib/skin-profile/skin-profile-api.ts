import { authFetch } from "../auth/auth-fetch";
import { skinProfileSchema, type SkinProfile } from "./skin-profile-schemas";

export async function fetchSkinProfile(): Promise<SkinProfile | null> {
  const response = await authFetch("/skin-profile/me");

  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`Couldn't load skin profile (${response.status})`);
  }

  const json: unknown = await response.json();
  return skinProfileSchema.parse(json);
}
