import Link from "next/link";
import { signInWithOAuth, signInWithPassword } from "@/app/(auth)/actions";

type PageProps = {
  searchParams: Promise<{
    error?: string;
    message?: string;
  }>;
};

export default async function LoginPage({ searchParams }: PageProps) {
  const params = await searchParams;

  return (
    <main className="ui-page mx-auto flex w-full max-w-md flex-col justify-center px-6 py-12">
      <h1 className="text-3xl font-semibold">Accedi</h1>
      <p className="ui-muted mt-2 text-sm">
        Entra con email/password oppure con un social provider.
      </p>

      {params.error ? (
        <p className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {params.error}
        </p>
      ) : null}

      {params.message ? (
        <p className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
          {params.message}
        </p>
      ) : null}

      <form action={signInWithPassword} className="mt-6 space-y-3">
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
          placeholder="Password"
          className="ui-input text-sm"
        />
        <button type="submit" className="ui-btn-primary w-full rounded-xl text-sm">
          Accedi con email
        </button>
      </form>

      <div className="mt-4 grid gap-2">
        <form action={signInWithOAuth}>
          <input type="hidden" name="provider" value="google" />
          <button type="submit" className="ui-btn-secondary w-full rounded-xl text-sm">
            Continua con Google
          </button>
        </form>
        <form action={signInWithOAuth}>
          <input type="hidden" name="provider" value="apple" />
          <button type="submit" className="ui-btn-secondary w-full rounded-xl text-sm">
            Continua con Apple
          </button>
        </form>
      </div>

      <p className="ui-muted mt-6 text-sm">
        Non hai un account?{" "}
        <Link href="/signup" className="ui-link font-medium">
          Registrati
        </Link>
      </p>
    </main>
  );
}
