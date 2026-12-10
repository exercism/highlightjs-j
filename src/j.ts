/*
Language: J
Description: J, an array programming language in which the primitives are spelled with ASCII characters
Category: scientific
Author: Exercism
Website: https://www.jsoftware.com/
*/

import { type HLJSApi, type Language, type Mode } from "highlight.js";

// Primitives taken from NuVoc (https://code.jsoftware.com/wiki/NuVoc)
const CONTROL_WORDS = [
  "assert.",
  "break.",
  "case.",
  "catch.",
  "catchd.",
  "catcht.",
  "continue.",
  "do.",
  "else.",
  "elseif.",
  "end.",
  "fcase.",
  "for.",
  "if.",
  "return.",
  "select.",
  "throw.",
  "try.",
  "while.",
  "whilst.",
];

const ALPHABETIC_VERBS = [
  "A.",
  "c.",
  "C.",
  "e.",
  "E.",
  "i.",
  "i:",
  "I.",
  "j.",
  "L.",
  "o.",
  "p.",
  "p..",
  "p:",
  "q:",
  "r.",
  "s:",
  "T.",
  "u.",
  "u:",
  "v.",
  "x:",
  "Z:",
];

const ALPHABETIC_MODIFIERS = [
  "b.",
  "d.", // in older versions of J
  "D.", // in older versions of J
  "D:", // in older versions of J
  "f.",
  "F.",
  "F..",
  "F.:",
  "F:",
  "F:.",
  "F::",
  "H.",
  "L:",
  "m.",
  "M.",
  "S:",
  "t.",
];

const ALPHABETIC_NOUNS = ["a.", "a:"];

// Names from the standard library are ordinary names that a program can
// reassign, so only a chosen few are here. The README explains each one, so
// keep its "Library names" section in step with these lists.
const LIBRARY_VERBS = [
  // Checking, output and loading scripts
  "assert",
  "echo",
  "load",
  "require",
  "smoutput",
  // Locales
  "coclass",
  "cocreate",
  "cocurrent",
  "codestroy",
  "coerase",
  "cofullname",
  "coinsert",
  "coname",
  "conew",
  "conl",
  "copath",
  "coreset",
  // Files
  "fgets",
  "fputs",
  "fread",
  "freads",
  "fwrite",
  "fwrites",
];

const LIBRARY_ADVERBS = ["each", "every"];

// Graphic adverbs and conjunctions, such as / in +/ and @: in f@:g
const MODIFIERS = [
  "$::", // added in J 9.8
  "&.:",
  "/..",
  "&.",
  "&:",
  "/.",
  "\\.",
  "]:",
  "^:",
  "..", // in older versions of J
  ".:", // in older versions of J
  ":.",
  "::",
  ";.",
  "!.",
  "!:",
  "[.",
  "].",
  "`:",
  "@.",
  "@:",
  "~",
  "/",
  "\\",
  "}",
  ".",
  ":",
  '"',
  "`",
  "@",
  "&",
];

// Graphic verbs, such as + and {::
const GRAPHIC_VERBS = [
  "{::",
  "<.",
  "<:",
  ">.",
  ">:",
  "+.",
  "+:",
  "*.",
  "*:",
  "-.",
  "-:",
  "%.",
  "%:",
  "^.",
  "$.",
  "$:",
  "~.",
  "~:",
  "|.",
  "|:",
  ",.",
  ",:",
  ";:",
  "#.",
  "#:",
  "/:",
  "\\:",
  "[:",
  "{.",
  "{:",
  "}.",
  "}:",
  '".',
  '":',
  "?.",
  "=",
  "<",
  ">",
  "+",
  "*",
  "-",
  "%",
  "^",
  "$",
  "|",
  ",",
  ";",
  "#",
  "!",
  "[",
  "]",
  "{",
  "?",
];

const NAME = "[A-Za-z][A-Za-z0-9_]*";

// A name can end with the locale it is in: `f_loc_` is f in the locale loc,
// `f__` is f in the locale base, and `f__obj` is f in the locale that the
// variable obj holds. Only the last part of `a_b_loc_` is a locale.
const SIMPLE_NAME = "[A-Za-z][A-Za-z0-9]*(?:_[A-Za-z0-9]+)*";
const DIRECT_LOCALE = "_(?:[A-Za-z0-9]+)?_";
const INDIRECT_LOCALE = `(?:__${SIMPLE_NAME})+`;
const GRAPHIC = "[=<>+*\\-%^$~|,;#!/\\\\\\[\\]{}\"`@&?.:]";

// `3 : 0`, `monad define` and `verb def 0` open a definition that runs to a
// line holding only ). `3 : '- y'` and `verb def '- y'` hold it in a string.
const CODE_KIND = /(?:13|[1-4]|monad|dyad|verb|adverb|conjunction)/;
const NOUN_KIND = /(?:0|noun)/;
const BLOCK_OPENER =
  /[ \t]+(?:define\b|:[ \t]*0(?![\w.:])|def[ \t]+0(?![\w.:]))/;
const STRING_OPENER = /[ \t]+(?::|def)(?=[ \t]*\(?[ \t]*')/;

const CLOSING_LINE = /^[ \t]*\)[ \t]*$/;

function escape(text: string): string {
  return text.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&");
}

export default function (hljs: HLJSApi): Language {
  const regex = hljs.regex;

  // Other languages use these names too, so they don't count in detection
  const library = (names: string[]) => names.map((name) => `${name}|0`);

  const keywords = (extra: Record<string, string[]> = {}) => ({
    $pattern: /[A-Za-z][A-Za-z0-9_]*[.:]*/,
    keyword: CONTROL_WORDS,
    built_in: [...ALPHABETIC_VERBS, ...library(LIBRARY_VERBS)],
    operator: [...ALPHABETIC_MODIFIERS, ...library(LIBRARY_ADVERBS)],
    literal: ALPHABETIC_NOUNS,
    ...extra,
  });

  const COMMENT: Mode = hljs.COMMENT(/NB\.(?![.:])/, /$/, { relevance: 10 });

  // `Note 'title'` starts a block of text that runs to a line holding only )
  const NOTE: Mode = hljs.COMMENT(/^[ \t]*Note\b(?![ \t]*=[.:])/, CLOSING_LINE, {
    relevance: 2,
  });

  const SHEBANG: Mode = hljs.SHEBANG();

  const STRING: Mode = {
    scope: "string",
    begin: /'/,
    end: /'|$/,
    contains: [{ match: /''/ }],
    relevance: 0,
  };

  // `'a b'=: 1 2` assigns to each name in the string. With a leading `, it
  // assigns the verbs in a gerund.
  const MULTIPLE_ASSIGNMENT: Mode = {
    begin:
      /'(?=`?[ \t]*[A-Za-z]\w*(?:[ \t]+[A-Za-z]\w*)*[ \t]*'[ \t]*=[.:](?![.:]))/,
    beginScope: "punctuation",
    end: /'/,
    endScope: "punctuation",
    contains: [
      { scope: "operator", match: /`/ },
      { scope: "variable", match: /[A-Za-z]\w*/ },
    ],
    relevance: 2,
  };

  // `{{)n` ends at the first }} on its own line. Without one, it runs to a line
  // that starts with }}.
  const NOUN_DIRECT_DEFINITION: Mode = {
    scope: "string",
    beginScope: "keyword",
    endScope: "keyword",
    variants: [
      { begin: /\{\{\)n(?=.*\}\})/, end: /\}\}/ },
      { begin: /\{\{\)n/, end: /^\}\}/ },
    ],
    relevance: 2,
  };

  // `_` is infinity, `__` minus infinity and `_.` indeterminate. A number
  // word runs on through letters, so 16bff, 1e3, 1j2, 1r3, 2p1 and 1x2 are
  // all one number.
  const NUMBER: Mode = {
    scope: "number",
    match: /_?\d[\w.]*|__?(?![\w.:])|_\.(?![.:])/,
    relevance: 0,
  };

  // 0: to 9:, _1: to _9:, _: and __: are verbs that always give that number
  const CONSTANT_VERB: Mode = {
    scope: "built_in",
    match: /(?:_?\d|__?):(?![.:])/,
    relevance: 0,
  };

  const LABEL: Mode = {
    scope: "keyword",
    match: /(?:for|goto|label)_[A-Za-z0-9_]*\.(?![.:])/,
  };

  const identifier = (extra?: Record<string, string[]>): Mode => ({
    match: /[A-Za-z][A-Za-z0-9_]*[.:]*/,
    keywords: keywords(extra),
    relevance: 0,
  });

  const IDENTIFIER = identifier();

  // x and y are an explicit definition's arguments, and u, v, m and n are
  // an adverb's or conjunction's operands
  const EXPLICIT_IDENTIFIER = identifier({
    "variable.language": ["x", "y", "u", "v", "m", "n"],
  });

  const COPULA: Mode = {
    scope: "operator",
    match: /=[.:](?![.:])/,
    relevance: 5,
  };

  const MODIFIER: Mode = {
    scope: "operator",
    match: new RegExp(`(?:${MODIFIERS.map(escape).join("|")})(?![.:])`),
    relevance: 0,
  };

  const VERB: Mode = {
    scope: "built_in",
    match: new RegExp(`(?:${GRAPHIC_VERBS.map(escape).join("|")})(?![.:])`),
    relevance: 0,
  };

  // J has no such primitive, so it raises a spelling error. Match the whole
  // word, so that +:: doesn't become a +: and a stray colon.
  const INVALID_INFLECTION: Mode = {
    match: new RegExp(`${GRAPHIC}[.:]+`),
    relevance: 0,
  };

  const PARENTHESIS: Mode = {
    scope: "punctuation",
    match: /[()]/,
    relevance: 0,
  };

  const CODE_BLOCK_START = regex.either(
    regex.concat(CODE_KIND, BLOCK_OPENER),
    /define\b(?![ \t]*=[.:])/
  );

  // The opener of a definition held in a string, which stays a string
  const STRING_DEFINITION_START: Mode = {
    scope: "keyword",
    match: regex.concat(regex.either(CODE_KIND, NOUN_KIND), STRING_OPENER),
    relevance: 2,
  };

  // `name=: {{ ... }}` and `name=: 3 : 0` define a verb, adverb or
  // conjunction. `name=: +/ % #` could be any of them, so its name stays plain.
  const DEFINITION: Mode = {
    match: [
      new RegExp(`${SIMPLE_NAME}?`),
      new RegExp(`(?:${DIRECT_LOCALE})?`),
      new RegExp(`(?:${INDIRECT_LOCALE})?`),
      /[ \t]*/,
      regex.concat(
        /=[.:]/,
        regex.lookahead(
          regex.concat(
            /[ \t]*/,
            regex.either(
              /\{\{(?!\)n)(?![.:])/,
              CODE_BLOCK_START,
              regex.concat(CODE_KIND, STRING_OPENER)
            )
          )
        )
      ),
    ],
    scope: {
      1: "title.function",
      2: "symbol",
      3: "variable",
      5: "operator",
    },
  };

  const NAME_IN_LOCALE: Mode = {
    variants: [
      {
        match: [
          new RegExp(SIMPLE_NAME),
          new RegExp(`${DIRECT_LOCALE}(?![\\w.:])`),
        ],
        scope: { 2: "symbol" },
      },
      {
        match: [
          new RegExp(SIMPLE_NAME),
          new RegExp(`${INDIRECT_LOCALE}(?![\\w.:])`),
        ],
        scope: { 2: "variable" },
      },
    ],
    relevance: 0,
  };

  // A name being assigned is the program's own, even if the standard library
  // has one with the same spelling. Arguments and operands keep their colour.
  const ASSIGNED_NAME: Mode = {
    match: regex.concat(
      /(?![xyuvmn][ \t]*=)/,
      new RegExp(NAME),
      /(?=[ \t]*=[.:](?![.:]))/
    ),
    relevance: 0,
  };

  const CODE: Mode[] = [
    COMMENT,
    MULTIPLE_ASSIGNMENT,
    STRING,
    NOUN_DIRECT_DEFINITION,
    DEFINITION,
    NAME_IN_LOCALE,
    ASSIGNED_NAME,
    STRING_DEFINITION_START,
    LABEL,
    CONSTANT_VERB,
    NUMBER,
    COPULA,
    MODIFIER,
    VERB,
    INVALID_INFLECTION,
    PARENTHESIS,
  ];

  // }} ends the definition from a child, because the } amend adverb would
  // otherwise match first
  const DIRECT_DEFINITION: Mode = {
    begin: /\{\{(?!\)n)(?:\)[acdmv*])?(?![.:])/,
    beginScope: "keyword",
    end: /(?!)/,
    contains: [
      { scope: "keyword", match: /\}\}(?![.:])/, endsParent: true },
      "self",
      ...CODE,
      EXPLICIT_IDENTIFIER,
    ],
    relevance: 2,
  };

  // A child that ends its parent on a line holding only ), because a ) at the
  // start of a line would otherwise be read as a parenthesis
  const CLOSE: Mode = {
    scope: "keyword",
    match: CLOSING_LINE,
    endsParent: true,
  };

  // The lines between the opener and the closing ) are code
  const EXPLICIT_DEFINITION: Mode = {
    begin: CODE_BLOCK_START,
    beginScope: "keyword",
    end: /(?!)/,
    contains: [
      CLOSE,
      { scope: "keyword", match: CODE_BLOCK_START },
      DIRECT_DEFINITION,
      ...CODE,
      EXPLICIT_IDENTIFIER,
    ],
    relevance: 2,
  };

  // The lines between the opener and the closing ) are text
  const NOUN_DEFINITION: Mode = {
    begin: regex.concat(NOUN_KIND, BLOCK_OPENER),
    beginScope: "keyword",
    end: /(?!)/,
    contains: [
      CLOSE,
      COMMENT,
      {
        scope: "string",
        begin: /\n/,
        end: regex.lookahead(CLOSING_LINE),
      },
    ],
    relevance: 2,
  };

  return {
    name: "J",
    aliases: ["ijs"],
    contains: [
      SHEBANG,
      NOTE,
      NOUN_DEFINITION,
      EXPLICIT_DEFINITION,
      DIRECT_DEFINITION,
      ...CODE,
      IDENTIFIER,
    ],
  };
}
