import type { Metadata } from "next";
import "./globals.css";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "react-hot-toast";
import { ReduxProvider } from "@/redux";
import AuthSessionProvider from "@/components/providers/AuthSessionProvider";

// site (MojutMart) এর মতো একই font
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-jakarta", display: "swap" });

export const metadata: Metadata = {
  title: "ShodaiBari - Best Online Shopping Experience",
  description:
    "Shop fresh groceries and daily essentials at ShodaiBari with amazing deals and best prices.",
  keywords: "ecommerce, online grocery, shodai, shodaibari, daily essentials, best deals",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={jakarta.variable}>
      <body>
        <AuthSessionProvider>
          <ReduxProvider>
            <Toaster position="top-center" reverseOrder={false} />
            {children}
          </ReduxProvider>
        </AuthSessionProvider>
      </body>
    </html>
  );
}
