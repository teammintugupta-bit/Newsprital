import Link from "next/link";
import { AuthShell } from "@/components/public/auth-shell";
import { verifyEmail } from "@/lib/auth/actions";

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string; token?: string }>;
}) {
  const { email, token } = await searchParams;
  const result =
    email && token
      ? await verifyEmail(email, token)
      : { ok: false as const, error: "Invalid verification link" };

  return (
    <AuthShell title="Email Verification">
      <p className={result.ok ? "text-green-600" : "text-brand-600"}>
        {result.ok ? result.message : result.error}
      </p>
      <Link href="/login" className="inline-block mt-6 text-brand-600 font-medium hover:underline">
        Go to login →
      </Link>
    </AuthShell>
  );
}
