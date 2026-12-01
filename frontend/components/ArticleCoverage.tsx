
"use client";

import { useState } from "react";
import type { NewsArticle } from "@/lib/api";

type Props = {
  articles: NewsArticle[];
};

type Bias = "Todos" | "Anticolorado" | "Neutro" | "Colorado";

const tabs: {
  value: Bias;
  label: string;
  color: string;
}[] = [
  {
    value: "Todos",
    label: "Todos",
    color: "#222222",
  },
  {
    value: "Anticolorado",
    label: "Crítico",
    color: "#2e4c8c",
  },
  {
    value: "Neutro",
    label: "Neutro",
    color: "#999999",
  },
  {
    value: "Colorado",
    label: "Favorable",
    color: "#fa2d1a",
  },
];

export default function ArticleCoverage({ articles }: Props) {
  const [activeTab, setActiveTab] = useState<Bias>("Todos");

  const counts = {
    Todos: articles.length,

    Anticolorado: articles.filter(
      (a) => a.partidario === "Anticolorado"
    ).length,

    Neutro: articles.filter(
      (a) => a.partidario === "Neutro"
    ).length,

    Colorado: articles.filter(
      (a) => a.partidario === "Colorado"
    ).length,
  };

  const sourceCount = new Set(
    articles.map((a) => a.source_name)
  ).size;

  const filteredArticles =
    activeTab === "Todos"
      ? articles
      : articles.filter(
          (a) => a.partidario === activeTab
        );

  return (
    <div>
      {/* Section title */}
      <h2 className="text-2xl font-bold">
        Cobertura de los medios
      </h2>

      <p className="mt-2 text-sm text-slate-500">
        {articles.length} artículos de {sourceCount} fuentes
      </p>

      {/* Political bias tabs */}
      <div className="mt-6 grid grid-cols-4 border-b border-slate-200">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.value;

          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => setActiveTab(tab.value)}
              aria-pressed={isActive}
              className={`flex cursor-pointer items-center
                justify-center gap-2 border-b-[3px]
                px-2 py-4 text-sm transition-colors
                sm:text-base
                ${
                  isActive
                    ? "font-semibold text-slate-900"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              style={{
                borderBottomColor: isActive
                  ? tab.color
                  : "transparent",
              }}
            >
              {tab.label}

              <span
                className="rounded-full px-2 py-0.5 text-xs"
                style={{
                  backgroundColor: `${tab.color}15`,
                  color: tab.color,
                }}
              >
                {counts[tab.value]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Filtered article list */}
      <div className="mt-2 divide-y divide-slate-200">
        {filteredArticles.map((article) => {
          const domain = (article.source_domain ?? "")
            .replace(/^https?:\/\//, "")
            .replace(/^www\./, "")
            .split("/")[0];

          return (
            <div
              key={article.id}
              className="flex items-start gap-4 py-5"
            >
              {/* Newspaper logo */}
              <img
                src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=64`}
                alt=""
                className="mt-1 h-9 w-9 shrink-0 rounded object-contain"
              />

              <div className="min-w-0">
                {/* Source and publication date */}
                <p className="mb-1 text-sm text-slate-500">
                  {article.source_name}

                  {article.published_at &&
                    ` · ${new Date(
                      article.published_at
                    ).toLocaleString("es-PY", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                      timeZone: "America/Asuncion",
                    })}`}
                </p>

                {/* Article title */}
                <a
                  href={article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-lg font-semibold text-slate-900 hover:text-blue-700 hover:underline"
                >
                  {article.title} ↗
                </a>
              </div>
            </div>
          );
        })}

        {/* Empty category */}
        {filteredArticles.length === 0 && (
          <div className="py-10 text-center text-sm text-slate-500">
            No hay artículos en esta categoría.
          </div>
        )}
      </div>
    </div>
  );
}

