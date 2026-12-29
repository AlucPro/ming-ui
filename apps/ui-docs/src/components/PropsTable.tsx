import type { PropRow, StructureRow } from '../data/components'
import { useI18n } from '../lib/i18n'
import RichText from './RichText'

export function PropsTable({ rows }: { rows: PropRow[] }) {
  const { pick } = useI18n()
  return (
    <div className="docs-table-wrap" role="region" aria-label={pick('React props 表', 'React props table')} tabIndex={0}>
      <table className="docs-table" data-testid="props-table">
        <caption className="docs-sr-only">{pick('React props：名称、类型、默认值与说明', 'React props: name, type, default value, and description')}</caption>
        <thead>
          <tr>
            <th scope="col">Prop</th>
            <th scope="col">{pick('类型', 'Type')}</th>
            <th scope="col">{pick('默认值', 'Default')}</th>
            <th scope="col">{pick('说明', 'Description')}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name}>
              <th scope="row">
                <code>{row.name}</code>
                {row.required ? <span className="docs-req">{pick(' 必填', ' required')}</span> : null}
              </th>
              <td><code>{row.type}</code></td>
              <td>{row.defaultValue ? <code>{row.defaultValue}</code> : '—'}</td>
              <td><RichText text={row.description} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function StructureTable({ rows }: { rows: StructureRow[] }) {
  const { pick } = useI18n()
  return (
    <div className="docs-table-wrap" role="region" aria-label={pick('HTML 结构表', 'HTML structure table')} tabIndex={0}>
      <table className="docs-table" data-testid="structure-table">
        <caption className="docs-sr-only">{pick('HTML 结构：元素、属性与说明', 'HTML structure: element, attributes, and description')}</caption>
        <thead>
          <tr>
            <th scope="col">{pick('结构', 'Element')}</th>
            <th scope="col">{pick('属性 / 约定', 'Attributes')}</th>
            <th scope="col">{pick('说明', 'Description')}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.element}>
              <th scope="row"><code>{row.element}</code></th>
              <td><code>{row.attrs}</code></td>
              <td><RichText text={row.description} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
