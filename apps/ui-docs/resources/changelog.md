# Ming UI 0.2.0

## 组件与样式

- 提供浅色主题、15 个组件示例和中英文阅读样式。
- HTML 页面可使用 ming-ui.css。React 示例使用 @alucpro/ming-ui-react 的 9 个组件。
- Dialog 在原生表单关闭时也会通知 onClose。父组件直接设置 open=false 时不会重复通知。

## 兼容性

样式只在 data-ming-ui="light" 容器内生效。字体取自设备或页面已加载的字体。升级样式时请同时检查文章换行、控件焦点和窄屏布局。
