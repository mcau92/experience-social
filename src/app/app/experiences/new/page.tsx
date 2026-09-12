import Link from "next/link";
import { createExperience } from "@/app/app/experiences/actions";
import { ExperienceForm } from "@/app/app/experiences/experience-form";

type PageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};

export default async function NewExperiencePage({ searchParams }: PageProps) {
  const params = await searchParams;

  return (
    <section className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Nuova esperienza</h1>
        <Link href="/app/experiences" className="ui-link text-sm">
          Torna alla lista
        </Link>
      </div>

      {params.error ? (
        <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {params.error}
        </p>
      ) : null}

      <ExperienceForm action={createExperience} submitLabel="Salva esperienza" />
    </section>
  );
}
