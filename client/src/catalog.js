export function normalizeGame(game, index = 0) {
  const genres = Array.isArray(game.genres)
    ? game.genres.map((g) => (typeof g === "string" ? g : g.name)).join(", ")
    : game.genres || "Sin categoría";
  return {
    id: game.id || `api-${index}`,
    name: game.name || "Sin título",
    genre: genres.split(",")[0].trim(),
    platform: Array.isArray(game.platforms)
      ? game.platforms
          .map((p) => (typeof p === "string" ? p : p.platform?.name))
          .filter(Boolean)
          .join(", ")
      : game.platforms || "PC",
    year: Number(String(game.released || "2024").slice(0, 4)),
    rating: Number(game.rating) || 0,
    color: "#746a92",
    initials: (game.name || "VG")
      .split(" ")
      .map((w) => w[0])
      .slice(0, 2)
      .join(""),
    image: game.image || game.background_image,
    description: (game.description || "").replace(/<[^>]*>/g, ""),
  };
}
export function readCreated() {
  try {
    const data = JSON.parse(localStorage.getItem("playlog-created") || "[]");
    return Array.isArray(data)
      ? data.filter(
          (g) => g && typeof g.name === "string" && typeof g.genre === "string",
        )
      : [];
  } catch {
    return [];
  }
}
