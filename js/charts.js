// Draws an Altair/Vega-Lite chart saved as JSON into the element with the given id.
// Usage in a page: <div id="viz3" class="chart"></div> then embedChart("viz3", "charts/viz3.json");
// Pass { crimeToggle: true } for a chart with a "crime_type" param: the shared crime type
// toggle is added above the chart and drives that param.
function embedChart(id, file, options = {}) {
  // Use the site font in every chart
  const config = { font: '"Public Sans", system-ui, sans-serif' };
  const el = document.getElementById(id);
  const shown = vegaEmbed("#" + id, file, { actions: false, config });
  if (options.crimeToggle) {
    const toggle = document.createElement("div");
    el.before(toggle);
    shown.then(({ view }) => crimeToggle(toggle, (type) => view.signal("crime_type", type).runAsync()));
  }
  shown.catch((err) => {
    el.textContent = "Could not load " + file + ": " + err;
  });
}

// The crime type toggle used on every chart and map that can switch crime types, so they all
// look and behave the same. Groups are explained on the home page (index.html#crime-types).
const CRIME_TYPES = ["All crime", "Street crime", "Non-street crime"];
let crimeToggleCount = 0;
function crimeToggle(container, onChange) {
  const name = "crime-type-" + crimeToggleCount++;
  container.className = "map-controls crime-toggle";
  container.innerHTML =
    "<span>Crime type:</span>" +
    '<div class="period-toggle">' +
    CRIME_TYPES.map((t, k) =>
      `<label><input type="radio" name="${name}" value="${t}"${k ? "" : " checked"}> ${t}</label>`).join("") +
    "</div>" +
    '<a class="crime-help" href="index.html#crime-types">What\'s in each group?</a>';
  container.addEventListener("change", (e) => onChange(e.target.value));
}
