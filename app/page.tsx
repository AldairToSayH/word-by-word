"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const STORAGE_KEY = "word-led-reader";

export default function Home() {
  const [draft, setDraft] = useState("");
  const [words, setWords] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isEditing, setIsEditing] = useState(true);
  const [status, setStatus] = useState("PEGA UN TEXTO");
  const [isMini, setIsMini] = useState(false);

  const wordsRef = useRef<string[]>([]);
  const indexRef = useRef(0);

  const updateIndex = useCallback((nextIndex: number) => {
    indexRef.current = nextIndex;
    setCurrentIndex(nextIndex);

    const saved = localStorage.getItem(STORAGE_KEY);
    const state = saved ? JSON.parse(saved) : {};
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, index: nextIndex }));
  }, []);

  const nextWord = useCallback(() => {
    if (!wordsRef.current.length || indexRef.current >= wordsRef.current.length) return;

    const nextIndex = Math.min(indexRef.current + 1, wordsRef.current.length);
    updateIndex(nextIndex);
    setStatus(nextIndex >= wordsRef.current.length ? "TERMINADO" : "FLECHA DERECHA");
  }, [updateIndex]);

  const prepareText = useCallback(() => {
    const parsed = draft.trim().split(/\s+/).filter(Boolean);
    if (!parsed.length) {
      setStatus("ESCRIBE ALGO");
      return;
    }

    wordsRef.current = parsed;
    indexRef.current = 0;
    setWords(parsed);
    setCurrentIndex(0);
    setIsEditing(false);
    setStatus("FLECHA DERECHA");
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ text: draft.trim(), index: 0 }));
  }, [draft]);

  const restart = useCallback(() => {
    updateIndex(0);
    setStatus("FLECHA DERECHA");
  }, [updateIndex]);

  const openMiniWindow = useCallback(() => {
    const mini = window.open(
      `${window.location.pathname}?mini=1`,
      "word-led-mini",
      "popup=yes,width=560,height=240,resizable=yes,scrollbars=no"
    );
    if (!mini) setStatus("HABILITA POP-UPS");
  }, []);

  useEffect(() => {
    setIsMini(new URLSearchParams(window.location.search).get("mini") === "1");
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return;

    try {
      const state = JSON.parse(saved) as { text?: string; index?: number };
      if (!state.text) return;
      const savedWords = state.text.split(/\s+/).filter(Boolean);
      const savedIndex = Math.min(Math.max(state.index || 0, 0), savedWords.length);
      setDraft(state.text);
      setWords(savedWords);
      setCurrentIndex(savedIndex);
      wordsRef.current = savedWords;
      indexRef.current = savedIndex;
      setIsEditing(false);
      setStatus(savedIndex >= savedWords.length ? "TERMINADO" : "FLECHA DERECHA");
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY || !event.newValue) return;
      const state = JSON.parse(event.newValue) as { text: string; index: number };
      const syncedWords = state.text.split(/\s+/).filter(Boolean);
      setDraft(state.text);
      setWords(syncedWords);
      setCurrentIndex(state.index);
      wordsRef.current = syncedWords;
      indexRef.current = state.index;
      setIsEditing(false);
      setStatus(state.index >= syncedWords.length ? "TERMINADO" : "FLECHA DERECHA");
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight" && !isEditing) {
        event.preventDefault();
        if (!event.repeat) nextWord();
      }
      if (event.key === "Escape") setIsEditing(true);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isEditing, nextWord]);

  const finished = words.length > 0 && currentIndex >= words.length;
  const currentWord = finished ? "FIN" : words[currentIndex] || "READY";
  const longWord = currentWord.length > 12;

  return (
    <main className={`app-shell ${isMini ? "mini-mode" : ""}`}>
      <section className="reader" aria-label="Lector palabra por palabra">
        <div className="top-strip">
          <span className={`status-light ${words.length && !finished ? "ready" : ""}`} aria-hidden="true" />
          <span className="status-text">{status}</span>
          <span className="counter">
            {words.length ? Math.min(currentIndex + 1, words.length) : 0}/{words.length}
          </span>
        </div>

        <div className="led-display" aria-live="polite" aria-atomic="true">
          <span className={`word ${longWord ? "word-long" : ""}`}>{currentWord}</span>
        </div>

        <div className="controls">
          <button className="control-button" onClick={() => setIsEditing(true)} title="Cambiar texto">
            TEXTO
          </button>
          <button className="control-button" onClick={restart} disabled={!words.length} title="Volver al inicio">
            REINICIAR
          </button>
          <button
            className="next-button"
            onClick={nextWord}
            disabled={!words.length || finished}
            aria-label="Mostrar la siguiente palabra"
          >
            SIGUIENTE →
          </button>
          {!isMini && (
            <button className="control-button" onClick={openMiniWindow} title="Abrir como ventana pequeña">
              MINI
            </button>
          )}
        </div>

        {isEditing && (
          <div className="editor-panel">
            <label htmlFor="practice-text">TEXTO EN INGLÉS</label>
            <textarea
              id="practice-text"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Paste your English text here..."
              autoFocus
            />
            <div className="editor-actions">
              {words.length > 0 && (
                <button className="secondary-button" onClick={() => setIsEditing(false)}>
                  CANCELAR
                </button>
              )}
              <button className="primary-button" onClick={prepareText}>
                COMENZAR
              </button>
            </div>
          </div>
        )}
      </section>
      <p className="hint">Flecha derecha: siguiente · Esc: cambiar texto</p>
    </main>
  );
}
