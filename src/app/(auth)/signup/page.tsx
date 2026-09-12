import Link from "next/link";
import { signUpWithPassword } from "@/app/(auth)/actions";

type PageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};

export default async function SignupPage({ searchParams }: PageProps) {
  const params = await searchParams;

  return (
    <main className="ui-page mx-auto flex w-full max-w-md flex-col justify-center px-6 py-12">
      <h1 className="text-3xl font-semibold">Crea account</h1>
      <p className="ui-muted mt-2 text-sm">Partiamo da email e password.</p>

      {params.error ? (
        <p className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {params.error}
        </p>
      ) : null}

      <form action={signUpWithPassword} className="mt-6 space-y-3">
        <input
          name="email"
          type="email"
          required
          placeholder="Email"
          className="ui-input text-sm"
        />
        <input
          name="password"
          type="password"
          required
          minLength={8}
          placeholder="Password (min 8 caratteri)"
          className="ui-input text-sm"
        />
        <button type="submit" className="ui-btn-primary w-full rounded-xl text-sm">
          Registrati
        </button>
      </form>

      <p className="ui-muted mt-6 text-sm">
        Hai gia un account?{" "}
        <Link href="/login" className="ui-link font-medium">
          Accedi
        </Link>
      </p>
    </main>
  );
}
