import { memo } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import DiffBlock from './DiffBlock'

const PromptOutput = memo(function PromptOutput({ output, highlight }: { output: string; highlight: boolean }) {
  return (
    <div className={`bg-claude-surface border rounded-2xl rounded-tl-sm px-4 py-3 transition-all ${highlight ? 'border-yellow-400/50 ring-1 ring-yellow-400/20' : 'border-claude-border'}`}>
      <div className="prose dark:prose-invert prose-sm max-w-none
        prose-p:text-claude-text prose-p:leading-relaxed prose-p:my-1
        prose-headings:text-claude-text prose-headings:font-semibold
        prose-h1:text-lg prose-h2:text-base prose-h3:text-sm
        prose-strong:text-claude-text prose-em:text-claude-text-dim
        prose-code:text-claude-primary-hover dark:prose-code:text-claude-primary prose-code:bg-claude-bg prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-code:text-xs prose-code:font-mono prose-code:before:content-none prose-code:after:content-none
        prose-pre:bg-claude-bg prose-pre:border prose-pre:border-claude-border prose-pre:rounded-lg prose-pre:p-3 prose-pre:overflow-x-auto
        prose-pre:text-claude-text prose-pre:text-xs prose-pre:font-mono prose-pre:leading-relaxed
        prose-ul:text-claude-text prose-ul:my-1 prose-li:my-0.5 prose-li:marker:text-claude-muted
        prose-ol:text-claude-text prose-ol:my-1
        prose-blockquote:border-l-[#D97757] prose-blockquote:text-claude-muted prose-blockquote:my-2
        prose-hr:border-claude-border
        prose-a:text-claude-primary prose-a:no-underline hover:prose-a:underline
        prose-table:text-claude-text prose-th:border-claude-border prose-td:border-claude-border">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            code(props) {
              const { className, children } = props
              const lang = (className ?? '').replace('language-', '')
              if (lang === 'diff') return <DiffBlock content={String(children)} />
              return <code className={className}>{children}</code>
            },
          }}
        >
          {output}
        </ReactMarkdown>
      </div>
    </div>
  )
})

export default PromptOutput
