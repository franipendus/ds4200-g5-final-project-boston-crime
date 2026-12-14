# Walking Home Safely

DS4200 final project website: Boston crime incident reports, Sep 2017 - Aug 2018.

## Pages

| Page | Section | Visualizations |
|---|---|---|
| `index.html` | Home | Introduction |
| `overview.html` | Boston overview (citywide) | Viz 7, Viz 1, Viz 2, Map 1 |
| `where.html` | Where it happens | Density map, Viz 6 |
| `what.html` | What happens | Viz 3 |
| `when.html` | When it happens | Viz 4 |
| `walk-home.html` | The walk home itself | Viz 5 |
| `summary.html` | Takeaways | Key findings, safety tips, limitations and future work |

## Folders

- `charts/` holds Altair charts  
- `data/` holds data files that pages load (Map 1 uses `data/map1.json`, the density map uses `data/density_map.json`)
- `js/` holds page scripts (`charts.js` draws the Altair charts, `map1.js` draws Map 1, `density_map.js` draws the density map)
- `Project/` holds the notebooks that make the charts, plus `crime.csv`
- Viz 7 (`Project/viz7.ipynb`) compares three school years, so it reads the full Kaggle download saved as `Project/crime 2.csv` ([Kaggle](https://www.kaggle.com/datasets/ankkur13/boston-crime-data)). It is committed in the repo (about 60 MB).

## Colors

Chart colors are in `Project/theme.py`. Import them in a notebook instead of typing hex codes:

```python
from theme import DAY, NIGHT, HIGHLIGHT, MUTED, REFERENCE, SEQUENTIAL_SCHEME, OFFENSE_COLORS
```

The website's colors are at the top of `style.css`. If you change a color in one file, change it in the other too.

## Other Notes

### WebGL

Map 1 is drawn with MapLibre, which needs WebGL (the browser's graphics acceleration). WebGL is built into the browser, not an extension, so there's nothing to install. If it's turned off, the Map 1 section on `overview.html` comes up blank, including the offense checkboxes and the incident count.

To check, open https://get.webgl.org. If you don't see a spinning cube, turn WebGL on:

- **Chrome:** Settings → System → turn on **Use graphics acceleration when available**, then click **Relaunch**. Under WebGL, `chrome://gpu` should say "Hardware accelerated".
- **Safari:** WebGL is on by default, so the map should work. If it doesn't, try Chrome.
- **Firefox:** go to `about:config`, search `webgl.disabled` and set it to `false`.

