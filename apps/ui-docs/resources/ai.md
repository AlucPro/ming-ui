# Ming UI 0.2.0

## 给代码助手的使用说明

先读同版本的 components.json 和 tokens.json。打开组件的 example 链接，核对示例和参数。链接相对于本文档站根目录。

- 普通网页可以用 ming-ui.css。在容器上设置 data-ming-ui="light"，把控件放在容器里。正文使用 ming-prose，按内容标注 lang。
- 如果项目已有 @alucpro/ming-ui-react，可按 exportName 具名导入。组件包和样式包应锁定同一版本。只有 HTML 环境时，用原生 HTML 和 CSS。
- 先决定动作。打开网址用链接，执行命令用按钮。不要嵌套按钮和链接。
- 由页面保存输入和请求状态。SearchField 接收 label、value、onValueChange。ListRow 在 href 和 onActivate 中选一个。失败时用 Notice 提示原因，给出 Retry 按钮并保留查询。
- 检查空结果、网络失败、中文输入和窄屏换行。用键盘打开 Dialog，按 Esc 后焦点应回到原来的控件。
