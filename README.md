# Workshop Units for Thunderbird

A small Thunderbird add-on that converts the measurements in your e-mails between inches, pounds, psi, ft-lb and metric units.

![The panel of the add-on](docs/screenshot-en.png)

- while you write, the panel lists the measurements in your text: `3/4"` becomes 19.05 mm, `600 x 400 mm` becomes 23 5/8 × 15 3/4 in, `18 ft-lb` becomes 24.4 N·m
- add one conversion, or all of them, in brackets after the original; Ctrl+Z takes them back
- quoted text and your signature are left alone
- in a message you read, the panel shows the same list
- a field for a quick conversion, with the answer inserted at the cursor
- lengths, areas, volumes, weights, torque, pressure, power and temperature
- English and Lithuanian

It works offline. The add-on makes no network requests and collects nothing. It looks at a message only when you open its panel, and never sends anything.

Made by [dirbtuvems.lt](https://dirbtuvems.lt/), a Lithuanian workshop equipment and tool shop.

## Development

There is no build step, `src/` is the add-on. In Thunderbird open *Add-ons Manager → Debug Add-ons → Load Temporary Add-on* and pick `src/manifest.json`.

```
npm test                     # unit conversion, Node.js 22 or newer
python tools/pack.py         # dist/workshop-units-<version>.xpi
```

Tested with Thunderbird 153 ESR.

## License

[MIT](LICENSE)
