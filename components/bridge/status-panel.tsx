"use client"

import { CheckCircle2, Circle, Loader2, XCircle, ArrowLeft, ExternalLink } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { BridgeStatus, BridgeEvent } from "@/hooks/use-bridge"
import { cn } from "@/lib/utils"

interface StatusPanelProps {
  status: BridgeStatus
  events: BridgeEvent[]
  error: string | null
  onReset: () => void
  amount: string
  recipient: string
}

const STATUS_STEPS = [
  { key: "approving", label: "Approving USDC", description: "Waiting for approval transaction..." },
  { key: "depositing", label: "Depositing", description: "Confirm deposit in your wallet..." },
  { key: "detecting", label: "Transaction Detected", description: "Bridge is watching your transaction..." },
  { key: "confirmed", label: "Confirmed", description: "Waiting for quorum confirmation..." },
  { key: "relaying", label: "Relaying", description: "Sending to destination network..." },
  { key: "relayed", label: "Complete!", description: "Your tokens have been bridged successfully" },
]

export function BridgeStatusPanel({ 
  status, 
  events, 
  error, 
  onReset,
  amount,
  recipient
}: StatusPanelProps) {
  const currentStepIndex = STATUS_STEPS.findIndex(s => s.key === status)
  const isFailed = status === "failed"
  const isComplete = status === "relayed"

  const latestRelayTx = events.find(e => e.relay_tx)?.relay_tx

  return (
    <div className="mx-auto max-w-lg">
      <div className="rounded-2xl border-2 border-border bg-card p-6">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <button 
            onClick={onReset}
            className="flex items-center gap-2 text-lg text-muted-foreground hover:text-card-foreground"
          >
            <ArrowLeft className="h-5 w-5" />
            Back
          </button>
          <span className="text-lg text-card-foreground">
            {amount} USDC
          </span>
        </div>

        {/* Progress Steps */}
        <div className="space-y-3">
          {STATUS_STEPS.map((step, index) => {
            const isActive = step.key === status
            const isCompleted = currentStepIndex > index || isComplete
            const isPending = currentStepIndex < index && !isFailed

            return (
              <div 
                key={step.key}
                className={cn(
                  "flex items-center gap-4 rounded-xl border-2 p-4 transition-all",
                  isActive && "border-primary bg-primary/5",
                  isCompleted && "border-green-500/30 bg-green-500/5",
                  isPending && "border-border bg-muted/20 opacity-50"
                )}
              >
                <div>
                  {isCompleted ? (
                    <CheckCircle2 className="h-6 w-6 text-green-500" />
                  ) : isActive ? (
                    isFailed ? (
                      <XCircle className="h-6 w-6 text-destructive" />
                    ) : (
                      <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    )
                  ) : (
                    <Circle className="h-6 w-6 text-muted-foreground/30" />
                  )}
                </div>
                <div className="flex-1">
                  <p className={cn(
                    "text-xl",
                    isActive ? "text-card-foreground" : isCompleted ? "text-green-600" : "text-muted-foreground"
                  )}>
                    {step.label}
                  </p>
                  {isActive && !isFailed && (
                    <p className="text-base text-muted-foreground">
                      {step.description}
                    </p>
                  )}
                  {isActive && isFailed && (
                    <p className="text-base text-destructive">
                      {error}
                    </p>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {/* Event Log */}
        {events.length > 0 && (
          <div className="mt-6 rounded-xl border-2 border-border bg-muted/20 p-4">
            <p className="mb-3 text-base text-muted-foreground">Live Updates</p>
            <div className="max-h-32 space-y-2 overflow-y-auto">
              {events.map((event, i) => (
                <div key={i} className="flex items-start gap-2 text-base">
                  <span className="text-muted-foreground">
                    {new Date(event.timestamp).toLocaleTimeString()}
                  </span>
                  <span className="text-card-foreground">
                    {formatEventMessage(event)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Completion */}
        {isComplete && latestRelayTx && (
          <div className="mt-6 rounded-xl border-2 border-green-500/30 bg-green-500/10 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xl text-green-600">Bridge Complete!</p>
                <p className="text-base text-muted-foreground">
                  Sent to {truncateAddress(recipient)}
                </p>
              </div>
              <a
                href={`https://explorer.stacks.co/txid/${latestRelayTx}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-lg text-secondary hover:underline"
              >
                View
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>
        )}

        {/* Actions */}
        {(isFailed || isComplete) && (
          <div className="mt-6">
            <Button 
              onClick={onReset} 
              className="w-full rounded-xl border-2 border-border bg-muted py-6 text-xl text-card-foreground hover:bg-muted/80"
              variant="ghost"
            >
              {isFailed ? "Try Again" : "Make Another Transfer"}
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

function formatEventMessage(event: BridgeEvent): string {
  switch (event.status) {
    case "detected":
      return `Transaction detected in block ${event.block || "pending"}`
    case "confirmed":
      return "Transaction confirmed"
    case "relaying":
      return "Relaying to destination..."
    case "relayed":
      return `Bridged! TX: ${truncateAddress(event.relay_tx || "")}`
    case "failed":
      return event.message || "Bridge failed"
    default:
      return event.status
  }
}

function truncateAddress(addr: string): string {
  if (!addr) return ""
  return `${addr.slice(0, 8)}...${addr.slice(-6)}`
}
