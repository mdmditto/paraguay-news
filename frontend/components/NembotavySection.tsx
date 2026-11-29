import { getNembotavyEvents } from "@/lib/api";
import NembotavyCard from "@/components/NembotavyCard";

export default async function NembotavySection() {

  const allEvents = await getNembotavyEvents(100);

  const events = allEvents
  .filter(
    (event) =>
      event.classified_source_count > 0 &&
      (
        (
          event.colorado_pct < 20 &&
          event.anticolorado_pct > 70
        ) ||
        (
          event.anticolorado_pct < 20 &&
          event.colorado_pct > 70
        )
      )
  )
  .slice(0, 10);
  
  return (
    <aside className="space-y-5">

      {/* Section header */}
      <div className="space-y-3">

        <h2 className="text-3xl font-black tracking-tight text-black">
          NDOHESHASEI
        </h2>

        <p className="text-xs text-gray-500">
          Acontecimientos en los que más del 70% de las fuentes
          clasificadas pertenece a un sector político y menos
          del 20% al sector opuesto.
        </p>

      </div>

      {/* Separator */}
      <div className="h-px bg-gray-300" />

      {/* Events */}
      {events.length === 0 ? (
        <p className="text-sm text-gray-500">
          No se encontraron acontecimientos con
          cobertura desproporcionada.
        </p>
      ) : (
        <div className="space-y-6">

          {events.map((event) => (
            <NembotavyCard
              key={event.id}
              event={event}
            />
          ))}

        </div>
      )}

    </aside>
  );
}