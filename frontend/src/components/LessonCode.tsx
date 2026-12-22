import hljs from 'highlight.js/lib/core'
import python from 'highlight.js/lib/languages/python'
import sql from 'highlight.js/lib/languages/sql'
import bash from 'highlight.js/lib/languages/bash'
import { Copy } from 'lucide-react'
import { toast } from './ui'
import './lesson-code.css'

hljs.registerLanguage('python', python)
hljs.registerLanguage('sql', sql)
hljs.registerLanguage('bash', bash)

const names = { python: 'Python', sql: 'SQL', bash: 'Bash', text: 'Teks' }

export function LessonCode({ code, language }: { code: string; language: keyof typeof names }) {
  const source = code.trimEnd().replace(/^\n/, '')
  const marked = language === 'text' ? null : hljs.highlight(source, { language, ignoreIllegals: true }).value

  return <figure className="lesson-code">
    <figcaption>
      <span>{names[language]}</span>
      <button type="button" className="ghost sm" onClick={async () => {
        try {
          await navigator.clipboard.writeText(source)
          toast('Kode disalin')
        } catch {
          toast('Pilih kode lalu salin secara manual.')
        }
      }}><Copy size={14} /> Salin kode</button>
    </figcaption>
    <pre tabIndex={0} aria-label={`Contoh kode ${names[language]}`}>{marked === null ? <code>{source}</code> : <code dangerouslySetInnerHTML={{ __html: marked }} />}</pre>
  </figure>
}
