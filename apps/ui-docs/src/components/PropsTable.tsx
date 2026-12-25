import type { PropRow, StructureRow } from '../data/components'
import RichText from './RichText'

export function PropsTable({ rows }: { rows: PropRow[] }) {
  return (
    <div className="docs-table-wrap" role="region" aria-label="React props 表" tabIndex={0}>
      <table className="docs-table" data-testid="props-table">
        <caption className="docs-sr-only">React props：名称、类型、默认值与说明</caption>
        <thead>
          <tr>
            <th scope="col">Prop</th>
            <th scope="col">类型</th>
            <th scope="col">默认值</th>
            <th scope="col">说明</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name}>
              <th scope="row">
                <code>{row.name}</code>
                {row.required ? <span className="docs-req"> 必填</span> : null}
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
  return (
    <div className="docs-table-wrap" role="region" aria-label="HTML 结构表" tabIndex={0}>
      <table className="docs-table" data-testid="structure-table">
        <caption className="docs-sr-only">HTML 结构：元素、属性与说明</caption>
        <thead>
          <tr>
            <th scope="col">结构</th>
            <th scope="col">属性 / 约定</th>
            <th scope="col">说明</th>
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
