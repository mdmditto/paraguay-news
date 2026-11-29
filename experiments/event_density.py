import pandas as pd
import numpy as np
import matplotlib.pyplot as plt

from sqlalchemy import text
from scipy.stats import norm
from database.db import engine
import json
from pathlib import Path

EVENT_ID = 45607

query = text("""
    SELECT
        s.id AS source_id,
        s.name AS source,
        COUNT(DISTINCT a.id) AS n_articles
    FROM event_articles ea
    JOIN articles a ON ea.article_id = a.id
    JOIN sources s ON a.source_id = s.id
    WHERE ea.event_id = :event_id
    GROUP BY s.id, s.name
""")

with engine.connect() as conn:
    articles = pd.read_sql(
        query,
        conn,
        params={"event_id": EVENT_ID}
    )

pca = pd.read_csv("classification/results/news_source_clusters.csv")

print(pca.columns)
print(articles)

df = articles.merge(
    pca[["source", "PC1"]],
    on="source",
    how="left"
)

print(df)

total_articles = df["n_articles"].sum()

classified = df.dropna(subset=["PC1"]).copy()

classified_articles = classified["n_articles"].sum()

print("Total articles:", total_articles)
print("Classified articles:", classified_articles)
print("Unclassified articles:",
      total_articles - classified_articles)

scores = classified["PC1"].to_numpy()
weights = classified["n_articles"].to_numpy()

bandwidth = 0.15 * pca["PC1"].std()

x = np.linspace(
    pca["PC1"].min() - 3 * bandwidth,
    pca["PC1"].max() + 3 * bandwidth,
    1000
)

density = np.zeros_like(x)

for score, weight in zip(scores, weights):
    density += weight * norm.pdf(
        x,
        loc=score,
        scale=bandwidth
    )

fig, ax = plt.subplots(figsize=(12, 5))

fig.patch.set_facecolor("#FFF3E1")
ax.set_facecolor("#FFF3E1")

ax.fill_between(
    x, density,
    where=(x <= 0),
    color="#2e4c8c",
    alpha=0.65,
    interpolate=True
)

ax.fill_between(
    x, density,
    where=(x >= 0),
    color="#fa2d1a",
    alpha=0.65,
    interpolate=True
)

ax.plot(x, density, color="#333333", linewidth=1.5)

ax.axvline(
    0,
    linestyle="--",
    color="gray",
    alpha=0.7
)

ax.scatter(
    scores,
    np.zeros_like(scores),
    s=weights * 30,
    color=np.where(
        scores < 0,
        "#2e4c8c",
        "#fa2d1a"
    ),
    edgecolor="#FFF3E1",
    zorder=5
)

ax.set_title(
    "Distribución de la cobertura mediática",
    fontsize=16
)

ax.set_xlabel("Posición del medio (PC1)")
ax.set_ylabel("Densidad de artículos")

ax.spines[["top", "right", "left"]].set_visible(False)

plt.tight_layout()

plt.savefig(
    f"event_{EVENT_ID}_density.png",
    dpi=300,
    bbox_inches="tight"
)

plt.show()

output = {
    "event_id": EVENT_ID,
    "bandwidth": float(bandwidth),
    "domain": [
        float(x.min()),
        float(x.max())
    ],
    "outlets": (
        classified[
            ["source", "PC1", "n_articles"]
        ]
        .rename(columns={"PC1": "pc1"})
        .to_dict(orient="records")
    )
}

path = Path("frontend/lib/event_45607_density.json")

path.write_text(
    json.dumps(
        output,
        ensure_ascii=False,
        indent=2
    ),
    encoding="utf-8"
)

print(f"Results saved to {path}")