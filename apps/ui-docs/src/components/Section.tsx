import type { ReactNode } from 'react'

interface SectionProps {
  id: string
  title: string
  children: ReactNode
  className?: string
}

/**
 * A numbered-by-structure documentation section. `data-doc-section` lets the
 * acceptance tests assert that every required part of a component page exists
 * and is not empty. The h2 carries the anchor used by the TOC.
 */
export default function Section({ id, title, children, className }: SectionProps) {
  const headingId = `${id}-title`
  return (
    <section
      className={className ? `docs-section ${className}` : 'docs-section'}
      id={id}
      data-doc-section={id}
      aria-labelledby={headingId}
    >
      <h2 id={headingId}>{title}</h2>
      <div className="docs-body">{children}</div>
    </section>
  )
}
