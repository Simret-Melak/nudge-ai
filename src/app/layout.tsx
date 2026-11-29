import type { Metadata } from "next";
import { Source_Sans_3 } from "next/font/google";
import { NavTabs } from "@/components/NavTabs";
import { RemindersProvider } from "@/components/RemindersProvider";
import "./globals.css";

const sourceSans = Source_Sans_3({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Nudge",
  description: "A simple, calm to-do list that nudges you at the right time.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sourceSans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <RemindersProvider>
          <div className="mx-auto flex w-full max-w-lg flex-1 flex-col px-4 pb-10 pt-6 sm:px-6">
            <header className="mb-6 space-y-4">
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-[var(--accent)]">
                  Nudge
                </h1>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  Capture tasks. Get a gentle reminder when it matters.
                </p>
              </div>
              <NavTabs />
            </header>
            <main className="flex-1">{children}</main>
          </div>
        </RemindersProvider>
      </body>
    </html>
  );
}
