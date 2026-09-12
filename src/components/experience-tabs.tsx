import Link from "next/link";

type TabKey = "general" | "days";

// Rendered like spreadsheet-style sheet tabs sitting on top of the content panel below them.
export function ExperienceTabs({
  basePath,
  activeTab,
  persistentParams = {},
}: {
  basePath: string;
  activeTab: TabKey;
  persistentParams?: Record<string, string | undefined>;
}) {
  function getTabHref(tab: TabKey) {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(persistentParams)) {
      if (value) query.set(key, value);
    }
    if (tab === "days") query.set("tab", "days");
    const queryString = query.toString();
    return queryString ? `${basePath}?${queryString}` : basePath;
  }

  const tabs: { key: TabKey; label: string; href: string }[] = [
    { key: "general", label: "Informazioni generali", href: getTabHref("general") },
    { key: "days", label: "Dettaglio giorni", href: getTabHref("days") },
  ];

  return (
    <div className="flex gap-1">
      {tabs.map((tab) => {
        const isActive = tab.key === activeTab;
        return (
          <Link
            key={tab.key}
            href={tab.href}
            className={`-mb-px rounded-t-lg border px-4 py-2 text-sm font-medium ${
              isActive
                ? "ui-surface ui-border border-b-transparent"
                : "ui-muted border-transparent hover:text-[var(--foreground)]"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
