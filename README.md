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
- the locale in a name: `_loc_` in `name_loc_` and the `__` of `name__` (`symbol`), and `__obj` in `name__obj`, where `obj` is a variable that holds a locale (`variable`)
- the name in `name=: {{ ... }}`, `name=: 3 : 0` and `name=: monad define`
- noun definitions (`0 : 0`, `noun define` and `{{)n ... }}`) as text
- some names from the standard library, such as `assert`, `each` and `echo` (see [Library names](#library-names))

The list of primitives comes from [NuVoc](https://code.jsoftware.com/wiki/NuVoc).
It includes a few that only older versions of J have, such as `D.`.
An inflection that J doesn't have, such as `+::`, stays plain.
The grammar works in every browser supported by highlight.js, because it avoids regex lookbehind.

## Library names

J has no reserved words apart from its primitives and control words.
Names such as `each` and `echo` are ordinary definitions that a program can reassign.
The grammar highlights the ones below because J programs use them like primitives, and each one has the same scope as the primitives of its kind.

| Names | Scope | Meaning |
| --- | --- | --- |
| `each`, `every` | `operator` | The adverbs `&.>` and `&>`, which apply a verb inside each box |
| `assert` | `built_in` | Signals an error if its argument contains a 0 |
| `echo`, `smoutput` | `built_in` | Print a value |
| `load`, `require` | `built_in` | Run a script; `require` skips one that is already loaded |
| `fread`, `fwrite` | `built_in` | Read and write a file as it is |
| `freads`, `fwrites` | `built_in` | Read and write a file as text, converting line endings |
| `fgets`, `fputs` | `built_in` | The line ending conversions that `freads` and `fwrites` use; they don't read or write files |
| `coclass`, `cocurrent` | `built_in` | Switch to a locale |
| `cocreate`, `conew` | `built_in` | Create a locale, or an object of a class |
| `codestroy`, `coerase`, `coreset` | `built_in` | Erase the current locale, the given locales, or all numbered locales |
| `coinsert`, `copath` | `built_in` | Add to a locale's search path, or read and set it |
| `coname`, `conl`, `cofullname` | `built_in` | Give the current locale's name, list locales, or add the current locale to a name |

The characters `CR`, `LF`, `CRLF`, `TAB`, `FF`, `DEL` and `EAV` are plain.
They are mostly joined to strings, as in `'text',LF`, where another colour is distracting.

A name is plain where a program assigns to it, as in `each=: 3`, unless the program defines it as a function.

Two other groups of library names are highlighted only where they affect how the next lines are read:

- `monad`, `dyad`, `verb`, `adverb`, `conjunction` and `noun` are highlighted with `define` or `def`, as part of a definition's opener.
  On their own they are plain.
- `Note` at the start of a line makes a comment, because it discards its text.
  `0 : 0` makes a string, because it returns its text.

## Known limits

- J's syntax doesn't show whether a name holds a noun, a verb, an adverb or a conjunction.
  The grammar marks a name as a function's name if an explicit or direct definition is assigned to it.
  Other names, such as a tacit verb in `mean=: +/ % #`, stay plain.
- An explicit definition such as `3 : 0` inside a direct definition is highlighted as ordinary code, and its closing `)` as a parenthesis.
- Names from the standard library aren't reserved. A name such as `each` is plain where a program assigns to it, but keeps its colour where the program uses it later.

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
