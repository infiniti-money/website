import type { Metadata } from "next";
import Storefront from "@/components/shop/storefront";
import { catalogPage, catalogCounts, shopSettings, integrations } from "@/lib/server";
import { publicPosts } from "@/lib/articles";
import { walletAvailability } from "@/lib/wallet-server";
export const metadata: Metadata = { alternates: { canonical: "/" } };
export const dynamic = "force-dynamic";
export default async function Home() {
  const [initialPage, counts, settings, posts, wallets] = await Promise.all([
    catalogPage(new URLSearchParams()),
    catalogCounts(),
    shopSettings(),
    publicPosts(3, true),
    walletAvailability(),
  ]);
  return (
    <Storefront
      initialPage={initialPage}
      counts={counts}
      settings={settings}
      connected={{ ...integrations(), ...wallets }}
      posts={posts}
    />
  );
}
