import { getDefaultConfig } from "@rainbow-me/rainbowkit"
import { base, baseSepolia } from "wagmi/chains"

export const config = getDefaultConfig({
  appName: "Cape4Labs Bridge",
  projectId: process.env.NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID || "demo",
  chains: [base, baseSepolia],
  ssr: true,
})

// Contract addresses
export const BRIDGE_CONTRACT = process.env.NEXT_PUBLIC_BRIDGE_CONTRACT || "0x00D707402Fa912592378e56Cad87E77456D8358a"
export const USDC_CONTRACT = process.env.NEXT_PUBLIC_USDC_CONTRACT || "0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238"
export const BRIDGE_API = process.env.NEXT_PUBLIC_BRIDGE_API || "http://localhost:8080"

// ABIs
export const USDC_ABI = [
  {
    name: "approve",
    inputs: [
      { name: "spender", type: "address" },
      { name: "value", type: "uint256" },
    ],
    outputs: [{ name: "", type: "bool" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    name: "balanceOf",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    name: "allowance",
    inputs: [
      { name: "owner", type: "address" },
      { name: "spender", type: "address" },
    ],
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
] as const

export const BRIDGE_ABI = [
  {
    name: "deposit",
    inputs: [
      { name: "token", type: "address" },
      { name: "amount", type: "uint256" },
      { name: "receiver", type: "string" },
    ],
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
] as const
