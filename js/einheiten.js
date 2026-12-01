// ═══ EINHEITEN — eine Liste für Lager-App und /store ═══
// Neue Einheit nur hier ergänzen, beide Formulare lesen diese Liste.
const EINHEITEN = ["Stk.", "kg", "g", "L", "ml", "Fl.", "Pkg.", "Dose", "Karton", "Eimer", "Bund"];

// Gebinde (artikel.pack_unit); "" = kein Gebinde
const GEBINDE = ["", "Karton", "Kiste", "Packung", "Sack", "Eimer", "Box", "Kolli", "Gebinde"];

function _optEsc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }

function gebindeOptionen(aktuell) {
  const a = String(aktuell || "").trim();
  const liste = a && !GEBINDE.includes(a) ? [...GEBINDE, a] : GEBINDE;
  return liste.map(u => `<option value="${_optEsc(u)}"${u === a ? " selected" : ""}>${u ? _optEsc(u) : "—"}</option>`).join("");
}

// <option>-Liste; eine gespeicherte Einheit, die nicht in der Liste steht,
// bleibt auswählbar, damit Speichern sie nicht still auf "Stk." umstellt.
function einheitOptionen(aktuell) {
  const a = String(aktuell || "").trim();
  const liste = a && !EINHEITEN.includes(a) ? [...EINHEITEN, a] : EINHEITEN;
  return liste.map(u => `<option value="${_optEsc(u)}"${u === (a || "Stk.") ? " selected" : ""}>${_optEsc(u)}</option>`).join("");
}
