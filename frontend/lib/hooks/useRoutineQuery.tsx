"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchRoutine } from "../skin-profile/routine-api";

export function useRoutineQuery() {
  return useQuery({
    queryKey: ["routine", "me"],
    queryFn: fetchRoutine,
    retry: false,
    staleTime: 60_000,
  });
}
