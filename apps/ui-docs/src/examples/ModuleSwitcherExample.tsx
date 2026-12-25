import { useState } from 'react'
import { ModuleSwitcher } from '@alucpro/ming-ui-react'

const LINKS = [
  { id: 'writing', label: 'Writing', href: '/patterns/#scenario-admin' },
  { id: 'tasks', label: 'Tasks', href: '/patterns/#scenario-macos' },
]

export default function ModuleSwitcherExample() {
  const [openA, setOpenA] = useState(false)
  const [openB, setOpenB] = useState(false)
  const [last, setLast] = useState('—')

  return (
    <div className="docs-example-stack">
      <div className="docs-module-row">
        <ModuleSwitcher
          label="Writing"
          current="writing"
          links={LINKS}
          menuLabel="Writing workspace modules"
          onOpenChange={(open) => {
            setOpenA(open)
            setLast(`A ${open ? 'opened' : 'closed'}`)
          }}
        />
        <ModuleSwitcher
          label="Tasks"
          current="tasks"
          links={LINKS}
          menuLabel="Tasks workspace modules"
          onOpenChange={(open) => {
            setOpenB(open)
            setLast(`B ${open ? 'opened' : 'closed'}`)
          }}
        />
      </div>
      <output className="docs-output" data-testid="modules-state">
        A: {openA ? 'open' : 'closed'} · B: {openB ? 'open' : 'closed'} · last: {last}
      </output>
      <p className="docs-meta">
        同页两个实例：各自拥有唯一 ID。Enter 或 Space 展开，Esc 关闭并把焦点还给触发按钮；点击当前项只关闭菜单。
      </p>
    </div>
  )
}
