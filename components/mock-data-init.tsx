"use client"

import { useEffect } from "react"
import { initializeMockData } from "@/lib/mock-data"

export default function MockDataInit() {
  useEffect(() => {
    try {
      initializeMockData()
    } catch (e) {
      console.log("[v0] initializeMockData error:", e)
    }
  }, [])

  return null
}
