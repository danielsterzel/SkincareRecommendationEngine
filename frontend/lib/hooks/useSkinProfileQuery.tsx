"use client"

import { useQuery } from "@tanstack/react-query"
import { fetchSkinProfile } from "../skin-profile/skin-profile-api"

export function useSkinProfileQuery()
{
    return useQuery({
        queryKey:["skin-profile", "me"],
        queryFn: fetchSkinProfile,
        retry: false,
        staleTime: 60_000
    })
}