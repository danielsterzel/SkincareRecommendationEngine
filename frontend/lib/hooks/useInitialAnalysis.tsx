"use client"
import { useMutation } from "@tanstack/react-query"
import { useState } from "react"
import { UserSkinInformationInput, type RoutineEvent } from "../initial-analysis/analysis-schemas"
import { streamAnalysis } from "../initial-analysis/analysis-api"
import { toast } from "sonner"

export function useInitialAnalysis()
{
    const [streamLog, setStreamLog] = useState<string[]>([])

    const mutation = useMutation({
        mutationFn: async (input: UserSkinInformationInput) => {
            setStreamLog([]);
            let routine: RoutineEvent | null = null
            for await (const event of streamAnalysis(input))
            {
                if (event.type === "routine") {
                    routine = event
                    continue
                }
                setStreamLog((prev) => prev[prev.length - 1] === event.message ? prev : [...prev, event.message])
                if(event.type === "completed") return { products: event.data, routine }
            }
            throw new Error("Analysis ended without completion");
        },
        onSuccess:() => toast.success("Your routine is ready"),
        onError: () => toast.error("We couldn't build your routine")
    })

    const streamMessage = streamLog[streamLog.length - 1] ?? ""

    return {...mutation, streamMessage, streamLog}
}
