import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import { ToastProvider } from "@/components/ToastProvider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: {
    default: "StayShield | Per-Night Short-Term Rental Protection",
    template: "%s | StayShield",
  },
  description:
    "Automated per-night property damage protection for Airbnb, Vrbo, Booking.com, and Direct short-term rental hosts.",
  keywords: [
    "short-term rental insurance",
    "Airbnb host protection",
    "per-night property insurance",
    "StayShield",
  ],
  openGraph: {
    title: "StayShield | Per-Night Short-Term Rental Protection",
    description:
      "Insure occupied guest nights automatically via iCal sync, activate coverage per stay, and settle damage claims transparently.",
    type: "website",
    siteName: "StayShield",
  },
  twitter: {
    card: "summary_large_image",
    title: "StayShield | Per-Night Short-Term Rental Protection",
    description:
      "Insure occupied guest nights automatically via iCal sync and manage claims in one ledger.",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ToastProvider>{children}</ToastProvider>
        <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
