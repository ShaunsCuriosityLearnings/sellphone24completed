import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Buy Pre-Owned Phones & Electronics in Dubai",
    template: "%s | SellPhoneCash",
  },
  description:
    "Shop individually inspected pre-owned iPhones, Samsung Galaxy phones, MacBooks, iPads, and consoles in Dubai. Clean IMEI, factory unlocked, ready for immediate purchase.",
  alternates: {
    canonical: "/buy-phones",
  },
  openGraph: {
    title: "Buy Pre-Owned Phones & Electronics in Dubai | SellPhoneCash",
    description:
      "Individually inspected pre-owned phones, tablets, laptops, and consoles available in Dubai.",
    url: "https://www.sellphonecash.com/buy-phones",
  },
};

export default function BuyPhonesRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

