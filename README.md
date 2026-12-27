# Ming UI

为列表、编辑器和阅读页面提供浅色主题、HTML 样式和 React 组件。0.2.0 包含 15 个组件示例，其中 9 个提供 React 实现。字体由应用提供。

## 在新项目使用

在已有 React 19.3.1 的项目中执行以下命令。静态 HTML 和 Astro 项目只需第一个包。

```sh
npm install --save-exact @alucpro/ming-ui-core@0.2.0 @alucpro/ming-ui-react@0.2.0
```

```tsx
import '@alucpro/ming-ui-core/theme.css'
import '@alucpro/ming-ui-core/controls.css'
import { Button } from '@alucpro/ming-ui-react'

export function SaveAction({ save }: { save: () => void }) {
  return (
    <main data-ming-ui="light">
      <Button variant="primary" onClick={save}>保存</Button>
    </main>
  )
}
```

正文排版可再导入 `@alucpro/ming-ui-core/prose.css`。HTML 和 Astro 项目只需核心包，也可直接使用文档站生成的 `ming-ui.css`。升级时同步更新两个包和锁文件。回退时恢复原有依赖清单和锁文件。

[任务列表示例](./examples/task-board)可以按任务名或编号搜索。输入 `t3`，点 `Go offline` 再点 `Refresh`，仍能查到上次加载的任务。点 `Go online` 后选择 `Retry`，列表更新，搜索词保留。

把整个目录复制到工作区外，将本仓库 pnpm pack:ui 生成的两个 tgz 放入示例的 vendor/ 目录，执行 `pnpm install` 和 `pnpm exec vite` 即可运行。

## 开发与验证

本仓库使用 Node 22.22.3 和 pnpm 10.7.1，首先运行 `pnpm install --frozen-lockfile`。

| 命令 | 作用 |
| --- | --- |
| `pnpm dev` | 启动 [本地文档站](http://127.0.0.1:4323/) |
| `pnpm build` | 生成静态页面和下载文件，并检查公开内容 |
| `pnpm check` | 构建、类型检查、核对主题、组件清单、示例、链接和 CSS 体积 |
| `pnpm pack:ui` | 检查后生成两个安装包，React 包提供 ESM 和类型声明 |
| `pnpm test` | 打包后在 Chromium 中验证示例、键盘操作、窄屏和独立应用安装 |

首次运行浏览器测试前执行 `pnpm exec playwright install chromium`。测试期间请避免同时重建站点。公开托管目录为 `apps/ui-docs/dist/`。

## 组件设计与验收

新增组件时，先找一个用途接近的示例，沿用 Ming UI 的排版、间距、颜色和焦点样式。按[视觉与文案](./packages/ui-core/AI.md#视觉与文案)检查标签、提示和使用说明，再按[交互完整性检查](./packages/ui-core/AI.md#交互完整性检查)验证键盘操作、失败恢复和窄屏。把适用的状态和测试写进组件清单，更新示例与组件文档，运行 `pnpm test`。

## 维护入口

- [主题与样式](./packages/ui-core/README.md)及[组件清单](./packages/ui-core/src/components.json)
- [React API](./packages/ui-react/README.md)和[示例源码](./apps/ui-docs/src/examples/)
- [应用接入指南](./packages/ui-core/AI.md)

包名为 `@alucpro/ming-ui-core` 和 `@alucpro/ming-ui-react`。许可证见 [MIT](./LICENSE)。
