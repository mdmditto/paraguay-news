import Link from "next/link";
import { getWeeklyTopStories } from "@/lib/api";

export default async function WeeklyTopStories() {
  const events = await getWeeklyTopStories(5);

  return (
    <aside className="flex h-full min-h-0 flex-col">

      {/* Section title */}
      <h2 className="mb-2 text-xl font-bold tracking-tight text-black">
        Lo más destacado de la semana
      </h2>

      <p className="mb-2 text-[11px] leading-tight text-gray-500">
        Los acontecimientos con mayor cobertura mediática
        de los últimos 7 días.
      </p>

      {events.length === 0 ? (
        <p className="text-sm text-gray-500">
          No hay acontecimientos disponibles.
        </p>
      ) : (
        <div className="flex flex-1 flex-col divide-y divide-gray-200">

          {events.map((event) => {
            const total =
              event.anticolorado_pct +
              event.neutro_pct +
              event.colorado_pct;

            return (
              <Link
                key={event.id}
                href={`/events/${event.id}`}
                className="group block py-2 first:pt-0"
              >

                {/* Event headline */}
                <h3 className="text-[16px] font-bold leading-snug text-gray-900 group-hover:underline">
                  {event.title}
                </h3>

                {/* Coverage information */}
                <div className="mt-1 flex items-center gap-2">

                  {total > 0 && (
                    <div
                      className="flex h-[6px] w-[65px] shrink-0 overflow-hidden rounded-full bg-gray-200"
                      role="img"
                      aria-label={`Crítico ${event.anticolorado_pct}%, Neutro ${event.neutro_pct}%, Pro ${event.colorado_pct}%`}
                    >
                      <div
                        style={{
                          width: `${event.anticolorado_pct / total * 100}%`,
                          backgroundColor: "#2e4c8c",
                        }}
                      />

                      <div
                        style={{
                          width: `${event.neutro_pct / total * 100}%`,
                          backgroundColor: "#d4d4d4",
                        }}
                      />

                      <div
                        style={{
                          width: `${event.colorado_pct / total * 100}%`,
                          backgroundColor: "#fa2d1a",
                        }}
                      />
                    </div>
                  )}

                  <span className="text-[11px] text-gray-600">
                    {event.source_count} fuentes
                  </span>

                </div>
              </Link>
            );
          })}

        </div>
      )}
    </aside>
  );
}