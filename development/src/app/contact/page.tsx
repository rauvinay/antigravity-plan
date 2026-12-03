/**
 * WebServicers — /contact
 * General contact form. Reads ?topic=, ?role=, ?service= from query.
 * Server component for data loading.
 */

import Link from "next/link";

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const resolved = await searchParams;
  const topicParam = Array.isArray(resolved.topic) ? resolved.topic[0] : resolved.topic;
  const roleParam = Array.isArray(resolved.role) ? resolved.role[0] : resolved.role;

  const topics = [
    { value: "sales", label: "Sales & Pricing" },
    { value: "support", label: "Technical Support" },
    { value: "billing", label: "Billing & Payments" },
    { value: "partnership", label: "Partnerships" },
    { value: "other", label: "Other" },
  ];

  const roles = [
    { value: "owner", label: "Business Owner" },
    { value: "marketing", label: "Marketing Manager" },
    { value: "developer", label: "Developer" },
    { value: "executive", label: "Executive" },
    { value: "other", label: "Other" },
  ];

  return (
    <div className="bg-[var(--ws-background)] text-[var(--ws-foreground)] min-h-svh">
      <section className="px-6 py-12 lg:px-12 lg:py-20">
        <div className="mx-auto max-w-3xl">
          <div className="text-center mb-12">
            <Link href="/" className="inline-block mb-6">
              <span className="w-8 h-8 rounded bg-[var(--ws-brand-mint)] text-[var(--ws-dark-surface)] flex items-center justify-center text-xs font-bold">W</span>
            </Link>
            <h1 className="text-3xl font-bold mb-2">Contact Us</h1>
            <p className="text-[var(--ws-text-secondary)]">We&apos;d love to hear from you.</p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12">
            <div className="space-y-8">
              <div>
                <h2 className="text-2xl font-bold mb-4">Get in Touch</h2>
                <p className="text-[var(--ws-text-secondary)] mb-4">
                  Send us a message and our team will respond within one business day.
                </p>
              </div>

              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <span className="w-8 h-8 rounded bg-[var(--ws-brand-lilac-soft)] flex items-center justify-center text-[var(--ws-brand-lilac-deep)] text-xs font-bold flex-shrink-0">
                    @
                  </span>
                  <div>
                    <h3 className="font-bold text-base">Email</h3>
                    <p className="text-[var(--ws-text-secondary)] text-sm">support@webservicers.example</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <span className="w-8 h-8 rounded bg-[var(--ws-brand-lilac-soft)] flex items-center justify-center text-[var(--ws-brand-lilac-deep)] text-xs font-bold flex-shrink-0">
                    #
                  </span>
                  <div>
                    <h3 className="font-bold text-base">Phone</h3>
                    <p className="text-[var(--ws-text-secondary)] text-sm">+1 (555) 010-0101</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <span className="w-8 h-8 rounded bg-[var(--ws-brand-lilac-soft)] flex items-center justify-center text-[var(--ws-brand-lilac-deep)] text-xs font-bold flex-shrink-0">
                    <span className="text-[12px]">&#127968;</span>
                  </span>
                  <div>
                    <h3 className="font-bold text-base">Address</h3>
                    <p className="text-[var(--ws-text-secondary)] text-sm">
                      123 WebServicers Way, San Francisco, CA 94105
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <form className="space-y-6 p-8 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
              <div className="space-y-2">
                <label className="block text-xs font-mono-label text-[var(--ws-text-secondary)] mb-1">Full name</label>
                <input
                  type="text"
                  required
                  className="w-full h-10 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-2 text-sm font-mono-label focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)]"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-mono-label text-[var(--ws-text-secondary)] mb-1">Email address</label>
                <input
                  type="email"
                  required
                  className="w-full h-10 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-2 text-sm font-mono-label focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)]"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-mono-label text-[var(--ws-text-secondary)] mb-1">Topic</label>
                <select
                  defaultValue={topicParam || ""}
                  className="w-full h-10 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-2 text-sm font-mono-label focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)]"
                >
                  <option value="">Select a topic</option>
                  {topics.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-mono-label text-[var(--ws-text-secondary)] mb-1">Your role</label>
                <select
                  defaultValue={roleParam || ""}
                  className="w-full h-10 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-2 text-sm font-mono-label focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)]"
                >
                  <option value="">Select your role</option>
                  {roles.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-mono-label text-[var(--ws-text-secondary)] mb-1">Message</label>
                <textarea
                  required
                  rows={5}
                  className="w-full h-48 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-2 text-sm font-mono-label focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-[var(--radius-control)] bg-[var(--ws-brand-lilac-deep)] text-white font-bold text-sm hover:bg-[#4d55c2] transition-colors"
              >
                Send Message
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
