import assert from "node:assert/strict";
import { test } from "node:test";
import "../src/units.js";

const { find, inchFraction, parseNumber } = globalThis.WorkshopUnits;
const pairs = (text, options) => find(text, options).map(({ source, result }) => `${source} = ${result}`);
const same = (text, expected, options) => assert.deepEqual(pairs(text, options), expected);

test("inches in every spelling", () => {
  same('3/4" board', ['3/4" = 19.05 mm']);
  same("1 1/2 in wide", ["1 1/2 in = 38.1 mm"]);
  same("1-1/2 inch pipe", ["1-1/2 inch = 38.1 mm"]);
  same("2½ inches deep", ["2½ inches = 63.5 mm"]);
  same("a 7/16-inch socket", ["7/16-inch = 11.11 mm"]);
  same("1/2 colio vamzdis", ["1/2 colio = 12,7 mm"], { comma: true });
});

test("feet, with and without inches", () => {
  same("6 ft long", ["6 ft = 1.83 m"]);
  same("5' 3\" tall", ["5' 3\" = 1.6 m"]);
  same("8 ft 4 1/2 in", ["8 ft 4 1/2 in = 2.55 m"]);
});

test("millimetres become a tape measure fraction", () => {
  assert.equal(inchFraction(0.75), "3/4");
  assert.equal(inchFraction(2), "2");
  assert.equal(inchFraction(15.748), "15 3/4");
  same("19 mm", ["19 mm = 3/4 in"]);
  same("0.1 mm", ["0.1 mm = 0.0039 in"]);
});

test("dimensions and ranges", () => {
  same("600 x 400 x 20 mm", ["600 x 400 x 20 mm = 23 5/8 × 15 3/4 × 25/32 in"]);
  same("48 x 24 in and flat", ["48 x 24 in = 1219.2 × 609.6 mm"]);
  same("5 to 10 kg", ["5 to 10 kg = 11–22 lb"]);
  same("20–25 °C", ["20–25 °C = 68–77 °F"]);
  same('2" x 4"', ['2" = 50.8 mm', '4" = 101.6 mm']);
});

test("torque, pressure, power, area, volume, weight, temperature", () => {
  same("80 ft-lbs", ["80 ft-lbs = 108 N·m"]);
  same("110 Nm", ["110 Nm = 81.1 ft-lb"]);
  same("35 psi", ["35 psi = 2.41 bar"]);
  same("2.5 bar", ["2.5 bar = 36.3 psi"]);
  same("2 hp", ["2 hp = 1.49 kW"]);
  same("100 sq ft", ["100 sq ft = 9.29 m²"]);
  same("5 l", ["5 l = 1.32 gal"]);
  same("12 fl oz", ["12 fl oz = 355 ml"]);
  same("8 oz", ["8 oz = 227 g"]);
  same("-40 °C", ["-40 °C = -40 °F"]);
});

test("decimal and thousands marks", () => {
  assert.equal(parseNumber("1,500"), 1500);
  assert.equal(parseNumber("1 500"), 1500);
  assert.equal(parseNumber("0,125"), 0.125);
  assert.equal(parseNumber("2,5"), 2.5);
  same("2,5 m", ["2,5 m = 8,2 ft"]);
  same("2.5 m", ["2.5 m = 8.2 ft"], { comma: true });
});

test("things that are not measurements", () => {
  for (const text of ["Meet at 3 in the morning", "12 in 2026", "10 m/s", "80 g/m2", "3 m³", "M8x20", "$5 in cash",
    "version 1.2.3 m", "1/0 in", "3 in and out", "3 in a row", "0 mm", "a 2x4", "5 minutes", "7 grapes", "A4"]) {
    same(text, []);
  }
});

test("positions point at the measurement", () => {
  const text = "Cut it to 40 mm, please.";
  const [item] = find(text);
  assert.equal(text.slice(item.index, item.end), "40 mm");
});

test("a long text without measurements is quick", () => {
  const started = performance.now();
  find("1 2 3 4 5 6 7 8 9 - x 10 11 word ".repeat(6000));
  assert.ok(performance.now() - started < 1500);
});
