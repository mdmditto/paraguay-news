
import Link from "next/link";
import { Suspense } from "react";
import { getEvents } from "@/lib/api";
import PartisanBar from "@/components/PartisanBar";
import { Libre_Baskerville } from "next/font/google";
import CoverageVisualization from "@/components/CoverageVisualization";
import densityData from "@/lib/event_45607_density.json";
import NembotavySection from "@/components/NembotavySection";

const libreBaskerville = Libre_Baskerville({
  subsets: ["latin"],
  weight: ["400", "700"],
});

async function EventFeed() {
  const events = await getEvents();
  const featuredEventId = 45607;
  if (events.length === 0) {
    return (
      <p className="text-gray-500">
        Todavía no hay acontecimientos aprobados.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {events.map((event) => (
        <article
          key={event.id}
          className={`group relative block h-[500px] overflow-hidden rounded-xl bg-gray-800 shadow-md ${Number(event.id) === featuredEventId
        ? "md:col-span-2"
        : "col-span-1"}`}
        >
          {/* Background image */}
          {event.image_url && (
            <img
              src={event.image_url}
              alt=""
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          )}

          {/* Dark gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent" />

          {/* Clickable card background */}
          <Link
            href={`/events/${event.id}`}
            className="absolute inset-0 z-10"
            aria-label={event.title}
          />

          {/* Event information */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 p-5 text-white">

            {/* Article and source counts */}
            <div className="mb-3 flex flex-wrap gap-2">
              <span className="rounded bg-white px-2 py-1 text-xs font-semibold text-black">
                {event.article_count} artículos
              </span>

              <span className="rounded bg-white px-2 py-1 text-xs font-semibold text-black">
                {event.source_count} fuentes
              </span>
            </div>

            {/* Event title */}
            <h2 className={`font-bold leading-snug 
              ${
                Number(event.id) === featuredEventId
                 ? "text-3xl md:text-4xl"
                 : "text-xl"
                 }
                  `}
            >
              {event.title}
            </h2>

            {/* Coverage visualization */}
            <div className="mt-4">

              {Number(event.id) === 45607 ? (
                <div className="pointer-events-auto p-1">
                  <CoverageVisualization
                    colorado={event.colorado_pct}
                    neutro={event.neutro_pct}
                    anticolorado={event.anticolorado_pct}
                    outlets={densityData.outlets}
                    domain={densityData.domain as [number, number]}
                    bandwidth={densityData.bandwidth}
                    font-weight="bold"/>
                </div>
              ) : (
                <PartisanBar
                  colorado={event.colorado_pct}
                  neutro={event.neutro_pct}
                  anticolorado={event.anticolorado_pct}
                />
              )}

            </div>

            {/* Classification coverage */}
            {event.unclassified_source_count > 0 && (
              <p className="mt-2 text-xs text-gray-300">
                Clasificación disponible para{" "}
                {event.classified_source_count} de{" "}
                {event.source_count} fuentes
              </p>
            )}

          </div>
        </article>
      ))}
    </div>
  );
}

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#FFFFFF]">

      {/* Header */}
      <header className="bg-[#FFFFFF]">
        <div className="mx-auto flex items-center gap-5 px-6 py-2">

          {/* Logo */}
          <img
            src="/BI.png"
            alt="Dubito Noticias"
            className="h-15 w-auto object-contain"
          />

          {/* Brand and navigation */}
          <div className={`flex gap-2 ${libreBaskerville.className}`}>
            <Link href="/" className="text-4xl font-bold">
              DUBITO
              <p style={{ color: "gray", fontSize: "14px" }}>
                Noticias sobre noticias
              </p>
            </Link>

            <nav className="ml-25 flex gap-6 text-sm">
              <Link href="/">Inicio</Link>
              <Link href="/datos">Datos</Link>
            </nav>
          </div>

        </div>

        {/* Three colored lines below the header */}
        <div className="w-full">
          <div className="h-[2px] bg-[#2e4c8c]" />
          <div className="h-[2px] bg-[#fff3e1]" />
          <div className="h-[2px] bg-[#fa2d1a]" />
        </div>
      </header>

      {/* Homepage content */}
      <section className="mx-auto max-w-[1600px] px-6 py-10">

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">

          {/* Main news feed */}
          <div className="min-w-0">
            <Suspense
              fallback={
                <p className="text-gray-500">
                  Cargando noticias...
                </p>
              }
            >
              <EventFeed />
            </Suspense>
          </div>

          {/* Ñembotavy column */}
          <div className="min-w-0 border-t border-gray-300 pt-6 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
            <Suspense
              fallback={
                <p className="text-gray-500">
                  Cargando Ñembotavy...
                </p>
              }
            >
              <NembotavySection />
            </Suspense>
          </div>

        </div>

      </section>

    </main>
  );
}
