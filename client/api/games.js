const decode = (s) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
const tags = {
  19: "Acción",
  21: "Aventura",
  122: "RPG",
  9: "Estrategia",
  599: "Simulación",
  492: "Indie",
  4182: "Un jugador",
  1663: "FPS",
  1625: "Plataformas",
  puzzle: "Puzzles",
  597: "Casual",
  113: "Gratis",
  1684: "Fantasía",
};
function parseCatalog(html) {
  return [
    ...html.matchAll(/<a\s[^>]*class="[^"]*search_result_row[\s\S]*?<\/a>/g),
  ]
    .map(([row]) => {
      const id = row.match(/data-ds-appid="(\d+)"/)?.[1],
        name = row.match(/<span class="title">([\s\S]*?)<\/span>/)?.[1],
        image = row.match(/<img src="([^"]+)"/)?.[1];
      if (!id || !name || !image) return null;
      const tagIds = JSON.parse(
        row.match(/data-ds-tagids="([^"]+)"/)?.[1] || "[]",
      );
      const genre =
        tagIds
          .map((t) => tags[t])
          .filter(Boolean)
          .filter((t) => t !== "Un jugador")[0] || "Otros";
      const release = decode(
        row.match(/class="search_released[^>]*>([\s\S]*?)<\/div>/)?.[1] || "",
      ).trim();
      const score = row.match(/(\d+)% of the/);
      return {
        id: `steam-${id}`,
        name: decode(name.trim()),
        genre,
        platform: ["win", "mac", "linux"]
          .filter((p) => row.includes(`platform_img ${p}`))
          .map((p) => ({ win: "Windows", mac: "macOS", linux: "Linux" })[p])
          .join(", "),
        year: Number(release.match(/\d{4}/)?.[0]) || null,
        rating: score ? Number(score[1]) / 20 : null,
        color: "#746a92",
        initials: decode(name)
          .split(" ")
          .map((w) => w[0])
          .slice(0, 2)
          .join(""),
        image: decode(image),
        release,
        store: `https://store.steampowered.com/app/${id}/`,
      };
    })
    .filter(Boolean);
}
async function enrichImages(items) {
  const result = items.map((item) => ({ ...item, imageSmall: item.image }));
  for (let start = 0; start < result.length; start += 50) {
    const batch = result.slice(start, start + 50);
    const input = {
      ids: batch.map((item) => ({
        appid: Number(item.id.replace("steam-", "")),
      })),
      context: { language: "english", country_code: "US" },
      data_request: { include_assets: true },
    };
    try {
      const response = await fetch(
        "https://api.steampowered.com/IStoreBrowseService/GetItems/v1/?input_json=" +
          encodeURIComponent(JSON.stringify(input)),
        { signal: AbortSignal.timeout(6000) },
      );
      if (!response.ok) continue;
      const data = await response.json();
      const assets = new Map(
        (data.response?.store_items || []).map((item) => [
          String(item.id),
          item.assets,
        ]),
      );
      for (const item of batch) {
        const asset = assets.get(item.id.replace("steam-", ""));
        const file =
          asset?.main_capsule_2x ||
          asset?.main_capsule ||
          asset?.header_2x ||
          asset?.header;
        if (file && asset.asset_url_format)
          item.image =
            "https://shared.fastly.steamstatic.com/store_item_assets/" +
            asset.asset_url_format.replace("${FILENAME}", file);
      }
    } catch {}
  }
  return result;
}
async function handler(req, res) {
  try {
    const start = Math.max(0, Math.min(Number(req.query?.start) || 0, 100000));
    const query = String(req.query?.search || "").slice(0, 120);
    const url = new URL("https://store.steampowered.com/search/results/");
    url.search = new URLSearchParams({
      query: "",
      start: String(start),
      count: "100",
      infinite: "1",
      json: "1",
      term: query,
      category1: "998",
    }).toString();
    const upstream = await fetch(url, { signal: AbortSignal.timeout(12000) });
    if (!upstream.ok) throw Error();
    const data = await upstream.json();
    res.setHeader("Cache-Control", "s-maxage=600, stale-while-revalidate=3600");
    res.status(200).json({
      items: await enrichImages(parseCatalog(data.results_html || "")),
      total: Number(data.total_count) || 0,
      next: start + 100,
    });
  } catch {
    res
      .status(502)
      .json({ error: "No se pudo cargar el catálogo. Volvé a intentar." });
  }
}
module.exports = handler;
module.exports.parseCatalog = parseCatalog;

module.exports.enrichImages = enrichImages;
