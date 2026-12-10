# highlightjs-j &middot; [![GitHub license](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/exercism/highlightjs-j/blob/main/LICENSE) [![npm version](https://img.shields.io/npm/v/@exercism/highlightjs-j.svg?style=flat)](https://www.npmjs.com/package/@exercism/highlightjs-j)

This repository contains a highlight.js plugin for [J](https://www.jsoftware.com/).
It registers the language as `j`, with the alias `ijs`.

The grammar highlights:

- comments (`NB.` and `Note` blocks), strings and numbers (including `_`, `__`, `_.`, `1e_3`, `1j2`, `1r3` and `16bff`)
- primitive verbs (`built_in`), primitive adverbs and conjunctions (`operator`), and the copulas `=.` and `=:`
- the nouns `a.` and `a:`, and constant verbs such as `0:` and `_:`
- control words such as `if.`, `for_name.` and `goto_name.`
- explicit definitions (`3 : 0`, `monad define` and others) and direct definitions (`{{ ... }}`), with `x`, `y`, `u`, `v`, `m` and `n` inside them
- whatever opens a definition (`3 : 0`, `monad define`, `verb def`, `{{`, `0 : 0` and others) and the `)` or `}}` that closes it, as one `keyword`
- the names in a multiple assignment, such as `'a b'=: 1 2`
- the name in `name=: {{ ... }}`, `name=: 3 : 0` and `name=: monad define`
- noun definitions (`0 : 0`, `noun define` and `{{)n ... }}`) as text
- common names from the standard library, such as `echo`, `each`, `require` and `LF`

The list of primitives comes from [NuVoc](https://code.jsoftware.com/wiki/NuVoc).
The grammar works in every browser supported by highlight.js, because it avoids regex lookbehind.

## Known limits

- J's syntax doesn't show whether a name holds a noun, a verb, an adverb or a conjunction.
  The grammar marks a name as a function's name if an explicit or direct definition is assigned to it.
  Other names, such as a tacit verb in `mean=: +/ % #`, stay plain.
- An explicit definition such as `3 : 0` inside a direct definition is highlighted as ordinary code, and its closing `)` as a parenthesis.
- Names from the standard library keep their colour if a program defines its own name with the same spelling.

## Installation

To install the package, run:

```shell
npm install @exercism/highlightjs-j
```

Then register the language:

```javascript
import hljs from "highlight.js";
import hljsDefineJ from "@exercism/highlightjs-j";

hljs.registerLanguage("j", hljsDefineJ);
```

## Tests

To run the tests, run:

```shell
bun test
```

The tests in `test/markup/` compare the HTML for each `.txt` file with its `.expected` file.
The files that start with `example-` come from the [J track](https://github.com/exercism/j).

To render every J file in a checkout of the J track, run:

```shell
bin/render-examples ../j
```

It prints each token as `«scope|text»`, so mis-highlighting is easy to spot.

## Publishing

To publish a new version, change the version in `package.json` in a PR, merge the PR, and then push a matching `v*` tag (for example `v1.0.1`).
The `Publish` workflow then tests the package and publishes it to npm.

## Local development

First, install the dependencies:

```shell
bun install
```

Then run:

```shell
bun dev
```

This will start a [Vite dev server](https://vite.dev/) that shows some highlighted J code.
After changing `src/j.ts`, run `bun run prepare` to rebuild `src/j.js`.
