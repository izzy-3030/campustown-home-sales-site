// Run from repository root with d3, topojson-client and us-atlas installed.
import * as d from "d3";
import { feature } from "topojson-client";
import fs from "node:fs";
import { createRequire } from "node:module";
const us = createRequire(import.meta.url)("us-atlas/states-10m.json");
const states = feature(us, us.objects.states);
states.features = states.features.filter(
  (f) => +f.id < 57 && ![2, 15].includes(+f.id),
);
const project = d.geoAlbers().fitExtent(
  [
    [8, 8],
    [992, 604],
  ],
  states,
);
const data = d.csvParse(
  fs.readFileSync("data/college_town_home_sales.csv", "utf8"),
);
const points = d.rollups(
  data,
  (a) =>
    project(["longitude", "latitude"].map((k) => d.median(a, (r) => +r[k]))),
  (r) => r.university,
);
fs.writeFileSync(
  "map.js",
  "const geography=" +
    JSON.stringify({ path: d.geoPath(project).digits(1)(states), points }),
);
