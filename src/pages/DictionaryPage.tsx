import { Check, Plus, Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { SpeakButton } from "../components/SpeakButton";
import { VOCAB, type VocabEntry } from "../data/vocab";
import {
  DICTIONARY_DIRECTIONS,
  dictionaryHeadword,
  dictionaryInitial,
  dictionaryLetters,
  dictionaryTranslation,
  filterDictionary,
  sortDictionary,
  type DictionaryDirection,
} from "../lib/dictionary";
import { useApp } from "../state/AppStateProvider";

const PAGE = 80;

export function DictionaryPage() {
  const { state, dispatch } = useApp();
  const [direction, setDirection] = useState<DictionaryDirection>("es-ru");
  const [query, setQuery] = useState("");
  const [letter, setLetter] = useState("all");
  const [limit, setLimit] = useState(PAGE);
  const now = Date.now();
  const directionMeta = DICTIONARY_DIRECTIONS.find((item) => item.id === direction)!;
  const language = direction === "es-ru" ? "es" : "ru";

  const sorted = useMemo(() => sortDictionary(VOCAB, direction), [direction]);
  const letters = useMemo(() => dictionaryLetters(VOCAB, direction), [direction]);
  const filtered = useMemo(
    () => filterDictionary(sorted, direction, query, letter),
    [sorted, direction, query, letter],
  );
  const visible = filtered.slice(0, limit);
  const groups = useMemo(() => {
    const grouped = new Map<string, VocabEntry[]>();
    for (const entry of visible) {
      const initial = dictionaryInitial(entry, direction);
      const bucket = grouped.get(initial);
      if (bucket) bucket.push(entry);
      else grouped.set(initial, [entry]);
    }
    return Array.from(grouped.entries());
  }, [visible, direction]);

  function changeDirection(value: DictionaryDirection) {
    setDirection(value);
    setQuery("");
    setLetter("all");
    setLimit(PAGE);
  }

  function changeQuery(value: string) {
    setQuery(value);
    setLetter("all");
    setLimit(PAGE);
  }

  function chooseLetter(value: string) {
    setLetter(value);
    setQuery("");
    setLimit(PAGE);
  }

  function clearFilters() {
    setQuery("");
    setLetter("all");
    setLimit(PAGE);
  }

  const hasFilter = Boolean(query.trim()) || letter !== "all";

  return (
    <div className="page dictionary-page">
      <header className="page-head dictionary-head">
        <div>
          <div className="eyebrow">Diccionario bilingüe</div>
          <h1>Diccionario español ↔ ruso</h1>
          <p className="page-lead">
            Las {VOCAB.length} palabras y expresiones del curso, en las dos direcciones. Busca, escucha el ruso,
            consulta el tema y añade lo que quieras repasar a tu mazo. Cada entrada conserva la tilde de acento.
          </p>
        </div>
        <div className="vocab-head-note dictionary-head-note">
          <span className="mini-label">Diccionario del curso</span>
          <strong>{VOCAB.length} entradas</strong>
          <span className="dictionary-head-sub">ES → RU · RU → ES</span>
        </div>
      </header>

      <section className="panel-card dictionary-toolbar" aria-label="Buscar y filtrar el diccionario">
        <div className="dictionary-direction" role="group" aria-label="Dirección de traducción">
          {DICTIONARY_DIRECTIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              className="dictionary-direction-btn"
              aria-pressed={direction === item.id}
              onClick={() => changeDirection(item.id)}
            >
              <strong>{item.label}</strong>
              <span>
                {item.id === "es-ru" ? "Busca en español y recibe ruso" : "Busca en ruso y recibe español"}
              </span>
            </button>
          ))}
        </div>

        <div className="vocab-search-wrap dictionary-search-wrap">
          <label className="sr-only" htmlFor="dictionary-search">
            Buscar en el diccionario {directionMeta.from}-{directionMeta.to}
          </label>
          <Search size={19} className="vocab-search-icon" aria-hidden="true" />
          <input
            id="dictionary-search"
            type="search"
            className="text-input vocab-search"
            placeholder="Escribe en ruso o en español…"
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

        <div className="dictionary-alphabet" role="group" aria-label={`Filtrar por letra inicial en ${directionMeta.from}`}>
          <button
            type="button"
            className={`dictionary-letter-chip${letter === "all" ? " is-active" : ""}`}
            aria-pressed={letter === "all"}
            onClick={() => chooseLetter("all")}
          >
            Todas
          </button>
          {letters.map((item) => (
            <button
              key={item}
              type="button"
              className={`dictionary-letter-chip${letter === item ? " is-active" : ""}`}
              aria-pressed={letter === item}
              aria-label={`Ver entradas que empiezan por ${item.toLocaleUpperCase(language)}`}
              onClick={() => chooseLetter(item)}
            >
              {item.toLocaleUpperCase(language)}
            </button>
          ))}
        </div>
      </section>

      <div className="vocab-result-bar dictionary-result-bar">
        <p>
          <strong>{filtered.length}</strong>{" "}
          {filtered.length === 1 ? "entrada encontrada" : "entradas encontradas"}
          {letter !== "all" && <> que empiezan por <em>{letter.toLocaleUpperCase(language)}</em></>}
          {query.trim() && <> para «{query.trim()}»</>}
          <span className="dictionary-direction-note"> · {directionMeta.from} → {directionMeta.to}</span>
        </p>
        {hasFilter && (
          <button type="button" className="text-link" onClick={clearFilters}>
            Limpiar filtros
          </button>
        )}
      </div>

      {visible.length > 0 ? (
        <>
          <div className="dictionary-groups">
            {groups.map(([initial, entries]) => (
              <section key={initial} className="dictionary-group" aria-labelledby={`dictionary-group-${initial}`}>
                <div className="dictionary-group-head">
                  <h2 id={`dictionary-group-${initial}`}>{initial.toLocaleUpperCase(language)}</h2>
                  <span>{entries.length} {entries.length === 1 ? "entrada" : "entradas"}</span>
                </div>
                <div className="dictionary-entries">
                  {entries.map((entry) => {
                    const inDeck = Boolean(state.progress.cards[entry.id]);
                    const headword = dictionaryHeadword(entry, direction);
                    const translation = dictionaryTranslation(entry, direction);
                    return (
                      <article key={entry.id} className={`dictionary-entry${inDeck ? " is-in-deck" : ""}`}>
                        <div className="dictionary-entry-copy">
                          <p className="dictionary-headword" lang={direction === "es-ru" ? "es" : "ru"}>{headword}</p>
                          <p className="dictionary-translation" lang={direction === "es-ru" ? "ru" : "es"}>{translation}</p>
                          <span className="dictionary-topic">{entry.topic}</span>
                        </div>
                        <div className="dictionary-entry-tools">
                          <SpeakButton text={entry.ru} label="Escuchar palabra" size="sm" />
                          <button
                            type="button"
                            className={`vocab-add dictionary-deck-btn${inDeck ? " is-added" : ""}`}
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
                      </article>
                    );
                  })}
                </div>
              </section>
            ))}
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
          <h2>No encontramos esa entrada</h2>
          <p>
            Prueba con otra búsqueda o quita el filtro de letra. Puedes buscar en ruso sin escribir la tilde de
            acento o en español sin tildes.
          </p>
          <button type="button" className="btn btn-primary" onClick={clearFilters}>
            Limpiar filtros
          </button>
        </div>
      )}
    </div>
  );
}
