"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Copy, Check, Wallet, ArrowDownToLine } from "lucide-react";
import { toast } from "@/components/ui/Toast";
import { rechargeWallet } from "@/actions/wallet";

type CryptoKey = "TRC20" | "ERC20" | "ETH" | "BTC";

const CRYPTO_OPTIONS: { key: CryptoKey; label: string; network: string; hint: string }[] = [
  { key: "TRC20", label: "USDT (TRC20)", network: "Tron / TRC20", hint: "Send only USDT on Tron (TRC20)." },
  { key: "ERC20", label: "USDT (ERC20)", network: "Ethereum / ERC20", hint: "Send only USDT on Ethereum (ERC20)." },
  { key: "ETH", label: "ETH", network: "Ethereum", hint: "Send only native ETH on Ethereum." },
  { key: "BTC", label: "BTC", network: "Bitcoin", hint: "Send only BTC on Bitcoin network." },
];

const AMOUNTS = [20, 50, 100, 200, 500, 1000];

export default function RechargeClient({ addresses }: { addresses: Record<CryptoKey, string> }) {
  const router = useRouter();
  const [method, setMethod] = useState<CryptoKey>("TRC20");
  const [amount, setAmount] = useState<number | "">("");
  const [txId, setTxId] = useState("");
  const [copied, setCopied] = useState(false);
  const [pending, startTransition] = useTransition();

  const selected = CRYPTO_OPTIONS.find((o) => o.key === method)!;
  const address = addresses[method] || "";

  function copyAddress() {
    if (!address) return;
    navigator.clipboard.writeText(address).then(() => {
      setCopied(true);
      toast("Address copied", "success");
      setTimeout(() => setCopied(false), 1500);
    }).catch(() => toast("Copy failed", "error"));
  }

  function submit() {
    const n = Number(amount);
    if (!Number.isFinite(n) || n < 10) { toast("Minimum recharge is $10", "error"); return; }
    startTransition(async () => {
      const res = await rechargeWallet({ amount: n, paymentMethod: method, transactionId: txId.trim() || undefined });
      if (res.success) {
        toast("Recharge request submitted for review", "success");
        setAmount("");
        setTxId("");
        router.refresh();
      } else {
        toast(res.error || "Failed to submit", "error");
      }
    });
  }

  return (
    <div className="space-y-4">
      <div className="bg-card border border-card-border rounded-2xl p-4">
        <p className="text-xs font-semibold text-muted-foreground mb-3">Select Crypto</p>
        <div className="grid grid-cols-2 gap-2">
          {CRYPTO_OPTIONS.map((o) => (
            <button
              key={o.key}
              onClick={() => setMethod(o.key)}
              className={`px-3 py-2.5 rounded-xl border text-sm font-medium transition-all ${method === o.key ? "border-primary bg-primary/5 text-primary" : "border-card-border text-muted-foreground"}`}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-card border border-card-border rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <Wallet size={16} className="text-primary" />
          <p className="text-sm font-semibold">{selected.label} Deposit Address</p>
        </div>
        <p className="text-[11px] text-muted-foreground mb-3">{selected.network} · {selected.hint}</p>
        {address ? (
          <div className="flex items-center gap-2 bg-muted/40 rounded-xl px-3 py-2.5">
            <p className="text-xs font-mono break-all flex-1 text-foreground">{address}</p>
            <button onClick={copyAddress} className="p-2 rounded-lg hover:bg-primary/10 text-muted-foreground hover:text-primary flex-shrink-0" title="Copy">
              {copied ? <Check size={16} className="text-success" /> : <Copy size={16} />}
            </button>
          </div>
        ) : (
          <div className="bg-warning/10 text-warning text-xs rounded-xl px-3 py-2.5">
            Deposit address not configured yet. Please contact admin.
          </div>
        )}
      </div>

      <div className="bg-card border border-card-border rounded-2xl p-4 space-y-4">
        <div>
          <label className="text-xs font-semibold text-muted-foreground mb-2 block">Amount (USD)</label>
          <div className="grid grid-cols-3 gap-2 mb-2">
            {AMOUNTS.map((a) => (
              <button key={a} onClick={() => setAmount(a)} className={`py-2 rounded-lg border text-sm font-medium ${amount === a ? "border-primary bg-primary/5 text-primary" : "border-card-border text-muted-foreground"}`}>
                ${a}
              </button>
            ))}
          </div>
          <input
            type="number"
            min={10}
            value={amount}
            onChange={(e) => setAmount(e.target.value === "" ? "" : Number(e.target.value))}
            placeholder="Enter amount"
            className="w-full px-3 py-2.5 rounded-xl border border-card-border text-sm bg-card focus:border-primary outline-none"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Transaction / Hash ID (optional)</label>
          <input
            value={txId}
            onChange={(e) => setTxId(e.target.value)}
            placeholder="Paste tx hash after sending"
            className="w-full px-3 py-2.5 rounded-xl border border-card-border text-sm bg-card focus:border-primary outline-none font-mono"
          />
        </div>
        <button
          onClick={submit}
          disabled={pending || !address}
          className="w-full py-3 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary-dark transition-colors disabled:opacity-60 inline-flex items-center justify-center gap-2"
        >
          <ArrowDownToLine size={16} /> {pending ? "Submitting..." : "Submit Recharge Request"}
        </button>
        <p className="text-[11px] text-muted-foreground text-center">Send crypto to the address above, then submit your request. Admin will verify and credit your wallet.</p>
      </div>
    </div>
  );
}
