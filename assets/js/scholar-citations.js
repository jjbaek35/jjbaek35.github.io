(async function () {
  "use strict";
  const status = document.getElementById("scholar-status");
  if (!status) return;
  try {
    const url = new URL("../data/scholar.json", document.currentScript ? document.currentScript.src : new URL("/assets/js/scholar-citations.js", location.origin));
    const response = await fetch(url, {cache:"no-cache"});
    if (!response.ok) throw new Error("Unavailable");
    const d = await response.json();
    if (d.author_id !== "56y8y6QAAAAJ") throw new Error("Invalid profile");
    const fmt = n => Number.isSafeInteger(n) && n >= 0 ? n.toLocaleString("en-US") : "—";
    for (const k of ["citations","h_index","i10_index"]) {
      document.getElementById("scholar-"+k+"-all").textContent = fmt(d.metrics[k].all);
      document.getElementById("scholar-"+k+"-recent").textContent = fmt(d.metrics[k].recent);
    }
    const year = d.metrics.citations.since_year;
    if (Number.isSafeInteger(year)) document.getElementById("scholar-recent-heading").textContent = "Since "+year;
    const chart = document.getElementById("scholar-chart");
    const rows = d.graph.filter(x => Number.isSafeInteger(x.year) && Number.isSafeInteger(x.citations) && x.citations >= 0);
    const max = Math.max(1,...rows.map(x=>x.citations));
    for (const x of rows) {
      const row = document.createElement("div");
      row.style.cssText = "display:grid;grid-template-columns:52px 1fr 70px;gap:10px;align-items:center;margin:8px 0";
      const label=document.createElement("span"); label.textContent=x.year;
      const track=document.createElement("div"); track.style.cssText="background:#e9edf1;height:16px;border-radius:3px";
      const bar=document.createElement("div"); bar.style.cssText="background:#287ca9;height:16px;border-radius:3px;width:"+(100*x.citations/max)+"%";
      track.appendChild(bar); track.setAttribute("aria-hidden","true");
      const value=document.createElement("span"); value.textContent=fmt(x.citations);
      row.append(label,track,value); chart.appendChild(row);
    }
    const date=new Date(d.updated_at);
    if (Number.isNaN(date.getTime())) throw new Error("Invalid timestamp");
    const stale=Date.now()-date.getTime()>3*86400000;
    status.textContent="Last successful update: "+date.toLocaleString("en-US",{timeZone:"America/Phoenix"})+" Arizona time."+(stale?" Data may be stale.":"");
    document.getElementById("scholar-panel").hidden=false;
  } catch (_) {
    status.textContent="Citation data is not yet available. Please visit the Google Scholar profile.";
  }
})();
