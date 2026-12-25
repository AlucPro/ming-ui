import { renderInlineMarkdown } from '../lib/markdown'

interface RichTextProps {
  text: string
  className?: string
}

/**
 * Renders inline Markdown from the component documentation data (backticks →
 * <code>, **…** → <strong>, [..](..) → links). Raw HTML in the data is escaped.
 */
export default function RichText({ text, className }: RichTextProps) {
  return <span className={className} dangerouslySetInnerHTML={{ __html: renderInlineMarkdown(text) }} />
}
