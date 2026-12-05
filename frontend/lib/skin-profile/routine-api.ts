import { authFetch } from "../auth/auth-fetch";
import { routineSchema, type Routine } from "./routine";

export async function fetchRoutine(): Promise<Routine> {
  const response = await authFetch("/routines/me");

  if (!response.ok) {
    throw new Error(`Couldn't load routine (${response.status})`);
  }

  const json: unknown = await response.json();
  return routineSchema.parse(json);
}
