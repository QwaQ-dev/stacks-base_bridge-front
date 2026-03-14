"use client"

import { useState } from "react"
import { useAccount } from "wagmi"
import { ConnectButton } from "@rainbow-me/rainbowkit"
import { ArrowDown, ArrowUpDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useBridge } from "@/hooks/use-bridge"
import { BridgeStatusPanel } from "./status-panel"

type Direction = "base-to-stacks" | "stacks-to-base"
type Mode = "deposit" | "withdraw"

// Network icons
function BaseIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 111 111" fill="none" className={className}>
      <path d="M54.921 110.034C85.359 110.034 110.034 85.402 110.034 55.017C110.034 24.6319 85.359 0 54.921 0C26.0432 0 2.35281 22.1714 0 50.3923H72.8467V59.6416H0C2.35281 87.8625 26.0432 110.034 54.921 110.034Z" fill="#0052FF"/>
    </svg>
  )
}

function StacksIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M12 2L2 7L12 12L22 7L12 2Z" fill="#5546FF"/>
      <path d="M2 17L12 22L22 17" stroke="#5546FF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M2 12L12 17L22 12" stroke="#5546FF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

function USDCIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className}>
      <circle cx="16" cy="16" r="16" fill="#2775CA"/>
      <path d="M20.5 18.5C20.5 16.5 19 15.5 16 15C14 14.5 13.5 14 13.5 13C13.5 12 14.5 11.5 16 11.5C17.5 11.5 18.5 12 19 13L21 12C20 10.5 18.5 9.5 17 9.5V7H15V9.5C13 10 11.5 11.5 11.5 13.5C11.5 15.5 13 16.5 16 17C18 17.5 18.5 18 18.5 19C18.5 20 17.5 20.5 16 20.5C14.5 20.5 13 20 12.5 18.5L10.5 19.5C11.5 21 13 22 15 22.5V25H17V22.5C19.5 22 21 20.5 20.5 18.5Z" fill="white"/>
    </svg>
  )
}

export function BridgeCard() {
  const { address, isConnected } = useAccount()
  const [mode, setMode] = useState<Mode>("deposit")
  const [direction, setDirection] = useState<Direction>("base-to-stacks")
  const [amount, setAmount] = useState("")
  const [recipientAddress, setRecipientAddress] = useState("")
  const [stxConnected, setStxConnected] = useState(false)
  const { balance, status, events, error, bridge, reset } = useBridge()

  const isProcessing = status !== "idle" && status !== "relayed" && status !== "failed"

  const handleBridge = () => {
    if (!amount || !recipientAddress) return
    bridge(amount, recipientAddress)
  }

  const toggleDirection = () => {
    setDirection(d => d === "base-to-stacks" ? "stacks-to-base" : "base-to-stacks")
  }

  const isValidRecipient = (addr: string) => {
    if (!addr) return true
    if (direction === "base-to-stacks") {
      return addr.startsWith("SP") || addr.startsWith("ST")
    }
    return addr.startsWith("0x") && addr.length === 42
  }

  const canBridge = 
    isConnected && 
    amount && 
    parseFloat(amount) >= 10 && 
    recipientAddress && 
    isValidRecipient(recipientAddress) &&
    !isProcessing

  // Show status panel during/after bridge
  if (status !== "idle") {
    return (
      <BridgeStatusPanel 
        status={status} 
        events={events} 
        error={error} 
        onReset={reset}
        amount={amount}
        recipient={recipientAddress}
      />
    )
  }

  const sourceToken = direction === "base-to-stacks" ? "USDC" : "sUSDC"
  const destToken = direction === "base-to-stacks" ? "sUSDC" : "USDC"
  const sourceChain = direction === "base-to-stacks" ? "Base" : "Stacks"
  const destChain = direction === "base-to-stacks" ? "Stacks" : "Base"

  return (
    <div className="rounded-xl border border-border bg-card">
      {/* Tabs */}
      <div className="flex justify-center border-b border-border py-3">
        <div className="flex rounded-lg bg-muted p-1">
          <button
            onClick={() => setMode("deposit")}
            className={`rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
              mode === "deposit"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Deposit
          </button>
          <button
            onClick={() => setMode("withdraw")}
            className={`rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
              mode === "withdraw"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Withdraw
          </button>
        </div>
      </div>

      <div className="p-6">
        {/* From / To Tokens */}
        <div className="mb-2 flex items-start justify-between">
          {/* From */}
          <div className="flex-1">
            <p className="mb-2 text-xs text-muted-foreground">From</p>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <USDCIcon className="h-6 w-6" />
                <span className="text-lg font-semibold">{sourceToken}</span>
              </div>
              <div className="flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1">
                {direction === "base-to-stacks" ? (
                  <BaseIcon className="h-4 w-4" />
                ) : (
                  <StacksIcon className="h-4 w-4" />
                )}
                <span className="text-xs font-medium">{sourceChain}</span>
              </div>
            </div>
          </div>

          {/* Swap button */}
          <button
            onClick={toggleDirection}
            className="mx-4 mt-6 rounded-full border border-border p-2 transition-colors hover:bg-muted"
          >
            <ArrowUpDown className="h-4 w-4" />
          </button>

          {/* To */}
          <div className="flex-1 text-right">
            <p className="mb-2 text-xs text-muted-foreground">To</p>
            <div className="flex items-center justify-end gap-3">
              <div className="flex items-center gap-2">
                <USDCIcon className="h-6 w-6" />
                <span className="text-lg font-semibold">{destToken}</span>
              </div>
              <div className="flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1">
                {direction === "base-to-stacks" ? (
                  <StacksIcon className="h-4 w-4" />
                ) : (
                  <BaseIcon className="h-4 w-4" />
                )}
                <span className="text-xs font-medium">{destChain}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Divider with arrow */}
        <div className="relative my-4 flex items-center justify-center">
          <div className="absolute left-0 right-0 border-t border-border" />
          <div className="relative rounded-full border border-border bg-card p-1.5">
            <ArrowDown className="h-3 w-3 text-muted-foreground" />
          </div>
        </div>

        {/* Source Address */}
        <div className="mb-4 rounded-lg bg-muted/50 px-4 py-3">
          <p className="mb-1 text-xs text-muted-foreground">Source address</p>
          <div className="flex items-center gap-2">
            {direction === "base-to-stacks" ? (
              <BaseIcon className="h-4 w-4" />
            ) : (
              <StacksIcon className="h-4 w-4" />
            )}
            {isConnected && address ? (
              <span className="font-mono text-sm">{address}</span>
            ) : (
              <span className="text-sm text-muted-foreground">Connect wallet to see address</span>
            )}
          </div>
        </div>

        {/* Amount Input */}
        <div className="mb-4 rounded-lg border border-border bg-card px-4 py-3">
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">Amount</p>
            <p className="text-xs text-muted-foreground">Available balance: {balance} USDC</p>
          </div>
          <div className="mt-1 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <USDCIcon className="h-5 w-5" />
              <Input
                type="number"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="h-auto w-32 border-0 bg-transparent p-0 text-xl font-semibold shadow-none focus-visible:ring-0"
              />
              <span className="text-muted-foreground">USDC</span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setAmount(balance)}
              className="h-7 px-2 text-xs"
            >
              Max
            </Button>
          </div>
        </div>

        {/* Divider with arrow */}
        <div className="relative my-4 flex items-center justify-center">
          <div className="absolute left-0 right-0 border-t border-border" />
          <div className="relative rounded-full border border-border bg-card p-1.5">
            <ArrowDown className="h-3 w-3 text-muted-foreground" />
          </div>
        </div>

        {/* Recipient Address */}
        <div className="mb-6 rounded-lg border border-border bg-card px-4 py-3">
          <p className="mb-1 text-xs text-muted-foreground">Recipient address</p>
          <div className="flex items-center gap-2">
            {direction === "base-to-stacks" ? (
              <StacksIcon className="h-4 w-4" />
            ) : (
              <BaseIcon className="h-4 w-4" />
            )}
            <Input
              type="text"
              placeholder={direction === "base-to-stacks" 
                ? "Paste Stacks address here" 
                : "Paste Base address here"}
              value={recipientAddress}
              onChange={(e) => setRecipientAddress(e.target.value)}
              className="h-auto border-0 bg-transparent p-0 text-sm shadow-none placeholder:text-muted-foreground focus-visible:ring-0"
            />
            {!stxConnected && direction === "base-to-stacks" && (
              <Button
                variant="default"
                size="sm"
                className="ml-auto shrink-0 bg-orange-500 text-xs text-white hover:bg-orange-600"
                onClick={() => setStxConnected(true)}
              >
                Or connect wallet
              </Button>
            )}
          </div>
          {recipientAddress && !isValidRecipient(recipientAddress) && (
            <p className="mt-2 text-xs text-destructive">
              {direction === "base-to-stacks" 
                ? "Invalid Stacks address. Must start with SP or ST."
                : "Invalid Base address. Must start with 0x and be 42 characters."}
            </p>
          )}
        </div>

        {/* Bridge Button */}
        <Button
          onClick={handleBridge}
          disabled={!canBridge}
          className="w-full rounded-full py-6 text-base font-medium"
          size="lg"
        >
          {!isConnected 
            ? "Connect Wallet" 
            : `Bridge ${sourceToken} to ${destChain}`}
        </Button>
      </div>
    </div>
  )
}
