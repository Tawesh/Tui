## HTML 调用示例
```html
<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Tui 示例</title>
    <link rel="stylesheet" href="message.css" />
  </head>
  <body>
    <div style="display: flex; gap: 12px; padding: 24px; flex-wrap: wrap;">
      <button id="btn-success" class="Tui-btn Tui-btn--success">成功</button>
      <button id="btn-error" class="Tui-btn Tui-btn--error">错误</button>
      <button id="btn-warning" class="Tui-btn Tui-btn--warning">警告</button>
      <button id="btn-info" class="Tui-btn Tui-btn--info">信息</button>
      <button id="btn-custom" class="Tui-btn Tui-btn--ghost">自定义</button>
      <button id="btn-loading" class="Tui-btn">加载</button>
      <button id="btn-dialog" class="Tui-btn Tui-btn--ghost">对话框</button>
      <button id="btn-dialog-input" class="Tui-btn Tui-btn--ghost">输入对话框</button>
    </div>

    <script src="message.js"></script>
    <script>
      Tui.init({ duration: 3000, position: "top-center" });

      document.getElementById("btn-success").addEventListener("click", () => {
        Tui.success("保存成功，数据已更新。");
      });

      document.getElementById("btn-error").addEventListener("click", () => {
        Tui.error("提交失败，请稍后重试。");
      });

      document.getElementById("btn-warning").addEventListener("click", () => {
        Tui.warning("当前网络不稳定，请注意保存。");
      });

      document.getElementById("btn-info").addEventListener("click", () => {
        Tui.info("这是信息提示，可包含 <strong>加粗</strong> 文本。");
      });

      document.getElementById("btn-custom").addEventListener("click", () => {
        Tui.info("自定义颜色与位置", {
          position: "bottom-right",
          duration: 5000,
          backgroundColor: "#0f172a",
          textColor: "#f8fafc"
        });
      });

      document.getElementById("btn-loading").addEventListener("click", () => {
        const loading = Tui.loading("加载中，请稍候…");
        window.setTimeout(() => {
          loading.close();
        }, 2000);
      });

      document.getElementById("btn-dialog").addEventListener("click", () => {
        Tui.dialog({
          title: "提示",
          content: "确定要提交当前内容吗？<br/><strong>提交后不可撤销</strong>",
          confirmText: "确认提交",
          cancelText: "再想想",
          closeOnMask: false,
          onConfirm: () => {
            Tui.success("已提交");
          },
          onCancel: () => {
            Tui.info("已取消");
          }
        });
      });

      document.getElementById("btn-dialog-input").addEventListener("click", () => {
        Tui.dialog({
          title: "请输入备注",
          content: "请输入 2-20 位中文、字母、数字或下划线。",
          confirmText: "提交",
          cancelText: "取消",
          input: {
            placeholder: "2-20 位中文、字母、数字或下划线",
            maxLength: 20,
            pattern: "^[\\w\\u4e00-\\u9fa5]{2,20}$",
            errorText: "仅支持 2-20 位中文、字母、数字或下划线"
          },
          onConfirm: (value) => {
            if (value && value.trim()) {
              Tui.success(`已提交：${value.trim()}`);
              return;
            }
            Tui.success("已提交：无备注");
          },
          onCancel: () => {
            Tui.info("已取消");
          }
        });
      });
    </script>
  </body>
</html>
```

## 使用说明
- 初始化：Tui.init(options) 用于设置全局默认配置，未传值时使用默认配置。
- 弹窗调用：Tui.success / Tui.error / Tui.warning / Tui.info / Tui.loading / Tui.dialog。
- 配置参数说明（Tui.init 与各类方法均支持）：

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| position | string | "top-right" | 弹窗位置，支持 top-right / top-center / bottom-right |
| duration | number | 3000 | 显示时长（毫秒），0 或负数表示不自动关闭 |
| backgroundColor | string | "" | 自定义背景色，传入 CSS 颜色值覆盖默认白色 |
| textColor | string | "" | 自定义文字颜色，传入 CSS 颜色值覆盖默认文字色 |
- 加载弹窗：Tui.loading 默认不自动关闭，业务完成后可调用实例.close() 关闭。
- 对话框：Tui.dialog(options) 用于展示确认类弹窗。
- 按钮样式：为按钮添加 Tui-btn 以及对应变体类即可使用组件内置按钮风格。
- 注意事项：content 参数支持 HTML 片段，请确保内容来源可信以避免 XSS 风险。

## Dialog 参数说明

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| title | string | "提示" | 对话框标题 |
| content | string | "" | 对话框正文内容，支持简单 HTML |
| confirmText | string | "确定" | 确认按钮文案 |
| cancelText | string | "取消" | 取消按钮文案，传空字符串可隐藏 |
| closeOnMask | boolean | true | 是否允许点击遮罩关闭 |
| width | string | "" | 自定义宽度，如 "480px" 或 "80vw" |
| onConfirm | function | - | 点击确认回调 |
| onCancel | function | - | 点击取消回调 |
| input | object | null | 输入框配置，传 null 则不展示 |

## Input 参数说明

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| type | string | "text" | 输入框类型，支持 text / textarea / password 等 |
| value | string | "" | 默认值 |
| placeholder | string | "" | 占位提示 |
| name | string | "" | 表单字段名 |
| maxLength | number | - | 最大长度 |
| rows | number | - | textarea 行数 |
| autoFocus | boolean | true | 是否自动聚焦 |
| pattern | RegExp / string | - | 正则校验，不通过则阻止确认 |
| validate | function | - | 自定义校验，返回 false 或错误文案 |
| errorText | string | "格式不正确" | 校验失败默认文案 |
