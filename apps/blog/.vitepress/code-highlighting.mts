import type { MarkdownRenderer } from 'vitepress'

const plain = new Set(['', 'plain', 'plaintext', 'text', 'txt'])
const languageHint = /^[\w.+#-]+(?=$|[\s{[:=])/

const patterns = [
  ['plantuml', /^\s*@startuml\b/im],
  ['http', /^(?:HTTP\/[\d.]+\s+\d{3}|(?:GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)\s+\S+\s+HTTP\/[\d.]+)/],
  ['log', /(?:^\s*(?:Caused by:|Exception in thread\b|at\s+[\w.$]+<*\w*>?\([^()\n]*(?::\d+|Unknown Source|Native Method)\))|^\d{4}[-/]\d{2}[-/]\d{2}[ T]\d{2}:\d{2})/m],
  ['xml', /^(?:<\?xml\b|<\/?(?:project|dependency|dependencies|mappers?|beans?|configuration|settings|property|servlet)\b)/i],
  ['html', /^(?:<!doctype\b|<!--|<\/?[a-z][\w:-]*(?=[\s/>]))/i],
  ['dockerfile', /^(?:FROM\s+[\w.$/:@-]+|(?:ENTRYPOINT|CMD)\s+\[)/m],
  ['sql', /^(?:[ \t]*|[a-z][\w-]*>[ \t]+)(?:SELECT\s+(?:[\w.*'"@`]|DISTINCT\b)|WITH\s+\w+\s+AS\s*\(|(?:CREATE|ALTER|DROP|TRUNCATE)\s+(?:TABLE|DATABASE|INDEX|VIEW|USER|PROCEDURE)\b|INSERT\s+INTO\b|REPLACE\s+INTO\b|DELETE\s+FROM\b|UPDATE\s+[\w.`]+\s+SET\b|EXPLAIN(?:\s+ANALYZE)?\s+(?:SELECT|UPDATE|DELETE|INSERT)\b|SHOW\s+(?:CREATE|TABLES|INDEX|STATUS|VARIABLES|PROCESSLIST|ENGINES|WARNINGS|DATABASES)\b|(?:COMMIT|ROLLBACK|BEGIN|START TRANSACTION)(?:\s*;|\s*$))/im],
  ['cpp', /(?:^\s*#\s*include\s*<(?:iostream|vector|string|map|set|algorithm|memory|unordered_map)>|\bstd::\w+|^\s*using namespace\b|^\s*template\s*<)/m],
  ['c', /(?:^\s*#\s*include\s*[<"]|^\s*(?:extern\s+)?(?:void|char|int|ssize_t|size_t|long|double)\s*\*+\s*(?:mmap|malloc|calloc|realloc)\s*\()/m],
  ['python', /(?:^\s*(?:async\s+)?def\s+\w+\s*\([^)\n]*\)\s*:\s*$|^\s*from\s+[\w.]+\s+import\s+[\w*]+(?![\w.])[^\n;]*$|^\s*print\s*\([^\n]*\)\s*$)/m],
  ['java', /(?:^\s*(?:package\s+[\w.]+;|import\s+(?:static\s+)?(?:java\w*|org|com|javax|lombok|io|cn|jdk)\.[\w.*]+;)|^\s*(?:public|protected|private)\s+(?:(?:static|final|abstract|synchronized|volatile|transient|native)\s+)*[\w.$<>?,\[\]]+\s+[\w$]+(?=\s*[(={;])|^\s*@(?:Override|Test|Autowired|Bean|Configuration|Component|Service|Conditional\w*|Transactional|RequestMapping|SuppressWarnings)\b|\b(?:System\.out|CompletableFuture|ThreadLocal|AtomicInteger|ArrayList|HashMap|ConcurrentHashMap|StringBuilder|TimeUnit)\b|\b(?:String|int|long|boolean|void)\s+\w+\s*(?:=|;|\([^)\n]*\)\s*\{))/m],
  ['ts', /(?:^\s*export\s+(?:type|interface)\b|^\s*(?:const|let)\s+\w+\s*:\s*[\w<[{].*=)/m],
  ['js', /(?:^\s*(?:export\s+(?:default\s+)?|async\s+)?function\s+[\w$]+\s*\(|^\s*(?:const|let|var)\s+(?:[\w$]+\s*=|[{[])|\brequire\s*\(\s*['"]|\bconsole\.(?:log|warn|error)\s*\(|\)\s*=>\s*[{(])/m],
  ['console', /^[ \t]*(?:[$%]\s+|[\w.@:/~-]+[$#]\s+|➜[ \t]+[^ \n]+[ \t]+)\S/m],
  ['bash', /^(?:#![^\n]*(?:\bsh|\bbash|\bzsh)\b|(?:sudo\s+)?(?:apt(?:-get)?|awk|brew|cat|cd|chmod|chown|curl|docker(?:-compose)?|find|git|grep|javac?|jcmd|jmap|jstack|jstat|kill|kubectl|mvn|npm|pnpm|ps|redis-cli|sed|sort|systemctl|tar|tcpdump|top|wget|yarn)(?=\s|$))/],
  ['properties', /^(?:[ \t]*(?:[#;][^\n]*\n|[\r\n]))*[ \t]*[\w-]+(?:\.[\w-]+)+\s*=(?!=)/],
] as const

function detectLanguage(content: string) {
  const sample = content.trim().slice(0, 16000)
  if (sample.startsWith('{') || sample.startsWith('[')) {
    try {
      JSON.parse(sample)
      return 'json'
    } catch {
      // Braces also appear in source code and example output.
    }
  }

  for (const [language, pattern] of patterns) {
    if (pattern.test(sample)) return language
  }

  const lines = sample.split('\n').filter((line) => line.trim() && !line.trimStart().startsWith('#'))
  if (lines.length >= 2 && lines.every((line) => /^[ \t]*(?:-[ \t]+)?[a-z][\w.-]*:(?:[ \t]+.*)?$/i.test(line))) {
    return 'yaml'
  }

  return 'code'
}

export function installCodeHighlighting(markdown: MarkdownRenderer) {
  markdown.core.ruler.after('block', 'highlight-generic-code', ({ tokens }) => {
    for (const token of tokens) {
      if (token.type === 'code_block') {
        token.type = 'fence'
        token.tag = 'code'
        token.markup = String.fromCharCode(96).repeat(3)
        token.info = detectLanguage(token.content)
        continue
      }
      if (token.type !== 'fence') continue

      const info = token.info.trimStart()
      const hint = languageHint.exec(info)?.[0] ?? ''
      if (!plain.has(hint.toLowerCase())) continue

      const suffix = info.slice(hint.length)
      const separator = /^[\[{]/.test(suffix) ? ' ' : ''
      token.info = detectLanguage(token.content) + separator + suffix
    }
  })
}
