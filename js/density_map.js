// Density map: incidents per hexagon around Snell Library (data made in Project/density_map.ipynb)
const DENSITY_STYLE = "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json";
const DENSITY_ZOOM = 14.2;
const PERIOD_NAMES = { all: "all hours", day: "daytime (6 AM – 6 PM)", night: "nighttime (6 PM – 6 AM)" };
// Shared crime type toggle values (js/charts.js) -> data keys; counts are stored as n_<type>_<period>
const TYPE_KEYS = { "All crime": "all", "Street crime": "street", "Non-street crime": "other" };
const TYPE_WORDS = { all: "", street: "street-crime ", other: "non-street-crime " };

fetch("data/density_map.json")
  .then((r) => r.json())
  .then((data) => {
    const home = data.snell;
    const map = new maplibregl.Map({ container: "density-map", style: DENSITY_STYLE, center: home, zoom: DENSITY_ZOOM });
    let period = "all";
    let type = "all";
    const key = () => `${type}_${period}`;

    // + / - zoom buttons and a home button that flies back to Snell (same buttons as the incident map)
    const controls = document.createElement("div");
    controls.className = "zoom-buttons";
    for (const [text, title, action] of [
      ["+", "Zoom in", () => map.zoomIn()],
      ["−", "Zoom out", () => map.zoomOut()],
      ["⌂", "Back to Snell Library", () => map.flyTo({ center: home, zoom: DENSITY_ZOOM })],
    ]) {
      const button = document.createElement("button");
      button.type = "button";
      button.title = title;
      button.textContent = text;
      button.onclick = action;
      controls.appendChild(button);
    }
    document.getElementById("density-map").appendChild(controls);

    // Snell Library: red pin plus a label to its right
    const pin = new maplibregl.Marker({ color: "#EA4335" }).setLngLat(home).addTo(map);
    pin.getElement().title = "Snell Library";
    const label = document.createElement("div");
    label.className = "map-label";
    label.textContent = "Snell Library";
    new maplibregl.Marker({ element: label, anchor: "left", offset: [12, -20] }).setLngLat(home).addTo(map);

    // Labels on the north side of the two circles
    const top = (ring) => ring.reduce((a, b) => (b[1] > a[1] ? b : a));
    for (const [ring, text] of [[data.ring, "0.5 mi from Snell"], [data.edge, "Approx. campus edge"]]) {
      const el = document.createElement("div");
      el.className = "map-label small";
      el.textContent = text;
      new maplibregl.Marker({ element: el, anchor: "bottom", offset: [0, -3] }).setLngLat(top(ring)).addTo(map);
    }

    // Legend: one swatch per class of the chosen crime type, then the reference marks
    const legend = document.getElementById("density-legend");
    const drawLegend = () => {
      legend.innerHTML =
        "<b>Incidents per hexagon</b><div class='legend-note'>Each hexagon is about 0.02 sq mi (1–2 blocks)</div>" +
        data.labels[type].map((lab, k) => `<div class="legend-row"><span class="hex-swatch" style="background:${data.colors[k]}"></span>${lab}</div>`).join("") +
        "<div class='legend-row legend-gap'><span class='line-swatch'></span>Half-mile ring</div>" +
        "<div class='legend-row'><span class='line-swatch dashed'></span>Campus edge (0.25 mi)</div>" +
        "<div class='legend-note'>Colors are set from the hexagons inside the ring, so busier areas outside it all show as the darkest class. Each crime type has its own classes; they stay the same for all hours, day, and night.</div>";
    };

    // Fill color by class: step through the chosen crime type's breaks for the chosen key
    const fillColor = () => {
      const expr = ["step", ["get", "n_" + key()], data.colors[0]];
      data.breaks[type].forEach((b, k) => expr.push(b, data.colors[k + 1]));
      return expr;
    };
    const hasIncidents = () => [">", ["get", "n_" + key()], 0];

    const count = document.getElementById("density-count");
    function redraw() {
      count.textContent = `${data.ring_totals[key()].toLocaleString()} ${TYPE_WORDS[type]}incidents within the half-mile ring, ${PERIOD_NAMES[period]}`;
      drawLegend();
      if (!map.getLayer("hex-fill")) return;
      map.setPaintProperty("hex-fill", "fill-color", fillColor());
      map.setFilter("hex-fill", hasIncidents());
      map.setFilter("hex-outline", hasIncidents());
      popup.remove();
      map.setFilter("hex-hover", ["==", ["get", "id"], -1]);
    }
    document.querySelectorAll("input[name='period']").forEach((el) =>
      el.addEventListener("change", () => { period = el.value; redraw(); }));
    crimeToggle(document.getElementById("density-type"), (t) => { type = TYPE_KEYS[t]; redraw(); });

    const popup = new maplibregl.Popup({ closeButton: false, closeOnClick: false });

    map.on("load", () => {
      // Put the hexagons under the street and place names so those stay readable
      const firstLabel = map.getStyle().layers.find((l) => l.type === "symbol");
      const below = firstLabel ? firstLabel.id : undefined;

      map.addSource("hexes", { type: "geojson", data: data.hexes });
      map.addLayer({
        id: "hex-fill", type: "fill", source: "hexes",
        paint: { "fill-color": fillColor(), "fill-opacity": 0.75 },
        filter: hasIncidents(),
      }, below);
      map.addLayer({
        id: "hex-outline", type: "line", source: "hexes",
        paint: { "line-color": "#ffffff", "line-width": 1 },
        filter: hasIncidents(),
      }, below);
      map.addLayer({
        id: "hex-hover", type: "line", source: "hexes",
        paint: { "line-color": "#EA4335", "line-width": 2.5 },
        filter: ["==", ["get", "id"], -1],
      });

      // Half-mile ring (solid) and approximate campus edge (dashed), same distances as Viz 5 and Viz 6
      const line = (coords) => ({ type: "Feature", geometry: { type: "LineString", coordinates: coords } });
      map.addSource("ring", { type: "geojson", data: line(data.ring) });
      map.addSource("edge", { type: "geojson", data: line(data.edge) });
      map.addLayer({ id: "ring", type: "line", source: "ring", paint: { "line-color": "#4D5766", "line-width": 2.5 } });
      map.addLayer({
        id: "edge", type: "line", source: "edge",
        paint: { "line-color": "#4D5766", "line-width": 1.5, "line-dasharray": [3, 2] },
      });

      // Hover a hexagon: outline it and show its numbers for the chosen period
      map.on("mousemove", "hex-fill", (e) => {
        map.getCanvas().style.cursor = "pointer";
        const f = e.features[0].properties;
        const n = f["n_" + key()];
        const perSqMi = Math.round(n / data.hex_area_sq_mi / 10) * 10;
        map.setFilter("hex-hover", ["==", ["get", "id"], f.id]);
        popup.setLngLat(e.lngLat)
          .setHTML(
            `<div class="map-popup"><b>${n} incident${n === 1 ? "" : "s"}</b>, ${PERIOD_NAMES[period]}` +
            `<br>≈ ${perSqMi.toLocaleString()} per sq mi` +
            `<br>Most common: ${data.offenses[f["o_" + key()]]}` +
            `<br>Top street: ${data.streets[f["s_" + key()]]}` +
            `<br><span class="muted">${f.ring ? "Inside" : "Outside"} the half-mile ring</span></div>`)
          .addTo(map);
      });
      map.on("mouseleave", "hex-fill", () => {
        map.getCanvas().style.cursor = "";
        map.setFilter("hex-hover", ["==", ["get", "id"], -1]);
        popup.remove();
      });
    });

    redraw();
  })
  .catch((err) => {
    document.getElementById("density-map").textContent = "Could not load the density map: " + err;
  });
