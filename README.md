# [CollegeTown Insights Home Market Sales - 2026]

## What this site is for

CollegeTown Insights is an interactive website that explores housing markets across U.S. college towns. It allows users to compare home prices, distance from campus, days on the market, and other housing trends. The site is designed for students, families, potential homebuyers, and anyone interested in understanding housing affordability near universities.

## Live site

https://izzy-3030.github.io/campustown-home-sales-site/

## Data notes

The website uses the College-Town Home Sales dataset collected in March 2026. Several steps were taken to make the results more accurate and meaningful.

- **Sale prices:** Most analyses include homes priced between $10,000 and $5,000,000 to reduce the impact of extreme values. Questions 2, 9, and the first ranking in Question 3 include all prices.
- **Days on market:** Calculated from the listing date to the contract date. Sales missing either date are excluded from this calculation. Same-day contracts count as zero days.
- **Duplicate addresses:** Sales with the same street address are kept because they may represent different units. Each listing ID represents a separate sale.
- **Home types:** Home type classifications are avoided because some properties are incorrectly labeled.
- **Unrealistic values:** Price per square foot is avoided because some properties report zero living area. Extreme and unreliable property characteristics are avoided in comparisons.
- **Median sale price:** The middle sale price when prices are arranged from lowest to highest.
- **Mean sale price:** The total sale price divided by the number of sales.
- **Distance from campus:** The straight-line distance in miles between a property and its assigned campus landmark.
- **Tax burden:** Total annual property taxes divided by total sale prices, including only positive taxes below 10% of the sale price.
- **Sales by year and month:** Based on closing dates. Some years have incomplete data because collection ended in March 2026.

## Tools I used

- I used ChatGPT Codex Cloud, Astra Light 6.3 to create and build the website, analyze the data, and refine the design.
- CSS was used for styling, colors, and responsive layouts. JavaScript for interactive charts, filters, maps, and calculations.
- SQLite was used to verify calculations.
- GitHub was used for version control.
- GitHub Pages was used for publishing the website.

## Citation

College-town home sales dataset, version 1.0 (2026). University of Illinois-Deloitte Foundation Center for Business Emerging Technologies. Data collected March 2026.

