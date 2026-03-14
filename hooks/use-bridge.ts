"use client"

import { useState, useCallback, useEffect } from "react"
import { useAccount, useWriteContract, useReadContract, useWaitForTransactionReceipt } from "wagmi"
import { parseUnits, formatUnits } from "viem"
import { BRIDGE_CONTRACT, USDC_CONTRACT, USDC_ABI, BRIDGE_ABI, BRIDGE_API } from "@/lib/wagmi"

export type BridgeStatus = "idle" | "approving" | "depositing" | "detecting" | "confirmed" | "relaying" | "relayed" | "failed"

export interface BridgeEvent {
  status: string
  block?: number
  relay_tx?: string
  message?: string
  timestamp: number
}

export function useBridge() {
  const { address } = useAccount()
  const [status, setStatus] = useState<BridgeStatus>("idle")
  const [events, setEvents] = useState<BridgeEvent[]>([])
  const [currentTxHash, setCurrentTxHash] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Read USDC balance
  const { data: balance, refetch: refetchBalance } = useReadContract({
    address: USDC_CONTRACT as `0x${string}`,
    abi: USDC_ABI,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  })

  // Read allowance
  const { data: allowance, refetch: refetchAllowance } = useReadContract({
    address: USDC_CONTRACT as `0x${string}`,
    abi: USDC_ABI,
    functionName: "allowance",
    args: address ? [address, BRIDGE_CONTRACT as `0x${string}`] : undefined,
    query: { enabled: !!address },
  })

  // Write contracts
  const { writeContractAsync: approve, data: approveTxHash } = useWriteContract()
  const { writeContractAsync: deposit, data: depositTxHash } = useWriteContract()

  // Wait for transactions
  const { isSuccess: approveSuccess } = useWaitForTransactionReceipt({
    hash: approveTxHash,
  })

  const { isSuccess: depositSuccess } = useWaitForTransactionReceipt({
    hash: depositTxHash,
  })

  // SSE connection for events
  const subscribeToEvents = useCallback((txHash: string) => {
    const eventSource = new EventSource(`${BRIDGE_API}/api/bridge/events/${txHash}`)
    
    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        setEvents((prev) => [...prev, { ...data, timestamp: Date.now() }])
        
        if (data.status === "detected") {
          setStatus("detecting")
        } else if (data.status === "confirmed") {
          setStatus("confirmed")
        } else if (data.status === "relaying") {
          setStatus("relaying")
        } else if (data.status === "relayed") {
          setStatus("relayed")
          eventSource.close()
        } else if (data.status === "failed") {
          setStatus("failed")
          setError(data.message || "Bridge failed")
          eventSource.close()
        }
      } catch {
        console.error("Failed to parse SSE event")
      }
    }

    eventSource.onerror = () => {
      eventSource.close()
    }

    return () => eventSource.close()
  }, [])

  // Bridge flow
  const bridge = useCallback(
    async (amount: string, receiver: string) => {
      if (!address) {
        setError("Please connect your wallet")
        return
      }

      setError(null)
      setEvents([])
      const amountWei = parseUnits(amount, 6) // USDC has 6 decimals

      try {
        // Step 1: Check and approve if needed
        const currentAllowance = allowance as bigint | undefined
        if (!currentAllowance || currentAllowance < amountWei) {
          setStatus("approving")
          await approve({
            address: USDC_CONTRACT as `0x${string}`,
            abi: USDC_ABI,
            functionName: "approve",
            args: [BRIDGE_CONTRACT as `0x${string}`, amountWei],
          })
          
          // Wait for approval to be mined
          await new Promise<void>((resolve) => {
            const checkApproval = setInterval(async () => {
              const result = await refetchAllowance()
              if (result.data && (result.data as bigint) >= amountWei) {
                clearInterval(checkApproval)
                resolve()
              }
            }, 2000)
          })
        }

        // Step 2: Deposit
        setStatus("depositing")
        const depositTx = await deposit({
          address: BRIDGE_CONTRACT as `0x${string}`,
          abi: BRIDGE_ABI,
          functionName: "deposit",
          args: [USDC_CONTRACT as `0x${string}`, amountWei, receiver],
        })

        setCurrentTxHash(depositTx)

        // Step 3: Notify backend
        await fetch(`${BRIDGE_API}/api/bridge/deposit`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            tx_hash: depositTx,
            sender: address,
            receiver,
            amount: amountWei.toString(),
          }),
        })

        // Step 4: Subscribe to events
        subscribeToEvents(depositTx)
        
        // Refetch balance
        refetchBalance()

      } catch (err) {
        setStatus("failed")
        setError(err instanceof Error ? err.message : "Transaction failed")
      }
    },
    [address, allowance, approve, deposit, refetchAllowance, refetchBalance, subscribeToEvents]
  )

  const formattedBalance = balance ? formatUnits(balance as bigint, 6) : "0.00"

  return {
    balance: formattedBalance,
    status,
    events,
    currentTxHash,
    error,
    bridge,
    reset: () => {
      setStatus("idle")
      setEvents([])
      setError(null)
      setCurrentTxHash(null)
    },
  }
}

// Hook for fetching bridge history
export function useBridgeHistory() {
  const { address } = useAccount()
  const [history, setHistory] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  const fetchHistory = useCallback(async () => {
    if (!address) return
    setLoading(true)
    try {
      const res = await fetch(`${BRIDGE_API}/api/bridge/history/${address}`)
      const data = await res.json()
      setHistory(data || [])
    } catch {
      console.error("Failed to fetch history")
    } finally {
      setLoading(false)
    }
  }, [address])

  useEffect(() => {
    fetchHistory()
  }, [fetchHistory])

  return { history, loading, refetch: fetchHistory }
}
