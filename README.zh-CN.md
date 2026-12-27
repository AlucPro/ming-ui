# <img src="./apps/ui-docs/resources/brand/ming-ui.svg" width="40" height="40" alt=""> Ming UI

[English](./README.md) · 简体中文

**长文读起来舒服，列表扫一眼就能找到重点。** 一份 CSS 就能给文章排版。需要搜索框、弹窗或键盘可操作的菜单时，再引入 React 组件。

[试用交互示例](https://ui.aluc.me/patterns/) · [浏览 15 个组件](https://ui.aluc.me/components/) · [下载样式表](https://ui.aluc.me/ming-ui.css) · [使用指南](#使用指南)

<img src="./docs/media/task-board.gif" width="680" alt="搜索 t3，断网后重新连接并刷新列表，保留搜索词和选中的任务">

留意搜索框上方的时间。断网后，你还能查上次加载的列表。恢复连接后点 Retry，检查时间更新，搜索词和选中的任务都还在。[查看任务板源码 →](./examples/task-board/src/main.tsx)

- **中英文排版。** 给正文标上 `lang`，中文和英文各用合适的字号与行距。[看一篇示例](https://ui.aluc.me/components/prose/)。
- **键盘操作。** 打开[弹窗](https://ui.aluc.me/components/dialog/)，用 Tab 切换焦点，再按 Esc，焦点就回到打开弹窗的控件。
- **按需加载。** 三份 CSS 合并精简后经 gzip 压缩约 3.6 KiB，不含字体文件。React 组件包只需要项目已有的 React。

## 使用指南

### HTML 和 Astro

下载 [ming-ui.css](https://ui.aluc.me/ming-ui.css)，把下面的代码保存为同一目录里的 `index.html`，用浏览器打开。在 Astro 中，把样式表放到 `public/`，在布局里写 `href="/ming-ui.css"`。

```html
<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>徒步笔记</title>
<link rel="stylesheet" href="./ming-ui.css">
<main data-ming-ui="light">
  <article class="ming-prose">
    <h1>徒步笔记</h1>
    <p>走到旧桥时，太阳刚从山背后露出来。</p>
    <details class="ming-disclosure">
      <summary>路线</summary>
      <p>过桥后沿溪流再走两公里。</p>
    </details>
  </article>
</main>
</html>
```

项目有打包工具时，可以安装[核心包](https://www.npmjs.com/package/@alucpro/ming-ui-core)，按需导入样式。

```sh
npm install --save-exact @alucpro/ming-ui-core@0.2.1
```

### React

在使用 React `^19.3.1` 的项目中，安装同一版本的核心包和组件包。

```sh
npm install --save-exact @alucpro/ming-ui-core@0.2.1 @alucpro/ming-ui-react@0.2.1
```

```tsx
import { useState } from 'react'
import '@alucpro/ming-ui-core/theme.css'
import '@alucpro/ming-ui-core/controls.css'
import { SearchField } from '@alucpro/ming-ui-react'

const notes = ['旧桥', '北坡小径', '溪边营地']

export default function Notes() {
  const [query, setQuery] = useState('')
  const matches = notes.filter(note => note.includes(query.trim()))
  return (
    <main data-ming-ui="light">
      <SearchField label="搜索笔记" placeholder="搜索笔记"
        value={query} onValueChange={setQuery} />
      <ul>{matches.map(note => <li key={note}>{note}</li>)}</ul>
      {!matches.length && <p role="status">没有匹配的笔记。</p>}
    </main>
  )
}
```

搜索词、请求和选中项由页面管理。需要向服务器搜索时，可以用 `onCompositionChange` 等用户选完字再发请求。[React 用法](./packages/ui-react/README.md) · [搜索框示例](https://ui.aluc.me/components/search-field/)

### 选择样式

先引入 `theme.css`。给局部容器加上 `data-ming-ui="light"`，样式只在容器内生效。整页使用时加到 `<html>` 上。弹窗也要放在主题范围内。

| 核心包中的文件 | 用途 |
| --- | --- |
| `theme.css` | 颜色、间距、字号和焦点样式 |
| `controls.css` | 按钮、表单、列表、弹窗和导航 |
| `prose.css` | 正文、代码块和表格 |

[主题变量](https://ui.aluc.me/foundations/) · [组件清单](./packages/ui-core/src/components.json) · [给代码助手的接入说明](./packages/ui-core/AI.md)

### 本地运行

使用 Node 22.22.3 和 pnpm 10.7.1。直接克隆仓库即可构建和测试。

```sh
git clone https://github.com/AlucPro/ming-ui.git
cd ming-ui
pnpm install --frozen-lockfile
pnpm dev
```

打开[本地文档站](http://127.0.0.1:4323/)。首次测试前执行 `pnpm exec playwright install chromium`。运行 `pnpm test` 会构建文档、打包两个库，再用独立应用验证安装与交互。[运行任务板](./examples/task-board/README.md)。

[MIT 许可](./LICENSE) · [反馈问题](https://github.com/AlucPro/ming-ui/issues) · [版本发布](https://github.com/AlucPro/ming-ui/releases)
