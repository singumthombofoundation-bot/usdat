import { requireAdmin } from "@/lib/admin";
import { getSiteLogo, getSiteSetting } from "@/lib/site-settings";
import BrandingForm from "./components/BrandingForm";

export const dynamic = "force-dynamic";

export default async function AdminBrandingPage() {
  await requireAdmin();
  const [logo, trc20, erc20, eth, btc] = await Promise.all([
    getSiteLogo(),
    getSiteSetting("crypto_trc20_address"),
    getSiteSetting("crypto_erc20_address"),
    getSiteSetting("crypto_eth_address"),
    getSiteSetting("crypto_btc_address"),
  ]);

  return (
    <div>
      <h1 className="text-xl font-bold mb-1">Branding & Payments</h1>
      <p className="text-sm text-muted-foreground mb-5">Manage app logo and crypto deposit addresses.</p>
      <BrandingForm
        initialLogoUrl={logo.url}
        initialCrypto={{ TRC20: trc20 ?? "", ERC20: erc20 ?? "", ETH: eth ?? "", BTC: btc ?? "" }}
      />
    </div>
  );
}
