import { ArrowRight, Check, Plus, Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { SpeakButton } from "../components/SpeakButton";
import { A2_VOCAB, EXPANSION_VOCAB, MANUAL_VOCAB, TOPICS, VOCAB } from "../data/vocab";
import { useApp } from "../state/AppStateProvider";

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ё/g, "е");
}

const PAGE = 48;

export function VocabularyPage() {
  const { state, dispatch } = useApp();
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<string>("all");
  const [limit, setLimit] = useState(PAGE);
  const now = Date.now();
  const deckCount = Object.keys(state.progress.cards).length;

  const filtered = useMemo(() => {
    const needle = normalize(query.trim());
    return VOCAB.filter((entry) => {
      if (topic !== "all" && entry.topic !== topic) return false;
      if (!needle) return true;
      return normalize(entry.ru).includes(needle) || normalize(entry.es).includes(needle);
    });
  }, [query, topic]);

  const visible = filtered.slice(0, limit);

  function changeQuery(value: string) {
    setQuery(value);
    setLimit(PAGE);
  }

  function chooseTopic(value: string) {
    setTopic(value);
    setLimit(PAGE);
  }

  return (
    <div className="page vocab-page">
      <header className="page-head">
        <div>
          <div className="eyebrow">Léxico</div>
          <h1>Vocabulario</h1>
          <p className="page-lead">
            Las {VOCAB.length} palabras y expresiones: {MANUAL_VOCAB.length} del manual, {EXPANSION_VOCAB.length} de la
            ampliación A1 y {A2_VOCAB.length} de la ampliación A2. Busca, escucha y añade a tu mazo solo lo que necesites.
          </p>
        </div>
        <div className="vocab-head-note">
          <span className="mini-label">Tu mazo de repaso</span>
          <strong>{deckCount} palabras</strong>
          <a className="text-link" href="#/repaso">Ir al repaso <ArrowRight size={15} aria-hidden="true" /></a>
          <a className="text-link" href="#/diccionario">Abrir diccionario ES ↔ RU <ArrowRight size={15} aria-hidden="true" /></a>
        </div>
      </header>

      <section className="vocab-toolbar panel-card">
        <div className="vocab-search-wrap">
          <label className="sr-only" htmlFor="vocab-search">Buscar palabra en ruso o español</label>
          <Search size={19} className="vocab-search-icon" aria-hidden="true" />
          <input
            id="vocab-search"
            type="search"
            className="text-input vocab-search"
            placeholder="Busca en ruso o en español…"
            value={query}
            onChange={(event) => changeQuery(event.target.value)}
            autoComplete="off"
            spellCheck={false}
          />
          {query && (
            <button type="button" className="icon-btn vocab-clear" onClick={() => changeQuery("")} aria-label="Limpiar búsqueda">
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>
        <div className="topic-scroller" role="group" aria-label="Filtrar por tema" tabIndex={0}>
          <button type="button" className={`topic-chip${topic === "all" ? " is-active" : ""}`} onClick={() => chooseTopic("all")}>
            Todos <span>{VOCAB.length}</span>
          </button>
          {TOPICS.map((item) => (
            <button key={item} type="button" className={`topic-chip${topic === item ? " is-active" : ""}`} onClick={() => chooseTopic(item)}>
              {item}
            </button>
          ))}
        </div>
      </section>

      <div className="vocab-result-bar">
        <p>
          <strong>{filtered.length}</strong> {filtered.length === 1 ? "palabra encontrada" : "palabras encontradas"}
          {topic !== "all" && <> en <em>{topic}</em></>}
          {query.trim() && <> para «{query.trim()}»</>}
        </p>
        {(query || topic !== "all") && (
          <button type="button" className="text-link" onClick={() => { changeQuery(""); chooseTopic("all"); }}>
            Limpiar filtros
          </button>
        )}
      </div>

      {visible.length > 0 ? (
        <>
          <div className="vocab-grid">
            {visible.map((entry) => {
              const inDeck = Boolean(state.progress.cards[entry.id]);
              return (
                <article key={entry.id} className={`vocab-card${inDeck ? " is-in-deck" : ""}`}>
                  <div className="vocab-card-top">
                    <span className="vocab-topic">{entry.topic}</span>
                    <SpeakButton text={entry.ru} label="Escuchar palabra" size="sm" />
                  </div>
                  <div className="vocab-ru-row">
                    <h2 lang="ru">{entry.ru}</h2>
                    <button
                      type="button"
                      className={`vocab-add${inDeck ? " is-added" : ""}`}
                      onClick={() =>
                        inDeck
                          ? dispatch({ type: "cards/remove", wordId: entry.id })
                          : dispatch({ type: "cards/add", wordId: entry.id, now })
                      }
                      aria-label={inDeck ? `Quitar «${entry.ru}» del mazo` : `Añadir «${entry.ru}» al mazo`}
                    >
                      {inDeck ? <Check size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
                      <span>{inDeck ? "En tu mazo" : "Añadir"}</span>
                    </button>
                  </div>
                  <p className="vocab-es">{entry.es}</p>
                </article>
              );
            })}
          </div>
          <div className="vocab-load-more">
            {limit < filtered.length ? (
              <button type="button" className="btn btn-light btn-lg" onClick={() => setLimit((value) => value + PAGE)}>
                Mostrar más <span className="load-count">{limit} de {filtered.length}</span>
              </button>
            ) : (
              <p className="tiny-muted">Eso es todo. Buen trabajo de exploración.</p>
            )}
          </div>
        </>
      ) : (
        <div className="vocab-empty">
          <div className="vocab-empty-mark" aria-hidden="true">?</div>
          <h2>No encontramos esa palabra</h2>
          <p>Prueba con otra búsqueda o quita el filtro de tema. Puedes buscar en ruso (sin tilde) o en español.</p>
          <button type="button" className="btn btn-primary" onClick={() => { changeQuery(""); chooseTopic("all"); }}>
            Limpiar filtros
          </button>
        </div>
      )}
    </div>
  );
}
