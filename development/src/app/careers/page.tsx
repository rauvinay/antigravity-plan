/**
 * WebServicers — /careers
 * Careers page.
 */

import Link from "next/link";

export default function CareersPage() {
  return (
    <div className="bg-[var(--ws-background)] text-[var(--ws-foreground)] min-h-svh">
      <section className="px-6 py-12 lg:px-12 lg:py-20">
        <div className="mx-auto max-w-4xl">
          <div className="text-center mb-16">
            <Link href="/" className="inline-block mb-6">
              <span className="w-8 h-8 rounded bg-[var(--ws-brand-mint)] text-[var(--ws-dark-surface)] flex items-center justify-center text-xs font-bold">W</span>
            </Link>
            <h1 className="text-3xl font-bold mb-2">Careers</h1>
            <p className="text-[var(--ws-text-secondary)]">Join our growing team.</p>
          </div>

          <div className="space-y-6">
            {[
              { role: "Senior Full-Stack Engineer", loc: "Remote", type: "Full-time" },
              { role: "Product Manager", loc: "San Francisco, CA", type: "Full-time" },
              { role: "DevOps Engineer", loc: "Remote", type: "Full-time" },
              { role: "Customer Success Manager", loc: "Remote", type: "Full-time" },
            ].map((job) => (
              <div
                key={job.role}
                className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]"
              >
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-bold text-base">{job.role}</h3>
                  <span className="text-xs font-mono-label text-[var(--ws-brand-mint)]">{job.type}</span>
                </div>
                <p className="text-sm text-[var(--ws-text-secondary)]">{job.loc}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link href="/contact?topic=careers" className="px-8 py-4 bg-[var(--ws-brand-lilac-deep)] text-white font-bold rounded-[var(--radius-control)] hover:bg-[#4d55c2] transition-colors">
              Apply Now
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
