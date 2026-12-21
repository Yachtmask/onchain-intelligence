import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ONCHAIN INTELLIGENCE",
  description:
    "Solana on-chain investigation and blockchain intelligence platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
