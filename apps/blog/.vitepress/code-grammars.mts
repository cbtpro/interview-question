import type { MarkdownOptions } from 'vitepress'

const doubleQuotedString = {
  name: 'string.quoted.double',
  match: String.raw`"(?:[^"\\]|\\.)*"`,
}

const number = {
  name: 'constant.numeric',
  match: String.raw`(?<![\w$])(?:0[xX][\da-fA-F]+|0[bB][01]+|\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)(?![\w$])`,
}

export const codeGrammars = [
  {
    name: 'plantuml',
    aliases: ['puml'],
    scopeName: 'source.plantuml',
    patterns: [
      { name: 'comment.block.plantuml', begin: "/'", end: "'/" },
      { name: 'comment.line.plantuml', match: "^\\s*'.*$" },
      doubleQuotedString,
      {
        name: 'keyword.control.directive.plantuml',
        match: String.raw`^\s*(?:@(?:start|end)uml\b|!(?:include|define|if|else|endif)\b)`,
      },
      {
        name: 'keyword.control.sequence.plantuml',
        match: String.raw`^\s*(?:actor|participant|boundary|control|entity|database|collections|queue|autonumber|activate|deactivate|destroy|create|alt|else|elsewhere|opt|loop|par|break|critical|group|end|note|ref|return|title|skinparam)\b`,
      },
      { name: 'keyword.control.plantuml', match: String.raw`\bas(?=\s+[\w]+\s*$)` },
      {
        name: 'keyword.operator.arrow.plantuml',
        match: String.raw`(?:<?<[-.]+(?:\[#[\w]+\][-\.]*)?>?|[ox]?[-.]+(?:\[#[\w]+\][-\.]*)?>{1,2}[ox]?)`,
      },
      { name: 'string.unquoted.label.plantuml', match: String.raw`(?<=:)\s*\S.*$` },
      { name: 'punctuation.separator.plantuml', match: ':' },
      { name: 'constant.other.color.plantuml', match: String.raw`#[a-fA-F\d]{3,8}\b` },
      number,
    ],
  },
  {
    name: 'code',
    scopeName: 'source.code',
    patterns: [
      { name: 'comment.block.code', begin: String.raw`/\*`, end: String.raw`\*/` },
      { name: 'comment.line.code', match: String.raw`^\s*(?://|#|--)(?:\s|$).*$` },
      { name: 'comment.line.code', match: String.raw`(?<=\s)//(?:\s|$).*$` },
      doubleQuotedString,
      { name: 'string.quoted.single', match: String.raw`'(?:[^'\\]|\\.)*'` },
      {
        name: 'keyword.other.log-level.code',
        match: String.raw`(?<!\w)(?:TRACE|DEBUG|INFO|NOTICE|WARN(?:ING)?|ERROR|FATAL|PANIC)(?=\]?(?:\s|:|\||$))`,
      },
      {
        name: 'keyword.control.code',
        match: String.raw`\b(?:if|else\s+if|for|while|switch|catch|until)(?=\s*\()|^\s*(?:begin|end(?:\s+(?:if|for|while|function))?|else|then)(?=\s*(?:[:;{}]|$))`,
      },
      {
        name: 'keyword.control.code',
        match: String.raw`^\s*(?:return|throw|break|continue|let|const|var)(?=\s+[\w(\[{'"+-]|\s*;)`,
      },
      { name: 'constant.language.code', match: String.raw`\b(?:null|nil|true|false|None|undefined|TRUE|FALSE|NULL)\b` },
      number,
      { name: 'keyword.operator.code', match: String.raw`===?|!==?|>=|<=|=>|->|<-|:=|&&|\|\||\+\+|--|(?<=\s)[=+*/%<>-](?=\s)` },
    ],
  },
] satisfies NonNullable<MarkdownOptions['languages']>
