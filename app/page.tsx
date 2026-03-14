"use client"

import { useState } from "react"
import Link from "next/link"
import { ConnectButton } from "@rainbow-me/rainbowkit"
import { useAccount } from "wagmi"
import { Github, Play, ArrowDownUp, ArrowRight } from "lucide-react"
import { BridgeCard } from "@/components/bridge/bridge-card"

export default function BridgePage() {
  const { isConnected } = useAccount()

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <span className="text-lg font-semibold">cape4labs</span>
            <span className="flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">
              <ArrowDownUp className="h-3 w-3" />
              Bridge
            </span>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            <Link
              href="https://github.com/cape4labs"
              target="_blank"
              className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-foreground transition-colors hover:bg-muted"
            >
              <Github className="h-4 w-4" />
              <span className="hidden sm:inline">GitHub</span>
            </Link>
            <Link
              href="https://youtube.com"
              target="_blank"
              className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-foreground transition-colors hover:bg-muted"
            >
              <Play className="h-4 w-4" />
              <span className="hidden sm:inline">Pitch</span>
            </Link>
            <ConnectButton 
              chainStatus="icon"
              showBalance={false}
              accountStatus={{
                smallScreen: 'avatar',
                largeScreen: 'full',
              }}
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-xl px-4 py-12">
        <BridgeCard />

        {/* Info badges */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <div className="flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm">
            <span className="text-muted-foreground">Confirmation time</span>
            <span className="font-medium">~15 min</span>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm">
            <span className="text-muted-foreground">Min amount</span>
            <span className="font-medium">10 USDC</span>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm">
            <span className="text-muted-foreground">Network fees</span>
            <span className="font-medium">~$4.80</span>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="fixed bottom-0 left-0 right-0 border-t border-border bg-background py-4 text-center text-sm text-muted-foreground">
        This application is maintained by cape4labs and is powered by{" "}
        <Link href="https://stacks.co" target="_blank" className="text-foreground underline">
          Stacks
        </Link>
        .
      </footer>
    </div>
  )
}
