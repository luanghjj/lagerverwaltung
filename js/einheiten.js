// ═══ EINHEITEN — eine Liste für Lager-App und /store ═══
// Neue Einheit nur hier ergänzen, beide Formulare lesen diese Liste.
const EINHEITEN = ["Stk.", "kg", "g", "L", "ml", "Fl.", "Pkg.", "Dose", "Karton", "Eimer", "Bund"];

// <option>-Liste; eine gespeicherte Einheit, die nicht in der Liste steht,
// bleibt auswählbar, damit Speichern sie nicht still auf "Stk." umstellt.
function einheitOptionen(aktuell) {
  const a = String(aktuell || "").trim();
  const liste = a && !EINHEITEN.includes(a) ? [...EINHEITEN, a] : EINHEITEN;
  const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  return liste.map(u => `<option value="${esc(u)}"${u === (a || "Stk.") ? " selected" : ""}>${esc(u)}</option>`).join("");
}
