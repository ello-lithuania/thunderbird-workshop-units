// Finds measurements in a piece of text and converts them between inch-pound
// and metric units. A classic script, because it is used in three places: the
// popup, the message being written and the tests.
globalThis.WorkshopUnits = (() => {
  const FRACTIONS = {
    "½": 1 / 2, "¼": 1 / 4, "¾": 3 / 4,
    "⅛": 1 / 8, "⅜": 3 / 8, "⅝": 5 / 8, "⅞": 7 / 8,
  };
  const SPACE = "[ \\u00a0\\u202f]";
  const GLYPH = `[${Object.keys(FRACTIONS).join("")}]`;
  // 1-1/2, 1 1/2, 1½, 3/4, ¾, 1,500.5, 1 500, 2,5, .5
  const NUMBER =
    `(?:\\d+(?:${SPACE}|-)\\d{1,2}/\\d{1,2}(?!\\d)` +
    `|\\d{1,2}/\\d{1,2}(?![\\d/])` +
    `|\\d+${SPACE}?${GLYPH}|${GLYPH}` +
    `|\\d{1,3}(?:,\\d{3})+(?:\\.\\d+)?(?!\\d)` +
    `|\\d{1,3}(?:${SPACE}\\d{3})+(?:[.,]\\d+)?(?!\\d)` +
    `|\\d+(?:[.,]\\d+)?|\\.\\d+)`;
  const JOIN = `${SPACE}*(?:[x×*–—]|-(?!\\d{1,2}/\\d)|to|by|iki)${SPACE}*`;

  // What may not follow the bare word "in": "3 in the morning", "12 in 2026".
  const NOT_INCH =
    "(?!\\s+(?:(?:and out|the|a|an|my|our|your|his|her|its|their|this|that|these|those|each|every|all|any|" +
    "one|two|three|stock|total|case|order|front|january|february|march|april|may|june|july|" +
    "august|september|october|november|december)\\b|\\d))";

  // [pattern, kind, factor to the base unit, offset]. Base units: mm, g, l, N·m, kPa, W, m², °C.
  const UNITS = [
    ["ft[-·.⋅ ]?lbf?s?|lbf?[-·.⋅ ]?ft|foot[- ]pounds?", "torque", 1.3558179483, "us"],
    ["in[-·.⋅ ]?lbf?s?|lbf?[-·.⋅ ]?in|inch[- ]pounds?", "torque", 0.1129848290, "us"],
    ["N[·.⋅•* ]?m|newton[- ]met(?:er|re)s?", "torque", 1, "si"],
    ["sq\\.?[ -]?(?:ft|feet)|ft(?:²|\\^?2)|square f(?:ee|oo)t", "area", 0.09290304, "us"],
    ["m(?:²|\\^?2)|sq\\.?[ -]?m|kv\\.? ?m|square met(?:er|re)s?", "area", 1, "si"],
    ["psi", "pressure", 6.894757293, "us"],
    ["kPa", "pressure", 1, "kpa"],
    ["bars?|bar[aų]s?|barai", "pressure", 100, "si"],
    ["hp|HP|horsepower", "power", 745.69987, "us"],
    ["AG|PS", "power", 735.49875, "us"],
    ["kW", "power", 1000, "si"],
    ["fl\\.?[ -]?oz\\.?|fluid ounces?", "volume", 0.0295735296, "floz"],
    ["gal\\.?|gallons?", "volume", 3.785411784, "us"],
    ["qts?\\.?|quarts?", "volume", 0.946352946, "us"],
    ["ml|mL|mililitr\\w*|millilit(?:er|re)s?", "volume", 0.001, "ml"],
    ["l|L|litr\\w*|lit(?:er|re)s?", "volume", 1, "si"],
    ["lbs?\\.?|pounds?", "weight", 453.59237, "us"],
    ["oz\\.?|ounces?", "weight", 28.349523125, "oz"],
    ["kg|kilogram\\w*", "weight", 1000, "si"],
    ["g|gram\\w*", "weight", 1, "g"],
    ["°[ ]?F|deg(?:rees)?[ ]F(?:ahrenheit)?", "temperature", 5 / 9, "us", 32],
    ["°[ ]?C|deg(?:rees)?[ ]C(?:elsius)?", "temperature", 1, "si", 0],
    ["\"|”|″|''|in\\.|inch(?:es)?|coli\\w+|in" + NOT_INCH, "length", 25.4, "in"],
    ["'|’|′|ft\\.?|feet|foot|pėd\\w+", "length", 304.8, "ft"],
    ["yds?\\.?|yards?", "length", 914.4, "yd"],
    ["mm|milimetr\\w*|millimet(?:er|re)s?", "length", 1, "mm"],
    ["cm|centimetr\\w*|centimet(?:er|re)s?", "length", 10, "cm"],
    ["m|metr\\w+|met(?:er|re)s?", "length", 1000, "m"],
  ].map(([pattern, kind, factor, name, offset]) => ({ pattern, kind, factor, name, offset }));

  // A letter, a digit or another unit sign right after the unit means that it is something else.
  const END = "(?![\\p{L}\\d²³^/])";
  const MEASURE = new RegExp(
    `(?<![\\p{L}\\d.,/$€£#])(?:(${NUMBER})${JOIN})?(?:(${NUMBER})${JOIN})?` +
      `([-−+]?)(${NUMBER})(?:${SPACE}|-)?(?:` +
      UNITS.map((unit) => `(${unit.pattern})`).join("|") +
      `)${END}`,
    "gu",
  );
  // The inches of 5' 3" or 5 ft 3 1/2 in.
  const MORE_INCHES = new RegExp(
    `^${SPACE}*(${NUMBER})${SPACE}?(?:"|”|″|''|in\\.?|inch(?:es)?)${END}`, "u");

  function parseNumber(text) {
    const clean = text.replace(/[\u00a0\u202f]/g, " ").trim();
    let match = clean.match(/^(?:(\d+)[ -])?(\d+)\/(\d+)$/);
    if (match) return +match[3] ? +(match[1] || 0) + match[2] / match[3] : NaN;
    match = clean.match(/^(\d*) ?([½¼¾⅛⅜⅝⅞])$/);
    if (match) return +(match[1] || 0) + FRACTIONS[match[2]];
    if (/^[1-9]\d{0,2}(?:,\d{3})+(?:\.\d+)?$/.test(clean)) return +clean.replace(/,/g, "");
    return +clean.replace(/ /g, "").replace(",", ".");
  }

  function formatNumber(value, digits, comma) {
    const text = String(+value.toFixed(digits));
    return comma ? text.replace(".", ",") : text;
  }

  // Three or four significant digits, which is what a tape measure or a gauge can show.
  const digitsFor = (value) => {
    const size = Math.abs(value);
    return size >= 100 ? 0 : size >= 10 ? 1 : 2;
  };
  const plain = (value, comma) => formatNumber(value, digitsFor(value), comma);

  /** 19 mm → 3/4: the closest 1/32 of an inch, as on a tape measure. */
  function inchFraction(inches) {
    let parts = Math.round(inches * 32);
    let base = 32;
    while (parts && parts % 2 === 0 && base > 1) { parts /= 2; base /= 2; }
    const whole = Math.floor(parts / base);
    const rest = parts % base;
    return [whole || !rest ? String(whole) : "", rest ? `${rest}/${base}` : ""].filter(Boolean).join(" ");
  }

  // Each result: the numbers and the unit they are written in.
  const OUTPUT = {
    torque: { us: ["N·m", 1], si: ["ft-lb", 1.3558179483] },
    area: { us: ["m²", 1], si: ["sq ft", 0.09290304] },
    pressure: { us: ["bar", 100], si: ["psi", 6.894757293], kpa: ["psi", 6.894757293] },
    power: { us: ["kW", 1000], si: ["hp", 745.69987] },
    volume: { us: ["l", 1], floz: ["ml", 0.001], si: ["gal", 3.785411784], ml: ["fl oz", 0.0295735296] },
    weight: { us: ["kg", 1000], oz: ["g", 1], si: ["lb", 453.59237], g: ["oz", 28.349523125] },
    length: { in: ["mm", 1], ft: ["m", 1000], yd: ["m", 1000], m: ["ft", 304.8] },
  };

  function convert(values, unit, comma) {
    if (unit.kind === "temperature") {
      const toC = unit.name === "us";
      return values.map((value) =>
        formatNumber(toC ? (value - 32) / 1.8 : value * 1.8 + 32, 0, comma)).join(" × ") + (toC ? " °C" : " °F");
    }
    if (unit.name === "mm" || unit.name === "cm") {
      const inches = values.map((value) => (value * unit.factor) / 25.4);
      if (inches.some((value) => value < 1 / 64)) {
        return inches.map((value) => formatNumber(value, 4, comma)).join(" × ") + " in";
      }
      return inches.map(inchFraction).join(" × ") + " in";
    }
    const [name, factor] = OUTPUT[unit.kind][unit.name];
    return values.map((value) => {
      const result = (value * unit.factor) / factor;
      // 3/4 in is 19.05 mm: the hundredths matter in millimetres.
      if (name === "mm") return formatNumber(result, result < 100 ? 2 : 1, comma);
      return plain(result, comma);
    }).join(" × ") + ` ${name}`;
  }

  /**
   * Every measurement in the text: {index, end, source, result, kind}.
   * options.comma: write the results with a decimal comma. A decimal mark
   * that is used in the measurement itself wins.
   */
  function find(text, options = {}) {
    const found = [];
    for (const match of text.matchAll(MEASURE)) {
      const unit = UNITS[match.slice(5, 5 + UNITS.length).findIndex((part) => part !== undefined)];
      const [whole, first, second, sign, last] = match;
      let index = match.index;
      const numbers = [first, second, last].filter((part) => part !== undefined);
      const values = numbers.map(parseNumber);
      const negative = /[-−]/.test(sign);
      if (negative && unit.kind === "temperature") values[values.length - 1] *= -1;
      else if (sign) index += whole.indexOf(sign);
      if (values.some((value) => !Number.isFinite(value) || (value <= 0 && unit.kind !== "temperature"))) continue;

      let end = match.index + whole.length;
      if (unit.name === "ft" && numbers.length === 1) {
        const more = text.slice(end).match(MORE_INCHES);
        const inches = more ? parseNumber(more[1]) : NaN;
        if (inches >= 0 && inches < 12) {
          values[0] += inches / 12;
          end += more[0].length;
        }
      }
      if (found.length && index < found.at(-1).end) continue;

      const written = numbers.join(" ");
      const comma = /\d\.\d/.test(written) ? false : /\d,\d/.test(written) && !/^\d{1,3}(?:,\d{3})+$/.test(written)
        ? true : Boolean(options.comma);
      let result = convert(values, unit, comma);
      if (/–|—|-|to|iki/.test(whole.slice(first?.length ?? 0, whole.length - last.length)) && first && !second
          && new RegExp(`^${NUMBER}${SPACE}*(?:[–—-]|to|iki)`, "u").test(whole)) {
        result = result.replace(" × ", "–");
      }
      found.push({ index, end, source: text.slice(index, end).trim(), result, kind: unit.kind });
    }
    return found;
  }

  return { find, parseNumber, inchFraction };
})();
