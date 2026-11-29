import Link from "next/link";
import PartisanBar from "@/components/PartisanBar";
import type { EventCard } from "@/lib/api";

interface NembotavyCardProps {
  event: EventCard;
}

export default function NembotavyCard({
  event,
}: NembotavyCardProps) {

  const lowColorado = event.colorado_pct < 20;
  const lowAnticolorado = event.anticolorado_pct < 20;

  const bothGroups = lowColorado && lowAnticolorado;

  const color = bothGroups
    ? "#737373"
    : lowColorado
      ? "#fa2d1a"
      : "#2e4c8c";

  const label = bothGroups
    ? "Escasa cobertura de ambos sectores"
    : lowColorado
      ? "Escasa cobertura oficialista"
      : "Escasa cobertura crítica";

  return (
    <Link
      href={`/events/${event.id}`}
      className="group block"
    >
      <article
        className="overflow-hidden rounded-lg bg-white transition-shadow hover:shadow-lg"
        style={{
          border: `5px solid ${color}`,
        }}
      >

        {/* Event image */}
        <div className="aspect-video overflow-hidden bg-gray-100">
          {event.image_url ? (
            <img
              src={event.image_url}
              alt=""
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-gray-400">
              Sin imagen
            </div>
          )}
        </div>

        {/* Event information */}
        <div className="space-y-3 p-3">

          <span className="text-xs font-medium text-gray-600">
            {event.source_count} fuentes
          </span>

          {/* Title */}
          <h3 className="text-lg font-bold leading-snug text-gray-900">
            {event.title}
          </h3>

          {/* Underrepresented group */}
          <p
            className="text-xs font-semibold"
            style={{ color }}
          >
            {label}
          </p>

          {/* Horizontal stacked bar */}
          <PartisanBar
            colorado={event.colorado_pct}
            neutro={event.neutro_pct}
            anticolorado={event.anticolorado_pct}
          />

          {/* Classification information */}
          {event.unclassified_source_count > 0 && (
            <p className="text-[10px] text-gray-500">
              {event.classified_source_count} de{" "}
              {event.source_count} fuentes clasificadas
            </p>
          )}

        </div>
      </article>
    </Link>
  );
}