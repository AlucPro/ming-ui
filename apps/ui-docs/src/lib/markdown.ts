// Inline formatting for the component reference.
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/** Renders inline Markdown (code spans, links, emphasis, strong) and escapes raw HTML. */
export function renderInlineMarkdown(raw: string): string {
  const codes: string[] = []
  let text = raw.replace(/`([^`]+)`/g, (_match, code: string) => {
    codes.push(code)
    return `\u0000${codes.length - 1}\u0000`
  })
  text = escapeHtml(text)
  text = text.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (match, label: string, url: string) => {
    if (/^(https?:\/\/|\/|#|mailto:)/.test(url)) {
      return `<a href="${url}">${label}</a>`
    }
    return match
  })
  text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  text = text.replace(/(^|[\s(（])\*([^*\s][^*]*)\*(?=$|[\s)）.,;:!?，。；：！？])/g, '$1<em>$2</em>')
  text = text.replace(/_([^_\s][^_]*)_(?=$|[\s).,;:!?，。；：！？])/g, '<em>$1</em>')
  return text.replace(/\u0000(\d+)\u0000/g, (_match, index: string) => {
    return `<code>${escapeHtml(codes[Number(index)])}</code>`
  })
}
