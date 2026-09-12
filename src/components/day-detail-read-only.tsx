import { experiencePointTypeLabels } from "@/lib/validators/experience-point";

type Point = {
  id: string;
  day_number: number;
  type: string;
  title: string;
  time_label: string | null;
  location: string | null;
  note: string | null;
};

export function DayDetailReadOnly({ dayCount, points }: { dayCount: number; points: Point[] }) {
  const days = Array.from({ length: dayCount }, (_, index) => index + 1);

  return (
    <div className="space-y-5">
      {days.map((dayNumber) => {
        const dayPoints = points.filter((point) => point.day_number === dayNumber);

        return (
          <div key={dayNumber}>
            {dayCount > 1 ? <h3 className="mb-2 text-sm font-semibold">Giorno {dayNumber}</h3> : null}
            {dayPoints.length ? (
              <ul className="space-y-2">
                {dayPoints.map((point) => (
                  <li key={point.id} className="ui-border border-b pb-2 last:border-b-0 last:pb-0">
                    <p className="text-sm font-medium">
                      {experiencePointTypeLabels[point.type as keyof typeof experiencePointTypeLabels] ?? point.type}
                      {point.time_label ? ` · ${point.time_label}` : ""}
                    </p>
                    <p className="text-sm">{point.title}</p>
                    {point.location ? <p className="ui-muted text-xs">{point.location}</p> : null}
                    {point.note ? <p className="ui-muted text-xs">{point.note}</p> : null}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="ui-muted text-sm">Nessun dettaglio per questo giorno.</p>
            )}
          </div>
        );
      })}
    </div>
  );
}
