import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { getSiteSetting } from "@/lib/site-settings";
import { ArrowDownToLine } from "lucide-react";
import RechargeClient from "./components/RechargeClient";

export const dynamic = "force-dynamic";

export default async function RechargePage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  const [trc20, erc20, eth, btc] = await Promise.all([
    getSiteSetting("crypto_trc20_address"),
    getSiteSetting("crypto_erc20_address"),
    getSiteSetting("crypto_eth_address"),
    getSiteSetting("crypto_btc_address"),
  ]);

  return (
    <div className="px-4 pt-4 pb-8">
      <h1 className="text-lg font-bold mb-4 flex items-center gap-2">
        <ArrowDownToLine size={20} className="text-primary" /> Recharge
      </h1>
      <RechargeClient
        addresses={{
          TRC20: trc20 ?? "",
          ERC20: erc20 ?? "",
          ETH: eth ?? "",
          BTC: btc ?? "",
        }}
      />
    </div>
  );
}