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
  "u:",
  "x:",
  "Z:",
];

const ALPHABETIC_MODIFIERS = [
  "b.",
  "d.",
  "D.",
  "D:",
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

// Common names from the standard library, which every J session loads
const STANDARD_LIBRARY = [
  "ARGV",
  "CR",
  "CRLF",
  "EAV",
  "EMPTY",
  "JVERSION",
  "LF",
  "TAB",
  "assert",
  "boxopen",
  "boxxopen",
  "coclass",
  "cocreate",
  "cocurrent",
  "codestroy",
  "coerase",
  "coinsert",
  "conew",
  "cutLF",
  "cutopen",
  "datatype",
  "deb",
  "dlb",
  "dltb",
  "dtb",
  "each",
  "echo",
  "every",
  "exit",
  "fappend",
  "fexist",
  "fread",
  "freads",
  "fwrite",
  "joinstring",
  "leaf",
  "load",
  "loadd",
  "nameclass",
  "namelist",
  "nl",
  "quote",
  "require",
  "rplc",
  "rxall",
  "rxeq",
  "rxfirst",
  "rxmatch",
  "rxmatches",
  "rxrplc",
  "smoutput",
  "splitstring",
  "stringreplace",
  "tolower",
  "toupper",
];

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
  "..",
  ".:",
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

const NAME = "[A-Za-z][A-Za-z0-9_]*";
const GRAPHIC = "[=<>+*\\-%^$~|,;#!/\\\\\\[\\]{}\"`@&?.:]";

const CLOSING_LINE = /^[ \t]*\)[ \t]*$/;

function escape(text: string): string {
  return text.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&");
}

export default function (hljs: HLJSApi): Language {
  const regex = hljs.regex;

  const keywords = (extra: Record<string, string[]> = {}) => ({
    $pattern: /[A-Za-z][A-Za-z0-9_]*[.:]*/,
    keyword: CONTROL_WORDS,
    built_in: [...ALPHABETIC_VERBS, ...STANDARD_LIBRARY.map((n) => `${n}|0`)],
    operator: ALPHABETIC_MODIFIERS,
    literal: ALPHABETIC_NOUNS,
    ...extra,
  });

  const COMMENT: Mode = hljs.COMMENT(/NB\.(?![.:])/, /$/, { relevance: 10 });

  // `Note 'title'` starts a block of text that runs to a line holding only )
  const NOTE: Mode = hljs.COMMENT(/^Note\b(?![ \t]*=[.:])/, CLOSING_LINE, {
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

  const NOUN_DIRECT_DEFINITION: Mode = {
    scope: "string",
    begin: /\{\{\)n/,
    end: /\}\}/,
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
    match: new RegExp(`${GRAPHIC}[.:]*`),
    relevance: 0,
  };

  const PARENTHESIS: Mode = {
    scope: "punctuation",
    match: /[()]/,
    relevance: 0,
  };

  const EXPLICIT_START = regex.either(
    /[1-9]\d*[ \t]+:[ \t]*(?:0(?![\w.:])|')/,
    /(?:monad|dyad|verb|adverb|conjunction)[ \t]+define\b/,
    /define\b/
  );

  // `name=: {{ ... }}` and `name=: 3 : 0` define a verb, adverb or
  // conjunction. `name=: +/ % #` could be any of them, so its name stays plain.
  const DEFINITION: Mode = {
    match: [
      new RegExp(NAME),
      /[ \t]*/,
      regex.concat(
        /=[.:]/,
        regex.lookahead(
          regex.concat(
            /[ \t]*/,
            regex.either(/\{\{(?!\)n)(?![.:])/, EXPLICIT_START)
          )
        )
      ),
    ],
    scope: { 1: "title.function", 3: "operator" },
  };

  const CODE: Mode[] = [
    COMMENT,
    MULTIPLE_ASSIGNMENT,
    STRING,
    NOUN_DIRECT_DEFINITION,
    DEFINITION,
    LABEL,
    CONSTANT_VERB,
    NUMBER,
    COPULA,
    MODIFIER,
    VERB,
    PARENTHESIS,
  ];

  // }} ends the definition from a child, because the } amend adverb would
  // otherwise match first
  const DIRECT_DEFINITION: Mode = {
    begin: /\{\{(?!\)n)(?:\)[acdmv*])?(?![.:])/,
    beginScope: "punctuation",
    end: /(?!)/,
    contains: [
      { scope: "punctuation", match: /\}\}(?![.:])/, endsParent: true },
      "self",
      ...CODE,
      EXPLICIT_IDENTIFIER,
    ],
    relevance: 2,
  };

  // A child that ends its parent on a line holding only ), because a ) at the
  // start of a line would otherwise be read as a parenthesis
  const CLOSE: Mode = {
    scope: "punctuation",
    match: CLOSING_LINE,
    endsParent: true,
  };

  const EXPLICIT_DEFINITION_START: Mode[] = [
    {
      match: [/(?:monad|dyad|verb|adverb|conjunction)/, /[ \t]+/, /define\b/],
      scope: { 1: "keyword", 3: "keyword" },
    },
    { scope: "keyword", match: /define\b/ },
    {
      match: [/[1-9]\d*/, /[ \t]+/, /:/, /[ \t]*/, /0/],
      scope: { 1: "number", 3: "operator", 5: "number" },
    },
  ];

  // `3 : 0` and `monad define` start a definition that runs to a line holding
  // only ). The lines in between are code.
  const EXPLICIT_DEFINITION: Mode = {
    begin: regex.lookahead(
      regex.either(
        /[1-9]\d*[ \t]+:[ \t]*0(?![\w.:])/,
        /(?:monad|dyad|verb|adverb|conjunction)[ \t]+define\b/,
        /define\b/
      )
    ),
    end: /(?!)/,
    contains: [
      CLOSE,
      ...EXPLICIT_DEFINITION_START,
      DIRECT_DEFINITION,
      ...CODE,
      EXPLICIT_IDENTIFIER,
    ],
    relevance: 2,
  };

  // `0 : 0` and `noun define` start a noun that runs to a line holding only ).
  // The lines in between are text.
  const NOUN_DEFINITION: Mode = {
    begin: regex.lookahead(
      regex.either(/0[ \t]+:[ \t]*0(?![\w.:])/, /noun[ \t]+define\b/)
    ),
    end: /(?!)/,
    contains: [
      CLOSE,
      {
        match: [/noun/, /[ \t]+/, /define\b/],
        scope: { 1: "keyword", 3: "keyword" },
      },
      {
        match: [/0/, /[ \t]+/, /:/, /[ \t]*/, /0/],
        scope: { 1: "number", 3: "operator", 5: "number" },
      },
      COMMENT,
      {
        scope: "string",
        begin: /\n/,
        end: regex.lookahead(/^[ \t]*\)[ \t]*$/),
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
