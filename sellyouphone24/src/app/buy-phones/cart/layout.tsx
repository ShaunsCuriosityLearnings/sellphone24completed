import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Store Cart",
  robots: { index: false, follow: false },
};

export default function BuyCartLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

