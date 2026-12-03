/**
 * WebServicers — /register
 * Email/password registration + OAuth buttons. Honors ?redirect=.
 * Per 05-DATABASE-AND-API-ARCHITECTURE.md Section 3.1.
 */

import Link from "next/link";
import RegisterForm from "@/components/auth/RegisterForm";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const resolved = await searchParams;
  const redirect = Array.isArray(resolved.redirect)
    ? resolved.redirect[0]
    : resolved.redirect ?? "/dashboard";

  return (
    <div className="bg-[var(--ws-background)] text-[var(--ws-foreground)] min-h-svh">
      <section className="px-6 py-12 lg:px-12 lg:py-20">
        <div className="mx-auto max-w-md">
          <div className="text-center mb-10">
            <Link href="/" className="inline-block mb-6">
              <span className="w-8 h-8 rounded bg-[var(--ws-brand-mint)] text-[var(--ws-dark-surface)] flex items-center justify-center text-xs font-bold">W</span>
            </Link>
            <h1 className="text-3xl font-bold mb-2">Create account</h1>
            <p className="text-[var(--ws-text-secondary)]">Join WebServicers today</p>
          </div>

          <RegisterForm redirect={redirect} />
        </div>
      </section>
    </div>
  );
}
