import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-cream px-5 py-6 sm:px-8 lg:px-10">
      <div className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-line pb-5">
          <Link
            href="/"
            className="flex items-center gap-3"
            aria-label="NUV Aesthetics — home"
          >
            <span className="font-display text-[1.65rem] font-semibold leading-none tracking-[-0.045em] text-ink">
              NUV
              <sup className="ml-0.5 text-[0.48em] font-medium">®</sup>
            </span>
            <span className="hidden h-5 w-px bg-line-dark sm:block" />
            <span className="hidden text-[0.5625rem] font-semibold uppercase tracking-[0.17em] text-muted sm:block">
              Aesthetics · under NUV® Studio
            </span>
          </Link>
          <p className="eyebrow text-muted">404</p>
        </header>

        <section className="grid flex-1 items-center gap-10 py-16 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="eyebrow text-muted">A quiet detour</p>
            <h1 className="mt-5 font-display text-[3.1rem] font-medium leading-[0.92] tracking-[-0.045em] text-ink sm:text-[5rem] lg:text-[6.5rem]">
              This page has
              <br />
              <span className="text-muted">stepped out.</span>
            </h1>
            <p className="mt-6 max-w-lg text-[0.95rem] leading-[1.8] text-muted">
              The page you were looking for could not be found. Return to the
              clinic, or explore the doctor workspace and a sample patient
              portal instead.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/" className="btn btn-dark">
                <ArrowLeft size={15} strokeWidth={1.8} />
                Back to NUV Aesthetics
              </Link>
              <Link href="/demo" className="btn btn-outline">
                Clinic demo
                <ArrowUpRight size={15} strokeWidth={1.8} />
              </Link>
              <Link href="/patient/nuv-1042" className="btn btn-outline">
                Patient portal
                <ArrowUpRight size={15} strokeWidth={1.8} />
              </Link>
            </div>
          </div>
          <div className="hidden lg:col-span-4 lg:block">
            <div className="rounded-[1.75rem] border border-line bg-sand p-7">
              <p className="eyebrow text-muted">Patient portals</p>
              <ul className="mt-4 space-y-2.5">
                {[
                  ["nuv-1042", "Sofia Meier"],
                  ["nuv-1043", "Julien Moreau"],
                  ["nuv-1044", "Amara Okafor"],
                  ["nuv-1046", "Noor Al-Hassan"],
                ].map(([id, name]) => (
                  <li key={id}>
                    <Link
                      href={`/patient/${id}`}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-ivory px-4 py-3 text-sm text-ink transition-colors hover:border-ink/25"
                    >
                      <span>{name}</span>
                      <span className="text-[0.625rem] font-semibold uppercase tracking-[0.12em] text-muted">
                        {id}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <footer className="flex flex-col gap-2 border-t border-line py-5 text-[0.6875rem] text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} NUV Aesthetics — under NUV® Studio.</p>
          <p>Demo experience · Not for medical use</p>
        </footer>
      </div>
    </main>
  );
}
