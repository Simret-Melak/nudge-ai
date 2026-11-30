import { NavTabs } from "@/components/NavTabs";
import { RemindersProvider } from "@/components/RemindersProvider";
import { LogoutButton } from "@/components/LogoutButton";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RemindersProvider>
      <div className="mx-auto flex w-full max-w-lg flex-1 flex-col px-4 pb-10 pt-6 sm:px-6">
        <header className="mb-6 space-y-4">

          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-[var(--accent)]">
                Nudge
              </h1>

              <p className="mt-1 text-sm text-[var(--muted)]">
                Capture tasks. Get a gentle reminder when it matters.
              </p>
            </div>

            <LogoutButton />
          </div>

          <NavTabs />
        </header>

        <main className="flex-1">{children}</main>
      </div>
    </RemindersProvider>
  );
}
