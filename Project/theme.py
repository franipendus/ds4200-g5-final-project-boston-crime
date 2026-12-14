"""Shared chart colors for the project.

Import these in any notebook instead of typing hex codes, e.g.
    from theme import DAY, NIGHT

The website uses the same colors, defined at the top of style.css.
If you change a color here, change it there too.
All color pairs below were checked for colorblind safety.
"""

# Time of day
DAY = '#C17F00'     # amber
NIGHT = '#2E66B0'   # blue

# Three time-of-day periods (Viz 3 and Viz 4): daytime keeps the day amber,
# and the night splits into a lighter evening blue and a darker late-night blue
EVENING = '#6496DA'      # 6 PM - midnight
LATE_NIGHT = '#2C4FA0'   # midnight - 6 AM
PERIOD_COLORS = {'Daytime': DAY, 'Evening': EVENING, 'Late night': LATE_NIGHT}

# Selection (e.g. the Viz 6 brush)
HIGHLIGHT = NIGHT   # selected marks
MUTED = '#C9CED6'   # unselected marks

# Reference lines and labels (e.g. the campus edge in Viz 5)
REFERENCE = '#4D5766'

# Heatmaps and other "how much crime" scales: one hue, light = few, dark = many
SEQUENTIAL_SCHEME = 'blues'

# Same idea using the site's own colors: pale blue -> site blue (--blue) -> night navy (--night)
# Use as alt.Scale(range=SEQUENTIAL_COLORS) (Viz 1 and Viz 2 heatmaps)
SEQUENTIAL_COLORS = ['#eef3fa', '#2E66B0', '#12304d']

# Offense types: the same colors Map 1 uses (data/map1.json)
OFFENSE_COLORS = {
    'Aggravated Assault': '#4C78A8',
    'Auto Theft': '#F58518',
    'Commercial Burglary': '#FFFFFF',
    'Homicide': '#72B7B2',
    'Larceny': '#54A24B',
    'Larceny From Motor Vehicle': '#EECA3B',
    'Other Burglary': '#B279A2',
    'Residential Burglary': '#FF9DA6',
    'Robbery': '#9D755D',
}

# Crime types (Map 1 with "All crime" selected): street crime stands out, non-street crime recedes.
# Street crime = robbery, aggravated assault, homicide, pickpocketing, purse snatching
CRIME_TYPE_COLORS = {'Street crime': '#F58518', 'Non-street crime': '#8FB2DC'}
