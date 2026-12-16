function parseCSV(text) {
  const rows = [];
  let row = [],
    field = "",
    quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n") {
      row.push(field.replace(/\r$/, ""));
      rows.push(row);
      row = [];
      field = "";
    } else field += ch;
  }
  if (field || row.length) {
    row.push(field.replace(/\r$/, ""));
    rows.push(row);
  }
  const headers = rows.shift();
  return rows
    .filter((r) => r.length === headers.length)
    .map((r) => Object.fromEntries(headers.map((h, i) => [h, r[i]])));
}
const $ = (id) => document.getElementById(id),
  put = (id, h) => ($(id).innerHTML = h);
const num = (n) =>
    n == null ? "—" : n.toLocaleString("en-US", { maximumFractionDigits: 2 }),
  usd = (n) => (n == null ? "—" : "$" + num(Math.round(n))),
  pct = (n) => n.toFixed(3) + "%";
const sum = (a, k) => a.reduce((v, r) => v + r[k], 0),
  mean = (a) => sum(a, "p") / a.length;
function med(a, k = "p") {
  let b = a
      .map((r) => r[k])
      .filter((v) => v != null)
      .sort((x, y) => x - y),
    i = b.length >> 1;
  return !b.length ? null : b.length % 2 ? b[i] : (b[i] + b[i - 1]) / 2;
}
const val = (id) => $(id).value,
  read = (id, fallback) => (val(id) === "" ? fallback : +val(id));
const params = new URLSearchParams(location.search);
function control(id, label, items, def = "", extra = "") {
  let opts = items?.map((v) => (Array.isArray(v) ? v : [v, v]));
  let v = params.get(id) ?? def;
  return (
    "<label>" +
    label +
    (opts
      ? '<select id="' +
        id +
        '">' +
        opts
          .map(
            ([x, s]) =>
              '<option value="' +
              x +
              '" ' +
              (x == v ? "selected" : "") +
              ">" +
              s +
              "</option>",
          )
          .join("") +
        "</select>"
      : '<input type="number" min="0" id="' +
        id +
        '" value="' +
        (v === "" ? "" : Number(v)) +
        '" ' +
        extra +
        ">") +
    "</label>"
  );
}
function save() {
  let p = new URLSearchParams();
  document
    .querySelectorAll("select,input[type=number]")
    .forEach((e) => p.set(e.id, e.value));
  if (document.body.classList.contains("dark")) p.set("dark", "1");
  history.replaceState(null, "", "?" + p + location.hash);
}
document.body.classList.toggle("dark", params.has("dark"));
$("theme").onclick = () => {
  document.body.classList.toggle("dark");
  save();
};
const group = (rows, key, keys, fn) =>
  keys.map((name) => {
    const a = rows.filter((r) => r[key] === name);
    return { name, n: a.length, v: med(a), ...fn?.(a) };
  });
const desc = (a, b) => (b.v ?? -Infinity) - (a.v ?? -Infinity);
function extremes(a, low = false) {
  const b = a.filter((x) => x.v != null).sort(desc);
  return b.filter((x) => x.v === (low ? b.at(-1) : b[0]).v);
}
const names = (a) => a.map((x) => x.name).join(" · "),
  best = (a, f, low = false) => {
    let b = extremes(a, low);
    return b.length
      ? "<strong>" + names(b) + "</strong> (" + f(b[0].v) + ")"
      : "No matching sales";
  };
function columns(a, top, months = false) {
  const max = Math.max(1, ...a.map((x) => x.v));
  return (
    '<div class="columns ' +
    (months ? "months" : "hist") +
    '">' +
    a
      .map(
        (x, i) =>
          '<div class="' +
          (top.includes(x) ? "win" : "") +
          '"><div><i style="height:' +
          (100 * x.v) / max +
          '%"><b>' +
          num(x.v) +
          "</b></i></div><small>" +
          (months ? x.name.slice(0, 3) : 2 * i + "–<" + (2 * i + 2)) +
          "</small></div>",
      )
      .join("") +
    "</div>"
  );
}
function bars(a, f, top = extremes(a), extra = () => "", type = "") {
  let max = Math.max(1, ...a.map((x) => Math.abs(x.v)));
  return a
    .map(
      (x) =>
        '<div class="row ' +
        type +
        (top.includes(x) ? " win" : "") +
        '"><span>' +
        x.name +
        '</span><div class="track"><i style="width:' +
        (100 * Math.abs(x.v)) / max +
        '%"></i></div><b>' +
        f(x.v) +
        "</b>" +
        extra(x) +
        "</div>",
    )
    .join("");
}
const titles = [
  "City sale prices",
  "Mean versus median",
  "City rankings by mean price",
  "Annual price change",
  "Time to contract",
  "Property tax burden",
  "Prices by bedroom count",
  "Market speed by price",
  "Monthly sales",
  "Distance to campus",
];
function answer(i, p, axis, h) {
  put("a" + i, "<p>" + p + "</p><h3>" + axis + "</h3>" + h);
}
const icons = [
  "M3 10L12 3l9 7v11H3z M9 21v-8h6v8",
  "M4 20V11h3v9z M11 20V4h3v16z M18 20V8h3v12z",
  "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2",
  "M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
];
function icon(i) {
  let color = ["#6650d9", "#078677", "#c57418", "#4378d7"][i];
  return (
    '<svg viewBox="0 0 24 24" style="background:' +
    color +
    "18;color:" +
    color +
    '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="' +
    icons[i] +
    '"/></svg>'
  );
}
function start(rows) {
  const all = rows.map((r) => ({
    c: r.city + ", " + r.state,
    u: r.university,
    p: +r.sale_price,
    y: r.sale_date.slice(0, 4),
    m: +r.sale_date.slice(5, 7),
    b: +r.beds,
    d:
      r.contract_date && r.list_date
        ? (Date.parse(r.contract_date) - Date.parse(r.list_date)) / 86400000
        : null,
    t: +r.tax_annual_amount,
    l: +r.miles_to_campus,
    h: r.has_basement || "unknown",
  }));
  const data = all.filter((r) => r.p >= 10000 && r.p <= 5000000);
  const keys = (k) =>
    [...new Set(all.map((r) => r[k]))].sort((a, b) =>
      typeof a === "number" ? a - b : a.localeCompare(b),
    );
  const cities = keys("c"),
    unis = keys("u"),
    years = keys("y").filter(Boolean),
    beds = keys("b");
  const city = (a, fn) => group(a, "c", cities, fn),
    camp = (a, fn) => group(a, "u", unis, fn);
  put(
    "questionsList",
    titles
      .map(
        (t, i) =>
          '<section id="q' +
          (i + 1) +
          '"><h2><em>Q' +
          (i + 1) +
          "</em> " +
          t +
          '</h2><div class="controls" id="f' +
          (i + 1) +
          '"></div><div id="a' +
          (i + 1) +
          '" aria-live="polite"></div></section>',
      )
      .join(""),
  );
  put(
    "jump",
    titles
      .map((t, i) => '<a href="#q' + (i + 1) + '">Q' + (i + 1) + "</a>")
      .join(""),
  );
  let a = city(data).sort(desc);
  answer(
    1,
    "Highest median sale price: " + best(a, usd) + ".",
    "City · median sale price (USD)",
    bars(a, usd),
  );
  let raw = city(all, (g) => ({
    v: mean(g),
    mid: med(g),
    gap: 100 * (mean(g) / med(g) - 1),
    high: Math.max(...g.map((r) => r.p)),
  })).sort(desc);
  let gap = raw.map((x) => ({ ...x, v: x.gap, avg: x.v })).sort(desc),
    w = gap[0];
  answer(
    2,
    "The largest gap is in " +
      best(gap, pct) +
      ". Its " +
      usd(w.high) +
      " maximum pulls the mean to " +
      usd(w.avg) +
      " while the median stays at " +
      usd(w.mid) +
      ". The gap divides the difference by the median.",
    "City · gap (%) · mean / median (all prices)",
    bars(
      gap,
      pct,
      [w],
      (x) => "<small>" + usd(x.avg) + " / " + usd(x.mid) + "</small>",
    ),
  );
  let scoped = city(data, (g) => ({ v: mean(g) })).sort(desc);
  let ranks = raw.map((x, i) => ({
    ...x,
    old: i + 1,
    v: scoped.findIndex((z) => z.name === x.name) + 1,
  }));
  let changed = ranks.filter((x) => x.old !== x.v);
  answer(
    3,
    changed
      .map(
        (x) =>
          x.name +
          " moved " +
          (x.old > x.v ? "up " : "down ") +
          Math.abs(x.old - x.v) +
          " (" +
          x.old +
          " to " +
          x.v +
          ")",
      )
      .join(". ") + ". All other ranks stayed the same.",
    "City · rank 1 is highest · all prices to in-scope",
    ranks
      .map(
        (x) =>
          '<div class="row ' +
          (changed.includes(x) ? "win" : "") +
          '"><span>' +
          x.name +
          '</span><svg viewBox="0 0 180 14"><line x1="5" x2="175" y1="7" y2="7" stroke="var(--line)"/><line x1="' +
          (10 * x.old - 5) +
          '" x2="' +
          (10 * x.v - 5) +
          '" y1="7" y2="7" stroke="currentColor" stroke-width="3"/><circle cx="' +
          (10 * x.old - 5) +
          '" cy="7" r="4" fill="var(--card)" stroke="currentColor"/><circle cx="' +
          (10 * x.v - 5) +
          '" cy="7" r="3" fill="currentColor"/></svg><b>' +
          x.old +
          " → " +
          x.v +
          "</b></div>",
      )
      .join(""),
  );
  const changes = camp(data, (g) => ({
    v:
      100 *
      (med(g.filter((r) => r.y === "2025")) /
        med(g.filter((r) => r.y === "2024")) -
        1),
  })).sort(desc);
  let down = changes.filter((x) => x.v < 0);
  answer(
    4,
    "Largest increase: " +
      best(changes, pct) +
      ". Declines: " +
      down.map((x) => x.name + " (" + pct(x.v) + ")").join(" and ") +
      ".",
    "Campus · median price change, 2024–2025 (% magnitude)",
    bars(changes, pct, [changes[0], ...down]),
  );
  const days = (g) => ({ v: med(g, "d") });
  let speed = camp(data, days).sort(desc);
  answer(
    5,
    "Slowest: " +
      best(speed, num) +
      " days. Fastest: " +
      best(speed, num, true) +
      " days.",
    "Campus · median days on market",
    bars(speed, num, [speed[0], ...extremes(speed, true)], undefined, "dot"),
  );
  let taxes = camp(
    data.filter((r) => r.t > 0 && r.t < r.p / 10),
    (g) => ({ v: (100 * sum(g, "t")) / sum(g, "p") }),
  ).sort(desc);
  answer(
    6,
    "Highest burden: " +
      best(taxes, pct) +
      ". Lowest: " +
      best(taxes, pct, true) +
      ".",
    "Campus · annual tax as a share of sale prices (%)",
    bars(taxes, pct, [taxes[0], taxes.at(-1)]),
  );
  const field = (id, title, value) =>
    control(id, title, null, value, 'step="any"');
  put("f7", control("exact", "Exact bedrooms", beds, 3));
  put(
    "f8",
    field("from", "Minimum ($)", 100000) + field("to", "Maximum ($)", 400000),
  );
  put(
    "f9",
    control("place", "City", cities, "Champaign, IL") +
      control("when", "Sale year", years, 2025),
  );
  put(
    "f10",
    control(
      "school",
      "Campus area",
      unis,
      "University of Illinois Urbana-Champaign",
    ) +
      field("budget", "Budget ($)", 400000) +
      field("least", "Minimum bedrooms", 3),
  );
  const count = (x) => "<small>" + num(x.n) + " sales</small>";
  function dynamic(i) {
    if (i === 7 || i === 8) {
      let price = i === 7;
      let list = city(
        data.filter((r) =>
          price
            ? r.b === +val("exact")
            : r.p >= read("from", 0) &&
              r.p <= read("to", Infinity) &&
              r.d != null,
        ),
        price ? null : days,
      ).sort((a, b) => (a.v ?? Infinity) - (b.v ?? Infinity));
      let winners = extremes(list, true),
        fmt = price ? usd : num;
      answer(
        i,
        winners.length
          ? (price ? "Lowest median price: " : "Shortest median time: ") +
              winners
                .map(
                  (x) =>
                    "<strong>" +
                    x.name +
                    "</strong> at " +
                    fmt(x.v) +
                    (price ? "" : " days") +
                    " (" +
                    num(x.n) +
                    " sales)",
                )
                .join(" · ")
          : "No sales match. Try a wider selection.",
        price
          ? "City · median price (USD) · sales"
          : "City · median days on market · dated sales",
        bars(list, fmt, winners, count),
      );
    } else if (i === 9) {
      let subset = all.filter(
        (r) => r.c === val("place") && r.y === val("when"),
      );
      let months =
        "January February March April May June July August September October November December"
          .split(" ")
          .map((name, j) => ({
            name,
            v: subset.filter((r) => r.m === j + 1).length,
          }));
      let peaks = extremes(months);
      answer(
        9,
        subset.length
          ? "Most sales: " + best(months, num) + " sales."
          : "No sales recorded in this year. All months have zero sales.",
        "Closing month · sale count, all prices",
        columns(months, peaks, true),
      );
    } else {
      let matches = data.filter(
        (r) =>
          r.u === val("school") &&
          r.p <= read("budget", Infinity) &&
          r.b >= read("least", 0),
      );
      let m = med(matches, "l");
      let bins = Array.from({ length: 8 }, (_, j) => ({
        name: 2 * j + " to <" + (2 * j + 2) + " mi",
        v: matches.filter((r) => Math.floor(r.l / 2) === j).length,
      }));
      answer(
        10,
        matches.length
          ? "<strong>" +
              num(matches.length) +
              " sales</strong> meet the criteria. Median distance is <strong>" +
              num(m) +
              " miles</strong>."
          : "No sales match. Try increasing the budget.",
        "Distance (miles) · sales per two-mile interval",
        columns(bins, m == null ? [] : [bins[Math.floor(m / 2)]]) +
          (m == null
            ? ""
            : "<small>Highlighted interval contains the median of " +
              num(m) +
              " miles.</small>"),
      );
    }
  }
  for (let i = 7; i <= 10; i++) {
    dynamic(i);
    $("f" + i).oninput = () => dynamic(i);
  }
  let scopedW = scoped.find((x) => x.name === w.name);
  put(
    "quality",
    "<h2>P1 · How extreme prices change the rankings</h2><article><p>In " +
      w.name +
      ", the most expensive recorded sale was " +
      usd(w.high) +
      ". Every dollar of that price enters the sum used to calculate the mean. The median depends on the middle observations, so a single very large value has much less influence on it.</p><p>I kept all listing IDs in the source and applied the price limits only to questions that call for them. Across the dataset that leaves out " +
      num(all.filter((r) => r.p < 10000).length) +
      " sales below $10,000 and " +
      num(all.filter((r) => r.p > 5000000).length) +
      " above $5 million. Some high prices could represent genuine luxury homes. The cutoff defines which part of the market the comparison covers.</p><p>The table shows why this matters even when the median looks stable. Removing just " +
      num(w.n - scopedW.n) +
      " sales in Athens dropped its average below both Madison and State College. The median stayed exactly the same. Someone using the original mean to compare cities would put Athens ahead of both markets, even though the middle Athens sale cost less than the middle sale in either one. For a buyer looking for a typical purchase price, I would start with the median and use the two rankings to check sensitivity to expensive properties.</p></article><table><caption>Athens, GA</caption><tr><th>Scope</th><th>Sales</th><th>Mean</th><th>Median</th><th>Rank</th></tr>" +
      [raw, scoped]
        .map((g, j) => {
          let x = g.find((z) => z.name === w.name);
          return (
            "<tr><td>" +
            (j ? "In scope" : "All") +
            "</td><td>" +
            num(x.n) +
            "</td><td>" +
            usd(x.v) +
            "</td><td>" +
            usd(j ? a.find((z) => z.name === w.name).v : w.mid) +
            "</td><td>" +
            (g.indexOf(x) + 1) +
            "</td></tr>"
          );
        })
        .join("") +
      "</table>",
  );
  const any = (id, label, items) =>
    control(id, label, [
      ["", id === "beds" ? "Any beds" : "All " + label.toLowerCase()],
      ...items,
    ]);
  const limit = Math.max(...data.map((r) => r.l));
  put(
    "filters",
    '<div class="controls">' +
      any("area", "Campus areas", unis) +
      any("year", "Years", years) +
      any("beds", "Bedrooms", beds) +
      field("min", "Min price ($)", 10000) +
      field("max", "Max price ($)", 5000000) +
      '<button id="more" aria-expanded="false">More filters</button><button id="reset">Reset</button></div><div id="advanced" hidden><div class="controls">' +
      control("feature", "Basement", [
        ["", "Any"],
        ["1", "Yes"],
        ["0", "No"],
        ["unknown", "Unknown"],
      ]) +
      ["Minimum", "Maximum"]
        .map(
          (s, i) =>
            control(
              "dist" + i,
              s + " miles",
              null,
              i ? limit : 0,
              'max="' + limit + '" step="0.01"',
            ) +
            '<input type="range" aria-label="' +
            s +
            ' miles" id="slider' +
            i +
            '" min="0" max="' +
            limit +
            '" step="0.01">',
        )
        .join("") +
      "</div></div>",
  );
  $("more").onclick = () => {
    $("advanced").hidden = !$("advanced").hidden;
    $("more").setAttribute("aria-expanded", !$("advanced").hidden);
  };
  $("reset").onclick = () => {
    for (let e of $("filters").querySelectorAll("select,input[type=number]"))
      e.value =
        { min: 10000, max: 5000000, dist0: 0, dist1: limit }[e.id] ?? "";
    explore();
    save();
  };
  put(
    "map",
    '<svg viewBox="0 0 1000 612"><path d="' +
      geography.path +
      '"/></svg>' +
      geography.points
        .map(
          ([u, [x, y]]) =>
            '<button aria-label="' +
            u +
            '" data-u="' +
            u +
            '" style="left:' +
            x / 10 +
            "%;top:" +
            y / 6.12 +
            '%"></button>',
        )
        .join(""),
  );
  $("map").onclick = (e) => {
    let u = e.target.dataset.u;
    if (u) {
      $("area").value = val("area") === u ? "" : u;
      explore();
      save();
    }
  };
  put(
    "comparison",
    ["left", "right"]
      .map(
        (k, i) =>
          "<div>" +
          control(
            k,
            "Campus " + (i ? "B" : "A"),
            unis,
            i
              ? "University of Michigan"
              : "University of Illinois Urbana-Champaign",
          ) +
          '<p id="' +
          k +
          'Value"></p></div>',
      )
      .join(""),
  );
  let base = camp(data);
  function compare() {
    for (let k of ["left", "right"]) {
      let x = base.find((z) => z.name === val(k));
      put(
        k + "Value",
        "<strong>" + usd(x.v) + "</strong> median · " + num(x.n) + " sales",
      );
    }
  }
  $("comparison").oninput = compare;
  compare();
  let sort = 1,
    dir = -1,
    current,
    page = 0;
  function table() {
    let labels = ["City", "Price", "Beds", "Miles", "Year"];
    current.sort(
      (a, b) =>
        dir *
        (typeof a[sort] === "number"
          ? a[sort] - b[sort]
          : a[sort].localeCompare(b[sort])),
    );
    put(
      "results",
      "<table><thead><tr>" +
        labels
          .map(
            (s, j) =>
              '<th aria-sort="' +
              (sort === j ? (dir > 0 ? "ascending" : "descending") : "none") +
              '"><button data-j="' +
              j +
              '">' +
              s +
              '<svg width="12" height="16" viewBox="0 0 12 16" fill="currentColor">' +
              (j !== sort || dir === 1 ? '<path d="M1 7L6 2l5 5Z"/>' : "") +
              (j !== sort || dir === -1 ? '<path d="M1 9l5 5 5-5Z"/>' : "") +
              "</svg></button></th>",
          )
          .join("") +
        "</tr></thead><tbody>" +
        current
          .slice(page * 50, page * 50 + 50)
          .map(
            ([c, p, b, l, y]) =>
              "<tr><td>" +
              c +
              "</td><td>" +
              usd(p) +
              "</td><td>" +
              b +
              "</td><td>" +
              num(l) +
              "</td><td>" +
              (y || "—") +
              "</td></tr>",
          )
          .join("") +
        '</tbody></table><div class="pager"><button id="prev" ' +
        (!page ? "disabled" : "") +
        ">Previous</button><small>" +
        (current.length
          ? num(50 * page + 1) +
            "–" +
            num(Math.min(50 * (page + 1), current.length)) +
            " of " +
            num(current.length)
          : "No matching") +
        ' sales</small><button id="next" ' +
        (50 * (page + 1) >= current.length ? "disabled" : "") +
        ">Next</button></div>",
    );
  }
  $("results").onclick = (e) => {
    let el = e.target.closest("button");
    if (el) {
      if (el.id) {
        page += el.id === "next" ? 1 : -1;
        table();
        $("results").scrollTop = 0;
        $("results").scrollIntoView();
        return;
      }
      page = 0;
      let j = +el.dataset.j;
      dir = j === sort ? -dir : 1;
      sort = j;
      table();
      $("results").querySelectorAll("button")[j].focus();
    }
  };
  function explore() {
    for (let j of [0, 1])
      $("slider" + j).value = read("dist" + j, j ? limit : 0);
    const [u, y, b, h] = ["area", "year", "beds", "feature"].map(val),
      lo = read("min", 0),
      hi = read("max", Infinity),
      near = read("dist0", 0),
      far = read("dist1", limit);
    let g = data.filter(
      (r) =>
        (!u || r.u === u) &&
        (!y || y === r.y) &&
        (!b || r.b === +b) &&
        (!h || r.h === h) &&
        r.p >= lo &&
        r.p <= hi &&
        r.l >= near &&
        r.l <= far,
    );
    put(
      "stats",
      [
        ["Median sale price", usd(med(g))],
        ["Total sales", num(g.length)],
        ["Median days on market", num(med(g, "d"))],
        ["Median distance", g.length ? num(med(g, "l")) + " mi" : "—"],
      ]
        .map(
          ([s, n], i) =>
            "<section>" +
            icon(i) +
            "<small>" +
            s +
            "</small><strong>" +
            n +
            "</strong></section>",
        )
        .join(""),
    );
    document
      .querySelectorAll("#map button")
      .forEach((el) => el.setAttribute("aria-pressed", el.dataset.u === u));
    put("selected", u || "All campus areas");
    for (let marker of document.querySelectorAll("#map button")) {
      marker.onmouseenter = marker.onfocus = () =>
        put("selected", marker.dataset.u);
      marker.onmouseleave = marker.onblur = () =>
        put("selected", u || "All campus areas");
    }
    let list = city(g)
      .filter((x) => x.n)
      .sort(desc);
    put(
      "ranking",
      list.length
        ? bars(list, usd)
        : "No matching sales. Try resetting the filters.",
    );
    page = 0;
    current = g.map((r) => [r.c, r.p, r.b, r.l, r.y]);
    table();
  }
  $("filters").oninput = (e) => {
    if (e.target.id.startsWith("dist") && e.target.value !== "") {
      let v = +e.target.value;
      if (
        v < 0 ||
        v > limit ||
        Math.abs(v * 100 - Math.round(v * 100)) > 0.000001
      )
        e.target.value = Math.max(
          0,
          Math.min(limit, Math.round(v * 100) / 100),
        );
    }
    if (e.target.type === "range")
      $("dist" + e.target.id.at(-1)).value = e.target.value;
    explore();
  };
  if (val("feature") || +val("dist0") || +val("dist1") !== limit)
    $("more").click();
  document.addEventListener("input", save);
  explore();
  $("status").textContent =
    num(all.length) +
    " recorded sales across " +
    cities.length +
    " cities and " +
    unis.length +
    " campus areas";
  $("dashboard").hidden = false;
  const links = [...document.querySelectorAll(".links a")];
  function highlight() {
    const visible = links.filter(
      (a) => document.querySelector(a.hash).getBoundingClientRect().top < 150,
    );
    const current =
      window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2
        ? links.at(-1)
        : visible.at(-1) || links[0];
    links.forEach((a) => a.classList.toggle("active", a === current));
  }
  window.addEventListener("scroll", highlight, { passive: true });
  if (location.hash)
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
fetch("data/college_town_home_sales.csv")
  .then((r) => {
    if (!r.ok) throw Error(r.status);
    return r.text();
  })
  .then((s) => start(parseCSV(s)))
  .catch((e) => {
    console.error(e);
    $("status").textContent =
      "We couldn’t load the sales. Refresh to try again.";
  });
