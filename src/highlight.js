// Tiny, dependency-free syntax highlighter. It is intentionally approximate —
// good enough to give the typing snippets a colored, code-editor feel without
// pulling in a full grammar library. Returns a flat array of
// { char, type } objects, one per character, so the typing layer can attach
// per-character correctness state on top of the syntax color.

const KEYWORDS = new Set([
  // shared across the languages we ship
  'export', 'function', 'const', 'let', 'var', 'if', 'else', 'return', 'new',
  'class', 'extends', 'import', 'from', 'for', 'while', 'switch', 'case',
  'break', 'continue', 'fn', 'mut', 'struct', 'impl', 'pub', 'use', 'static',
  'inline', 'void', 'int', 'func', 'type', 'interface', 'instanceof', 'as',
  'public', 'private', 'protected', 'async', 'await', 'true', 'false', 'null',
  'this', 'self', 'in', 'of',
])

const IDENT = /[A-Za-z_$][A-Za-z0-9_$]*/y
const WHITESPACE = /\s+/y
const NUMBER = /\d[\d_.]*/y

// Order matters: try multi-char comment/string markers before single chars.
function tokenize(code) {
  const tokens = []
  let i = 0
  const n = code.length

  const push = (text, type) => {
    for (const ch of text) tokens.push({ char: ch, type })
  }

  while (i < n) {
    const rest = code.slice(i)

    // line comments: // ... and # ...
    if (rest.startsWith('//') || rest[0] === '#') {
      const end = code.indexOf('\n', i)
      const stop = end === -1 ? n : end
      push(code.slice(i, stop), 'comment')
      i = stop
      continue
    }

    // strings: ' " `
    const q = rest[0]
    if (q === '"' || q === "'" || q === '`') {
      let j = i + 1
      while (j < n) {
        if (code[j] === '\\') { j += 2; continue }
        if (code[j] === q) { j++; break }
        j++
      }
      push(code.slice(i, j), 'string')
      i = j
      continue
    }

    // whitespace
    WHITESPACE.lastIndex = i
    let m = WHITESPACE.exec(code)
    if (m && m.index === i) {
      push(m[0], 'plain')
      i = WHITESPACE.lastIndex
      continue
    }

    // numbers
    NUMBER.lastIndex = i
    m = NUMBER.exec(code)
    if (m && m.index === i) {
      push(m[0], 'number')
      i = NUMBER.lastIndex
      continue
    }

    // identifiers / keywords / function calls
    IDENT.lastIndex = i
    m = IDENT.exec(code)
    if (m && m.index === i) {
      const word = m[0]
      let type = 'plain'
      if (KEYWORDS.has(word)) type = 'keyword'
      else if (code[IDENT.lastIndex] === '(') type = 'function'
      else if (/^[A-Z]/.test(word)) type = 'type'
      push(word, type)
      i = IDENT.lastIndex
      continue
    }

    // punctuation / anything else
    push(code[i], 'punct')
    i++
  }

  return tokens
}

export function highlight(code) {
  return tokenize(code)
}
