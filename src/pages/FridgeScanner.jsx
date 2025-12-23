// src/pages/FridgeScanner.jsx
import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import "./FridgeScanner.css"; // import the CSS below

export default function FridgeScanner() {
  const [imageFile, setImageFile] = useState(null);
  const [imageUrl, setImageUrl] = useState(null);
  const [detecting, setDetecting] = useState(false);
  const [detectedItems, setDetectedItems] = useState([]); // ["onion","tomato"]
  const [rawLabels, setRawLabels] = useState([]); // [{name, value}]
  const [timeMins, setTimeMins] = useState(15);
  const [recipes, setRecipes] = useState(null); // will be array of recipe objects
  const [loadingRecipe, setLoadingRecipe] = useState(false);
  const [manualItem, setManualItem] = useState("");
  const [error, setError] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef();

  // safe runtime env resolution for Vite/Cra/other
  function getServerBase() {
    try {
      if (import.meta && import.meta.env && import.meta.env.VITE_SERVER_BASE) {
        return import.meta.env.VITE_SERVER_BASE;
      }
    } catch (e) { }
    try {
      if (typeof process !== "undefined" && process.env && process.env.REACT_APP_SERVER_BASE) {
        return process.env.REACT_APP_SERVER_BASE;
      }
    } catch (e) { }
    return "http://localhost:4000";
  }
  const SERVER_BASE = getServerBase();

  useEffect(() => {
    // cleanup object URL on unmount or file change
    return () => { if (imageUrl) URL.revokeObjectURL(imageUrl); };
  }, [imageUrl]);

  // Normalize ingredient strings (trim, lowercase)
  function normalizeIngredient(raw) {
    if (!raw) return "";
    return String(raw).trim().toLowerCase();
  }

  /**
   * Accepts detectedItems which may be strings or objects, and rawLabels if needed.
   * Returns normalized array suitable for server: [{ name, quantity, category }]
   */
  function buildNormalizedItemsForServer(items = [], raw = []) {
    if (!items || items.length === 0) return [];
    // items might be strings or objects like { name, quantity }
    const out = [];
    for (const it of items) {
      if (!it) continue;
      if (typeof it === "string") {
        const n = normalizeIngredient(it);
        if (n) out.push({ name: n, quantity: 1, category: "other" });
      } else if (typeof it === "object") {
        const n = normalizeIngredient(it.name || it.label || "");
        if (!n) continue;
        out.push({
          name: n,
          quantity: Number(it.quantity) || 1,
          category: it.category || "other"
        });
      } else {
        const n = normalizeIngredient(String(it));
        if (n) out.push({ name: n, quantity: 1, category: "other" });
      }
    }
    // Optionally dedupe by name but keep counts — here we keep unique names (server may expect unique)
    const map = new Map();
    for (const obj of out) {
      const key = obj.name;
      if (!map.has(key)) map.set(key, { ...obj });
      else map.get(key).quantity += obj.quantity;
    }
    return Array.from(map.values());
  }

  function onFilePicked(file) {
    if (!file) return;
    setImageFile(file);
    const url = URL.createObjectURL(file);
    setImageUrl(url);
    setDetectedItems([]);
    setRawLabels([]);
    setRecipes(null);
    setError(null);
  }

  function onFileChange(e) {
    const f = e.target.files?.[0];
    onFilePicked(f);
  }

  function onDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const f = e.dataTransfer?.files?.[0];
    onFilePicked(f);
  }

  function onDragOver(e) {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  }

  function onDragLeave(e) {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  }

  async function runDetection() {
    if (!imageFile) {
      setError("Please upload an image of your open fridge.");
      return;
    }
    setError(null);
    setDetecting(true);
    setDetectedItems([]);
    setRawLabels([]);
    setRecipes(null);

    try {
      const form = new FormData();
      form.append("image", imageFile);

      const res = await axios.post(`${SERVER_BASE}/api/detect-items`, form, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 25000,
      });

      // expected: { items: [...], rawLabels: [{name, value}, ...] }
      const { items = [], rawLabels: raw = [] } = res.data || {};
      // Normalise server items if server returned objects or strings
      const normalized = (items || []).map(i => (typeof i === "string" ? normalizeIngredient(i) : (i.name ? normalizeIngredient(i.name) : ""))).filter(Boolean);
      setDetectedItems(Array.from(new Set(normalized))); // dedupe
      setRawLabels(raw || []);
    } catch (err) {
      console.error("detect failed", err);
      setError(err.response?.data?.error || "Detection failed — check server logs.");
      if (err.response?.data?.detail) {
        setRawLabels(Array.isArray(err.response.data.detail) ? err.response.data.detail : [err.response.data.detail]);
      }
    } finally {
      setDetecting(false);
    }
  }

  // Single addManualItem
  function addManualItem() {
    const n = normalizeIngredient(manualItem);
    if (!n) { setManualItem(""); return; }
    setDetectedItems(prev => {
      const s = new Set(prev.map(p => normalizeIngredient(p)));
      s.add(n);
      return Array.from(s);
    });
    setManualItem("");
  }

  function removeDetected(idx) {
    setDetectedItems(prev => prev.filter((_, i) => i !== idx));
  }

  // toggle a raw label into detectedItems (or remove it)
  function toggleRawToDetected(rawName) {
    const n = normalizeIngredient(rawName);
    if (!n) return;
    setDetectedItems(prev => {
      const normed = prev.map(p => normalizeIngredient(p));
      if (normed.includes(n)) {
        return normed.filter(x => x !== n);
      } else {
        return Array.from(new Set([...normed, n]));
      }
    });
  }

  // add near top of component if you want the flag
  const [didGenerate, setDidGenerate] = useState(false);

  // generateRecipes: send normalized items to server, receive results



  // put this above generateRecipes() in FridgeScanner.jsx
  function generateQuickRecipe(rawItem, maxTimeMins = 15) {
    const item = (rawItem || "").toString().trim();
    const key = item.toLowerCase();

    const templates = {
      broccoli: {
        ingredients: ["1 cup broccoli", "1 clove garlic", "1 tbsp oil", "salt"],
        steps: [
          "Heat oil in a pan",
          "Add garlic and sauté briefly",
          "Add chopped broccoli and cook 5–7 mins until tender",
          "Season with salt and serve"
        ],
        defaultTime: 12
      },
      cabbage: {
        ingredients: ["1 cup shredded cabbage", "1 green chili (optional)", "1 tbsp oil", "salt"],
        steps: [
          "Heat oil in a pan",
          "Add chili (if using) and cabbage",
          "Sauté until soft (5–8 mins)",
          "Season and serve"
        ],
        defaultTime: 10
      },
      lettuce: {
        ingredients: ["lettuce", "1 tbsp olive oil", "pepper", "salt"],
        steps: [
          "Wash and chop lettuce",
          "Toss with olive oil, pepper and salt",
          "Serve immediately"
        ],
        defaultTime: 5
      },
      juice: {
        ingredients: ["juice (fresh or store-bought)", "ice cubes", "lemon slice"],
        steps: [
          "Pour juice into a glass",
          "Add ice cubes and a lemon slice",
          "Stir and serve chilled"
        ],
        defaultTime: 3
      },
      celery: {
        ingredients: ["1 cup chopped celery", "1 clove garlic", "1 tbsp oil", "salt"],
        steps: [
          "Heat oil in a pan",
          "Add garlic and cook 30s",
          "Add celery and sauté 4–6 mins",
          "Season and serve"
        ],
        defaultTime: 8
      },
      zucchini: {
        ingredients: ["1 zucchini, sliced", "salt", "pepper", "1 tbsp oil"],
        steps: [
          "Heat oil in a pan",
          "Add zucchini slices and cook until golden and tender (5–8 mins)",
          "Season with salt and pepper and serve"
        ],
        defaultTime: 12
      }
    };

    const picked = templates[key] || {
      ingredients: [`1 cup chopped ${item}`, "salt", "oil"],
      steps: [
        `Heat oil in a pan`,
        `Add chopped ${item}`,
        `Cook 5–7 mins until tender`,
        `Season and serve`
      ],
      defaultTime: 8
    };

    const chosenTime = Math.min(Number(maxTimeMins) || picked.defaultTime || 15, picked.defaultTime || 15);

    return {
      title: `Quick ${item.charAt(0).toUpperCase() + item.slice(1)} Recipe`,
      time: `${chosenTime} mins`,
      ingredients: picked.ingredients,
      steps: picked.steps
    };
  }


  async function generateRecipes() {
    if (!detectedItems || detectedItems.length === 0) {
      setError("No items selected — add or select some items first.");
      return;
    }
    setError(null);
    setLoadingRecipe(true);
    setRecipes([]); // ensure consistent array shape
    setDidGenerate(false);

    try {
      // send normalized items to server
      const normalizedItems = buildNormalizedItemsForServer(detectedItems, rawLabels);
      const res = await axios.post(`${SERVER_BASE}/api/generate-recipe`, {
        items: normalizedItems,
        maxTimeMins: Number(timeMins)
      }, { timeout: 30000 });

      const exact = Array.isArray(res.data?.exactMatches) ? res.data.exactMatches : [];
      const recs = Array.isArray(res.data?.recommendations) ? res.data.recommendations : [];

      // build detected set / counts
      const detectedSet = new Set((detectedItems || []).map(i => normalizeIngredient(typeof i === "string" ? i : (i.name || i.label || ""))).filter(Boolean));
      const buildCounts = arr => {
        const m = new Map();
        for (const it of arr) {
          const n = normalizeIngredient(typeof it === "string" ? it : (it.name || it.label || ""));
          if (!n) continue;
          m.set(n, (m.get(n) || 0) + 1);
        }
        return m;
      };
      const detectedCounts = buildCounts(detectedItems);

      // helper: recipe ingredient list normalized
      const getRecipeIngredients = (r) => {
        if (Array.isArray(r.ingredients)) return r.ingredients.map(normalizeIngredient).filter(Boolean);
        if (Array.isArray(r.ings)) return r.ings.map(normalizeIngredient).filter(Boolean);
        return [];
      };

      // helper: check if recipe contains all detected items (respecting counts)
      const recipeHasAllItems = (r) => {
        const rCounts = buildCounts(getRecipeIngredients(r));
        for (const [name, cnt] of detectedCounts.entries()) {
          if ((rCounts.get(name) || 0) < cnt) return false;
        }
        return true;
      };

      // helper: overlap count
      const recipeOverlapCount = (r) => {
        const ingr = getRecipeIngredients(r);
        let matches = 0;
        for (const n of ingr) if (detectedSet.has(n)) matches++;
        return matches;
      };

      // helper: recipe time numeric (missing/invalid -> Infinity)
      const recipeTimeNum = (r) => {
        const t = r.time ?? r.timeMins ?? r.duration ?? r.durationMins;
        const n = Number(t);
        if (!isFinite(n) || n <= 0) return Infinity;
        return n;
      };

      // merge candidates (exact + recs) but filter to only related recipes
      const candidates = [...(exact || []), ...(recs || [])];

      const sigs = new Set();
      const finalList = [];

      const pushIfUnique = (r) => {
        const title = (r.title || r.name || "Untitled").toString();
        const ing = getRecipeIngredients(r).join(",");
        const sig = `${title}|${ing}`;
        if (!sigs.has(sig)) {
          sigs.add(sig);
          finalList.push(r);
        }
      };

      // Evaluate each candidate and include only if related
      for (const r of candidates) {
        const overlap = recipeOverlapCount(r);
        if (!overlap) continue; // skip recipes with zero overlap (unrelated)

        const hasAll = recipeHasAllItems(r);
        const tnum = recipeTimeNum(r);

        if (hasAll) {
          // contains every detected item -> include (ignore time)
          pushIfUnique(r);
        } else {
          // partial match: include only if within time limit
          if (tnum <= Number(timeMins)) pushIfUnique(r);
        }
      }

      // If after filtering we have nothing, create small fallback recipes for each detected item
      if (finalList.length === 0) {
        // optional: you can prefer server exact matches even if filtered earlier — but user wanted related only
        // Generate quick fallback recipes (one per detected item)
        const fallback = detectedItems.map(it => {
          const name = normalizeIngredient(typeof it === "string" ? it : (it.name || it.label || ""));
          return generateQuickRecipe(name, Number(timeMins) || 15);
        });
        // dedupe and set as results
        for (const f of fallback) pushIfUnique(f);
      }

      setRecipes(finalList);
      setDidGenerate(true);

      if (finalList.length) {
        setTimeout(() => {
          document.getElementById("recipes-grid")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 120);
      }
    } catch (err) {
      console.error("generate-recipe error", err);
      const serverMsg = err?.response?.data?.error || err?.response?.data?.detail || err?.message || "Recipe generation failed.";
      setError(serverMsg);
    } finally {
      setLoadingRecipe(false);
    }
  }


  function saveRecipeToLocal(recipe) {
    try {
      const saved = JSON.parse(localStorage.getItem("mp_saved_recipes") || "[]");
      const title = recipe.title || recipe.name || "Untitled";
      const key = title + '|' + (recipe.ingredients || []).join(',');
      if (saved.find(s => s.__sig === key)) { alert("Already saved"); return; }
      const toSave = { ...recipe, __sig: key, savedAt: Date.now() };
      saved.unshift(toSave);
      localStorage.setItem("mp_saved_recipes", JSON.stringify(saved.slice(0, 60)));
      alert("Saved to local collection");
    } catch (e) { console.error(e); alert("Save failed"); }
  }

  function downloadJSON(obj, filename = "recipes.json") {
    const blob = new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="fs-container">
      <header className="fs-header">
        <div>
          <h1>Fridge Scanner</h1>
          <p className="muted">Upload a photo of your open fridge — auto-detect ingredients and get recipes you can cook in <strong>{timeMins} min</strong>.</p>
        </div>
        <div className="actions">
          <button className="btn ghost" onClick={() => { setImageFile(null); setImageUrl(null); setDetectedItems([]); setRawLabels([]); setRecipes(null); setError(null); }}>
            Reset
          </button>
          <button className="btn primary" onClick={() => fileInputRef.current?.click()}>Choose Image</button>
          <input ref={fileInputRef} type="file" accept="image/*" onChange={onFileChange} style={{ display: "none" }} />
        </div>
      </header>

      <main className="fs-main">
        {/* Left column */}
        <section className="card upload-card"
          onDrop={onDrop} onDragOver={onDragOver} onDragLeave={onDragLeave}
          aria-label="Upload area"
        >
          <div className={`drop-area ${dragActive ? "drag-active" : ""}`} onClick={() => fileInputRef.current?.click()}>
            {imageUrl ? (
              <img src={imageUrl} alt="Selected fridge" className="preview-img" />
            ) : (
              <div className="drop-placeholder">
                <div className="icon">📷</div>
                <div className="title">Drop a fridge photo here</div>
                <div className="muted">Or click to choose a file</div>
              </div>
            )}
          </div>

          <div className="controls-row">
            <div className="left-controls">
              <button className={`btn ${detecting ? "disabled" : "secondary"}`} onClick={runDetection} disabled={detecting}>
                {detecting ? "Detecting…" : "Detect items"}
              </button>

              <div className="time-control">
                <label className="muted small">Time</label>
                <div className="time-inputs">
                  <input type="range" min="10" max="30" value={timeMins} onChange={(e) => setTimeMins(Number(e.target.value))} />
                  <input className="time-num" type="number" min="10" max="30" value={timeMins} onChange={(e) => setTimeMins(Number(e.target.value))} />
                </div>
              </div>
            </div>

            <div className="right-controls">
              <button className="btn accent" onClick={generateRecipes} disabled={loadingRecipe || detecting}>
                {loadingRecipe ? "Generating…" : "Generate recipes"}
              </button>
            </div>
          </div>

          {error && <div className="error">{error}</div>}

          <div className="detected-section">
            <h3>Detected / Selected</h3>

            <div className="selected-list">
              {detectedItems.length === 0 ? <div className="muted">No items selected yet — use detection or add manually.</div> :
                detectedItems.map((it, idx) => (
                  <div key={idx} className="chip selected">
                    <span>{it}</span>
                    <button aria-label={`remove ${it}`} onClick={() => removeDetected(idx)} className="chip-x">✕</button>
                  </div>
                ))
              }
            </div>

            <div className="manual-add">
              <input placeholder="Add item (e.g., onion)" value={manualItem} onChange={(e) => setManualItem(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') addManualItem(); }} />
              <button className="btn ghost" onClick={addManualItem}>Add</button>
            </div>
          </div>

          <div className="raw-section">
            <h4>Raw labels (tap to add)</h4>
            {detecting && <div className="skeleton-row" aria-hidden>Loading labels…</div>}

            {!detecting && rawLabels.length === 0 && <div className="muted">No raw labels yet. Run detection or check server.</div>}

            <div className="raw-chips">
              {rawLabels.map((r, i) => {
                const name = (r.name || r.id || JSON.stringify(r)).toString();
                const value = r.value ?? r.score ?? 0;
                const n = normalizeIngredient(name);
                const active = detectedItems.map(d => normalizeIngredient(d)).includes(n);
                return (
                  <button
                    key={i}
                    className={`chip ${active ? "active" : ""}`}
                    onClick={() => toggleRawToDetected(name)}
                    title={`Confidence ${(value * 100).toFixed(0)}%`}
                  >
                    <span className="chip-name">{name}</span>
                    <span className="chip-conf">{(value * 100).toFixed(0)}%</span>
                  </button>
                );
              })}
            </div>

            <div className="raw-actions">
              <button className="btn ghost" onClick={() => downloadJSON(rawLabels, "raw-labels.json")}>Export labels</button>
            </div>
          </div>
        </section>

        {/* Right column */}
        <aside className="card right-card">
          <div className="summary">
            <div>
              <div className="muted">Selected ingredients</div>
              <div className="big">{detectedItems.length}</div>
            </div>
            <div>
              <div className="muted">Recipe options</div>
              <div className="big">{recipes ? recipes.length : 0}</div>
            </div>
          </div>

          <div className="guide card-mini">
            <h4>Tips</h4>
            <ul>
              <li>Use a single shelf photo for best results.</li>
              <li>Good lighting and minimal packaging helps detection.</li>
              <li>Tap a raw label to add it to selected ingredients.</li>
            </ul>
          </div>

          <div className="saved card-mini">
            <h4>Saved</h4>
            <div className="muted small">Saved recipes are stored locally in your browser.</div>
            <div className="btn-row">
              <button className="btn ghost" onClick={() => {
                const s = JSON.parse(localStorage.getItem("mp_saved_recipes") || "[]");
                if (!s.length) return alert("No saved recipes");
                downloadJSON(s, "saved-recipes.json");
              }}>Export saved</button>
              <button className="btn ghost" onClick={() => {
                if (confirm("Clear all saved recipes?")) {
                  localStorage.removeItem("mp_saved_recipes");
                  alert("Cleared saved recipes");
                }
              }}>Clear</button>
            </div>
          </div>
        </aside>
      </main>

      {/* Recipes grid */}
      <section id="recipes-grid" className="recipes-section">
        <div className="recipes-header">
          <h2>Recipes</h2>
          <div className="recipes-actions">
            <button className="btn ghost" onClick={() => downloadJSON(recipes || [], "recipes.json")}>Download</button>
            <button className="btn ghost" onClick={() => { navigator.clipboard.writeText(JSON.stringify(recipes || [], null, 2)); alert("Copied JSON to clipboard"); }}>Copy</button>
          </div>
        </div>

        {loadingRecipe && <div className="recipes-loading">Generating recipes…</div>}

        {!loadingRecipe && (!recipes || recipes.length === 0) && (
          <div className="muted">No recipes yet — run detection and generate.</div>
        )}

        {!loadingRecipe && recipes && recipes.length > 0 && (
          <div className="recipes-grid">
            {recipes.map((r, i) => {
              const title = r.title || r.name || "Untitled";
              const time = r.time || r.timeMins || r.duration || "-";
              const ingredients = Array.isArray(r.ingredients) ? r.ingredients : (r.ings || []);
              const steps = Array.isArray(r.steps) ? r.steps : (r.instructions || []);
              return (
                <article key={i} className="recipe-card">
                  <header className="recipe-head">
                    <h3>{title}</h3>
                    <div className="time">{time}</div>
                  </header>

                  <div className="recipe-body">
                    <div className="muted small">Ingredients</div>
                    <div className="ingredients">
                      {(ingredients || []).map((ing, idx) => <span key={idx} className="ing-chip">{ing}</span>)}
                    </div>

                    <details className="steps" >
                      <summary>Show steps</summary>
                      <ol>
                        {(steps || []).map((s, idx) => <li key={idx}>{s}</li>)}
                      </ol>
                    </details>
                  </div>

                  <footer className="recipe-actions">
                    <button className="btn primary" onClick={() => alert("Start cooking — good luck ✨")}>Start</button>
                    <button className="btn ghost" onClick={() => saveRecipeToLocal(r)}>Save</button>
                  </footer>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
