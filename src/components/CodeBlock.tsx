import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import SyntaxHighlighter from 'react-syntax-highlighter'
import { atomOneDark } from 'react-syntax-highlighter/dist/esm/styles/hljs'

interface Props {
  code: string
  language?: string
  filename?: string
  className?: string
}

export default function CodeBlock({ code, language = 'typescript', filename, className }: Props) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // Map language aliases
  const hlLang = LANG_MAP[language] ?? language

  return (
    <div className={`rounded-xl overflow-hidden border border-gray-800 ${className ?? ''}`}>
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 bg-gray-900 border-b border-gray-800">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <span className="w-3 h-3 rounded-full bg-red-500/80" />
            <span className="w-3 h-3 rounded-full bg-yellow-500/80" />
            <span className="w-3 h-3 rounded-full bg-green-500/80" />
          </div>
          {filename && (
            <span className="text-xs text-gray-400 font-mono ml-1">{filename}</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500 uppercase tracking-wide">{language}</span>
          <button
            onClick={copy}
            className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors px-2 py-1 rounded hover:bg-gray-700"
          >
            {copied ? (
              <><Check className="w-3.5 h-3.5 text-green-400" /><span className="text-green-400">Copied!</span></>
            ) : (
              <><Copy className="w-3.5 h-3.5" />Copy</>
            )}
          </button>
        </div>
      </div>

      {/* Code */}
      <SyntaxHighlighter
        language={hlLang}
        style={atomOneDark}
        customStyle={{
          margin: 0,
          padding: '1rem 1.25rem',
          background: '#1a1b26',
          fontSize: '0.8rem',
          lineHeight: '1.6',
          maxHeight: '480px',
          overflow: 'auto',
        }}
        showLineNumbers
        lineNumberStyle={{ color: '#4a4f6a', userSelect: 'none', paddingRight: '1.5em' }}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  )
}

const LANG_MAP: Record<string, string> = {
  tsx: 'typescript',
  jsx: 'javascript',
  vue: 'html',
  properties: 'ini',
  bash: 'bash',
  java: 'java',
  csharp: 'csharp',
  xml: 'xml',
  json: 'json',
  typescript: 'typescript',
  javascript: 'javascript',
  html: 'html',
}
