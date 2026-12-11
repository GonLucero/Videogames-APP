import React, { useState, useEffect } from "react";
import "./Demo.css";
import { normalizeGame, readCreated } from "./catalog";
import games from "./games.json";
const API = (process.env.REACT_APP_API_URL || "").replace(/\/$/, "");
export default function App() {
  const [nextOffset, setNextOffset] = useState(300);
  const [page, setPage] = useState(1),
    [loadingMore, setLoadingMore] = useState(false),
    [moreAvailable, setMoreAvailable] = useState(true);
  const [catalog, setCatalog] = useState(games),
    [created, setCreated] = useState(readCreated),
    [source, setSource] = useState("demo"),
    [creating, setCreating] = useState(false),
    [formError, setFormError] = useState(""),
    [saving, setSaving] = useState(false);
  useEffect(() => {
    if (!API) return;
    let active = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    fetch(`${API}/videogames`, { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then((data) => {
        if (!Array.isArray(data) || !data.length) throw Error();
        if (active) {
          setCatalog(data.map(normalizeGame));
          setSource("api");
        }
      })
      .catch(() => {
        if (active) setSource("unavailable");
      })
      .finally(() => clearTimeout(timeout));
    return () => {
      active = false;
      controller.abort();
      clearTimeout(timeout);
    };
  }, []);
  async function createGame(e) {
    e.preventDefault();
    setFormError("");
    const data = new FormData(e.currentTarget);
    const name = data.get("name").trim(),
      description = data.get("description").trim();
    if (name.length < 3 || description.length < 15) {
      setFormError(
        "Ingresá un título de al menos 3 caracteres y una descripción de 15.",
      );
      return;
    }
    const item = {
      name,
      description,
      genres: [data.get("genre")],
      platforms: [data.get("platform")],
      released: data.get("released"),
      rating: 0,
    };
    setSaving(true);
    try {
      if (source === "api") {
        const response = await fetch(`${API}/videogame`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(item),
        });
        if (!response.ok) throw Error("No se pudo guardar en el servidor.");
      }
      const next = [
        ...created,
        normalizeGame({ ...item, id: `local-${Date.now()}` }),
      ];
      setCreated(next);
      try {
        localStorage.setItem("playlog-created", JSON.stringify(next));
      } catch {}
      setCreating(false);
    } catch (error) {
      setFormError(error.message);
    } finally {
      setSaving(false);
    }
  }
  const [query, setQuery] = useState(""),
    [genre, setGenre] = useState("Todos"),
    [sort, setSort] = useState("popular"),
    [selected, setSelected] = useState(null),
    [saved, setSaved] = useState([]),
    [onlySaved, setOnlySaved] = useState(false);
  useEffect(() => {
    function close(e) {
      if (e.key === "Escape") {
        setSelected(null);
        setCreating(false);
      }
    }
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, []);
  useEffect(() => setPage(1), [query, genre, sort, onlySaved]);
  useEffect(() => {
    if (API || !query.trim()) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetch(`/api/games?search=${encodeURIComponent(query)}`, {
        signal: controller.signal,
      })
        .then((r) => {
          if (!r.ok) throw Error();
          return r.json();
        })
        .then((data) => {
          if (!controller.signal.aborted)
            setCatalog((previous) => [
              ...new Map(
                [...previous, ...data.items].map((g) => [g.id, g]),
              ).values(),
            ]);
        })
        .catch(() => {});
    }, 400);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);
  async function loadMore() {
    setLoadingMore(true);
    try {
      const r = await fetch(`/api/games?start=${nextOffset}`);
      if (!r.ok) throw Error();
      const data = await r.json();
      setCatalog((previous) => [
        ...new Map([...previous, ...data.items].map((g) => [g.id, g])).values(),
      ]);
      setMoreAvailable(data.next < data.total);
      setNextOffset(data.next);
    } catch {
    } finally {
      setLoadingMore(false);
    }
  }
  const allGames = [...catalog, ...created];
  const visible = allGames
    .filter(
      (g) =>
        g.name.toLowerCase().includes(query.toLowerCase()) &&
        (genre === "Todos" || g.genre === genre) &&
        (!onlySaved || saved.includes(g.id)),
    )
    .sort((a, b) =>
      sort === "popular"
        ? 0
        : sort === "name"
          ? a.name.localeCompare(b.name)
          : b[sort] - a[sort],
    );
  return (
    <div className="playlog">
      <header>
        <a href={process.env.PUBLIC_URL || "/"} className="brand">
          playlog<span>✳</span>
        </a>
        <span>EXPLORAR / DESCUBRIR / JUGAR</span>
        <a href="https://github.com/GonLucero/Videogames-APP">Ver código ↗</a>
      </header>
      <main>
        <section className="hero">
          <p className="eyebrow">TU PRÓXIMA GRAN HISTORIA</p>
          <h1>
            Un mundo nuevo.
            <br />
            <em>Una partida más.</em>
          </h1>
          <p>
            Explorá una selección de videojuegos y encontrá tu próximo favorito.
          </p>
          <div className="hero-mark" aria-hidden="true">
            ✳
          </div>
          <small>{catalog.length} videojuegos para descubrir</small>
        </section>
        <div className="toolbar">
          <button className="create-button" onClick={() => setCreating(true)}>
            + Agregar juego
          </button>
          <h2>
            La biblioteca <sup>{visible.length}</sup>
          </h2>
          <button
            className={onlySaved ? "active" : ""}
            onClick={() => setOnlySaved(!onlySaved)}
          >
            ♡ Mi selección ({saved.length})
          </button>
        </div>
        <div className="filters">
          <input
            aria-label="Buscar videojuego"
            placeholder="Buscá tu próximo juego…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select
            aria-label="Género"
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
          >
            {["Todos", ...new Set(allGames.map((g) => g.genre))].map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
          <select
            aria-label="Ordenar juegos"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="popular">Destacados</option>
            <option value="rating">Mejor puntuación</option>
            <option value="year">Más recientes</option>
            <option value="name">Nombre A–Z</option>
          </select>
        </div>
        <div className="game-grid">
          {visible.slice((page - 1) * 24, page * 24).map((g) => (
            <article key={g.id}>
              <button
                className="game-art"
                style={{ "--accent": g.color }}
                onClick={() => setSelected(g)}
                aria-label={`Ver ${g.name}`}
              >
                {g.image ? (
                  <img
                    src={g.image}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      if (!e.currentTarget.dataset.fallback) {
                        e.currentTarget.dataset.fallback = "1";
                        e.currentTarget.src = g.imageSmall || g.image;
                      }
                    }}
                  />
                ) : (
                  <span>{g.initials}</span>
                )}

                <small>{g.platform}</small>
              </button>
              <div className="game-meta">
                <span>
                  {g.genre} · {g.year}
                </span>
                <b>{g.rating ? `★ ${g.rating.toFixed(1)}` : ""}</b>
              </div>
              <div className="game-title">
                <button onClick={() => setSelected(g)}>{g.name}</button>
                <button
                  aria-label={`Guardar ${g.name}`}
                  aria-pressed={saved.includes(g.id)}
                  onClick={() =>
                    setSaved(
                      saved.includes(g.id)
                        ? saved.filter((id) => id !== g.id)
                        : [...saved, g.id],
                    )
                  }
                >
                  {saved.includes(g.id) ? "♥" : "♡"}
                </button>
              </div>
            </article>
          ))}
        </div>
        <nav className="game-pagination" aria-label="Páginas de videojuegos">
          <button disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
            ← Anterior
          </button>
          <span>
            {page} / {Math.max(1, Math.ceil(visible.length / 24))}
          </span>
          <button
            disabled={page * 24 >= visible.length}
            onClick={() => setPage((p) => p + 1)}
          >
            Siguiente →
          </button>
          {moreAvailable && (
            <button disabled={loadingMore} onClick={loadMore}>
              {loadingMore ? "Cargando…" : "Cargar más videojuegos"}
            </button>
          )}
        </nav>
        {!visible.length && (
          <div className="empty">
            <h3>No hay juegos en esta vista</h3>
            <button
              onClick={() => {
                setQuery("");
                setGenre("Todos");
                setOnlySaved(false);
              }}
            >
              Restablecer filtros
            </button>
          </div>
        )}
        <footer>
          Diseño y desarrollo · Gonzalo Lucero
          <span>Playlog / Videogames APP</span>
        </footer>
      </main>
      {selected && (
        <div className="modal-backdrop" onClick={() => setSelected(null)}>
          <section
            role="dialog"
            aria-modal="true"
            aria-label={selected.name}
            className="game-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              autoFocus
              onClick={() => setSelected(null)}
              aria-label="Cerrar detalle"
            >
              Cerrar ×
            </button>
            <p className="eyebrow">{selected.genre}</p>
            <h2>{selected.name}</h2>
            {selected.image && (
              <img
                className="detail-game-image"
                src={selected.image}
                alt={selected.name}
              />
            )}
            <p>
              {selected.platform} · Lanzamiento: {selected.year} · Puntuación:{" "}
              {selected.rating}/5
            </p>
            <p>{selected.description}</p>
            {selected.store && (
              <a href={selected.store} target="_blank" rel="noreferrer">
                Ver información del juego ↗
              </a>
            )}
          </section>
        </div>
      )}
      {creating && (
        <div className="modal-backdrop">
          <section
            role="dialog"
            aria-modal="true"
            aria-label="Agregar videojuego"
            className="game-dialog create-dialog"
          >
            <button
              className="close-create"
              onClick={() => setCreating(false)}
              aria-label="Cerrar formulario"
            >
              ×
            </button>
            <p className="eyebrow">TU BIBLIOTECA / NUEVO REGISTRO</p>
            <h2>
              Agregá tu próximo juego<span>.</span>
            </h2>
            <p>
              {source === "api"
                ? "Se guardará en el backend configurado."
                : "Se guarda en este navegador."}
            </p>
            <form onSubmit={createGame}>
              <label className="form-wide">
                Título
                <input
                  autoFocus
                  name="name"
                  placeholder="Por ejemplo, Hollow Knight"
                  required
                  minLength="3"
                  maxLength="80"
                />
              </label>
              <label className="form-wide">
                Descripción
                <textarea
                  name="description"
                  placeholder="¿De qué se trata? Contá qué lo hace especial."
                  rows="4"
                  required
                  minLength="15"
                  maxLength="1000"
                />
              </label>
              <label>
                Género
                <select name="genre">
                  {[
                    ...new Set([
                      "Acción",
                      "Aventura",
                      "RPG",
                      "Plataformas",
                      "Puzzles",
                      "Simulación",
                      ...allGames.map((g) => g.genre),
                    ]),
                  ]
                    .sort()
                    .map((g) => (
                      <option key={g}>{g}</option>
                    ))}
                </select>
              </label>
              <label>
                Plataforma
                <select name="platform">
                  <option>PC</option>
                  <option>Switch</option>
                  <option>PlayStation</option>
                  <option>Xbox</option>
                </select>
              </label>
              <label>
                Lanzamiento
                <input type="date" name="released" required />
              </label>
              {formError && (
                <p className="form-wide form-error" role="alert">
                  {formError}
                </p>
              )}
              <div className="create-actions form-wide">
                <button type="button" onClick={() => setCreating(false)}>
                  Cancelar
                </button>
                <button
                  disabled={saving}
                  className="create-button"
                  type="submit"
                >
                  {saving ? "Guardando…" : "Guardar juego →"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
