from pathlib import Path

import joblib
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

BASE = Path(__file__).resolve().parent

BEFORE = BASE / "results"
AFTER = BASE / "results_after3_11"

# Load historical model
model = joblib.load(
    BEFORE / "news_source_kmeans.joblib"
)

# Load outlet embeddings
X_before = np.load(
    BEFORE / "news_source_embeddings.npy"
)

X_after = np.load(
    AFTER / "news_source_embeddings.npy"
)

# Load corresponding outlet indexes
before = pd.read_csv(
    BEFORE / "news_source_embedding_index.csv"
)

after = pd.read_csv(
    AFTER / "news_source_embedding_index.csv"
)

assert len(before) == len(X_before)
assert len(after) == len(X_after)
assert before["source_id"].is_unique
assert after["source_id"].is_unique

# Identify historical groups using reference outlets
critical_cluster = int(
    before.loc[
        before["source"] == "ABC Color",
        "cluster"
    ].iloc[0]
)

favorable_cluster = int(
    before.loc[
        before["source"] == "La Nación",
        "cluster"
    ].iloc[0]
)

assert critical_cluster != favorable_cluster

# Historical centroids
c_critical = model.cluster_centers_[critical_cluster]
c_favorable = model.cluster_centers_[favorable_cluster]

# Define the historical political axis
direction = c_favorable - c_critical

midpoint = (c_favorable + c_critical) / 2

distance = np.linalg.norm(direction)

unit_direction = direction / distance

# Project embeddings onto the fixed axis
def political_score(X):
    return (
        (X - midpoint) @ unit_direction
    ) / (distance / 2)


before["score_before"] = political_score(X_before)
after["score_after"] = political_score(X_after)

before["historical_group"] = np.where(
    before["cluster"] == critical_cluster,
    "Crítico",
    "Favorable"
)

# Merge common outlets
results = before[[
    "source_id",
    "source",
    "historical_group",
    "political_articles",
    "score_before"
]].merge(
    after[[
        "source_id",
        "political_articles",
        "score_after"
    ]],
    on="source_id",
    suffixes=("_before", "_after")
)

results["movement"] = (
    results["score_after"]
    - results["score_before"]
)

results = results.sort_values("movement")

print("\n=== INDIVIDUAL MOVEMENT ===")

print(results[[
    "source",
    "historical_group",
    "score_before",
    "score_after",
    "movement"
]].round(4).to_string(index=False))

print("\n=== GROUP MOVEMENT ===")

print(
    results.groupby("historical_group")[
        ["score_before", "score_after", "movement"]
    ].mean().round(4)
)

results.to_csv(
    AFTER / "political_movement.csv",
    index=False
)


results = results.sort_values("score_before")

fig, ax = plt.subplots(figsize=(12, 10))

for i, (_, row) in enumerate(results.iterrows()):

    color = (
        "#dc2626"
        if row["historical_group"] == "Favorable"
        else "#2563eb"
    )

    ax.annotate(
        "",
        xy=(row["score_after"], i),
        xytext=(row["score_before"], i),
        arrowprops=dict(
            arrowstyle="->",
            color=color,
            lw=1.8
        )
    )

    ax.scatter(
        row["score_before"],
        i,
        facecolors="white",
        edgecolors=color,
        s=70,
        zorder=3
    )

    ax.scatter(
        row["score_after"],
        i,
        color=color,
        s=70,
        zorder=3
    )

ax.axvline(0, color="gray", linestyle="--")

ax.axvline(-1, color="#2563eb", alpha=0.25)
ax.axvline(1, color="#dc2626", alpha=0.25)

ax.set_yticks(range(len(results)))
ax.set_yticklabels(results["source"])

ax.set_xlabel("Historical political axis")

ax.set_title(
    "Movement of Paraguayan Media Outlets\n"
    "Before and After November 3, 2026"
)

ax.grid(axis="x", alpha=0.2)

plt.tight_layout()

plt.savefig(
    AFTER / "political_movement.png",
    dpi=300,
    bbox_inches="tight"
)

plt.close() 