"use client"

import * as React from "react"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import IconButton from "@/components/ui/IconButton"

export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  // useEffect only runs on the client, so now we can safely show the UI
  React.useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    // Render a placeholder with the same size to prevent layout shift
    return <div className="w-11 h-11" />
  }

  const isDark = resolvedTheme === "dark"

  return (
    <IconButton
      icon={isDark ? Sun : Moon}
      label={isDark ? "Use light theme" : "Use dark theme"}
      className={className}
      onClick={() => setTheme(isDark ? "light" : "dark")}
    />
  )
}
