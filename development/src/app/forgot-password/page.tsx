/**
 * WebServicers — /forgot-password
 * Request a password reset link. Honors ?redirect=.
 */

import Link from "next/link";
import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm";

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const resolved = await searchParams;
  const redirect = Array.isArray(resolved.redirect)
    ? resolved.redirect[0]
    : resolved.redirect ?? "/login";

  return (
    <div className="bg-[var(--ws-background)] text-[var(--ws-foreground)] min-h-svh">
      <section className="px-6 py-12 lg:px-12 lg:py-20">
        <div className="mx-auto max-w-md">
          <div className="text-center mb-10">
            <Link href="/" className="inline-block mb-6">
              <span className="w-8 h-8 rounded bg-[var(--ws-brand-mint)] text-[var(--ws-dark-surface)] flex items-center justify-center text-xs font-bold">W</span>
            </Link>
            <h1 className="text-3xl font-bold mb-2">Forgot password</h1>
            <p className="text-[var(--ws-text-secondary)]">Enter your email to reset your password</p>
          </div>

          <ForgotPasswordForm redirect={redirect} />
        </div>
      </section>
    </div>
  );
}
