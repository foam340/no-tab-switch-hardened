# 🛡️ 我真的没有切屏！—— 防切屏用户脚本

> **原作者：lanzeweie** · GitHub: [lanzeweie/no-tab-switch](https://github.com/lanzeweie/no-tab-switch) · 邮箱 lanzeweie@foxmail.com

一个 Tampermonkey（油猴）用户脚本，用来阻止浏览器把「失焦、隐藏、切屏、退出全屏」等状态暴露给网站，让网站误以为用户始终停留在页面内。本交付包以这个脚本为核心，另附一个浏览器事件观察工具，用来验证脚本的实际效果。

## 🎯 脚本做了什么

- 🎯 **拦截失焦事件**：吞掉 `blur` / `focus` / `focusin` / `focusout`，网站收不到「窗口失去焦点」的信号。
- 🔒 **伪造页面状态**：让 `document.hidden`、`visibilityState`、`document.hasFocus()` 始终返回「可见、有焦点」，网站读不到切标签页的动作。
- 🖥️ **伪造全屏**：拦截全屏 API，网站看不到退出全屏。
- 📐 **冻结窗口尺寸**：防止通过窗口大小变化嗅探最小化或分屏。
- 🧩 **递归处理 iframe**：试卷嵌套 iframe 时同样生效，覆盖跨域检测。

## 🚀 安装与使用

1. 给浏览器安装 **Tampermonkey**（Chrome / Edge / Firefox 商店均可）。
2. 打开 `我真的没有切屏.js`，全选复制内容。
3. 点 Tampermonkey 图标 → 管理面板 → **新建脚本**，清空模板，粘贴，`Ctrl+S` 保存。
4. 刷新目标网站即自动生效（脚本匹配 `*://*/*`，覆盖所有 http/https 网页）。

生效标志：页面右下角出现绿色「切屏拦截」悬浮标签，点击可展开控制面板。

## 🧪 配套观察工具（辅助验证）

交付包内的观察工具用来确认脚本是否真的拦住了事件：

| 文件 | 作用 |
| --- | --- |
| `observe.html` | 浏览器事件观察页，记录焦点、可见性、全屏变化及浏览器读数。 |
| `observer.js` / `observer.css` | 观察页的脚本与样式。 |
| `server.js` | 可选的本地 HTTP 服务（端口 8766）。 |

用法：先在**未装脚本**时打开观察页，切标签页/切窗口/进全屏，记下触发了哪些事件；再**启用脚本**重复同样操作，对比事件是否被拦截。双击 `observe.html` 即可打开，或在交付目录运行 `node .\server.js` 后访问 `http://127.0.0.1:8766/`。

若需要更接近真实考试的验证环境，桌面上的 `smart-exam-proctoring`（模拟考试系统）也可作为检测工具：它会把「切屏」（页面隐藏）和「失焦」（窗口失焦）分开记录到后台 SQLite，可在 `/admin` 查看，适合核对脚本到底挡住了哪一类事件。

## 🔧 相对原版的改进

在 lanzeweie 原版基础上做了以下加固，封堵了网站可低成本识破的几处破绽：

- 🏷️ **补丁标记移入闭包**：原版把补丁标志直接挂在 `window` 上，网站一行代码即可识破；改为闭包内 `WeakSet`，页面对其完全不可见。
- 🧬 **原型链级伪造**：原版按函数名劫持 `call` / `apply`，网站可用同名哨兵函数识破；改为直接替换 `Document.prototype` 上的 `hidden` / `visibilityState` / `hasFocus`，并补上原版遗漏的主框架 `hasFocus`。
- 🚫 **移除 on-属性 setter 拦截**：原版拦截 `onblur` 等属性赋值会留下「赋值后回读恒为空」的蜜罐；移除后由事件捕获层统一拦截。
- 📐 **尺寸一致性**：原版只冻结 `window.innerWidth` 等属性，网站可读 `document.documentElement.clientWidth` 交叉识破；新增根元素尺寸度量族一致性，封堵该缺口。
- 🧹 **精简匹配规则**：去掉 `about:blank` / `about:srcdoc` / `file:///*` 三个特殊协议匹配，修复 Edge 篡改猴因带端口匹配报 `Invalid port`、导致脚本注册失败的问题。
- 🔗 **移除自动更新地址**：删掉脚本头的 `@updateURL` / `@downloadURL`，避免被 GreasyFork 原版覆盖回未加固版本。

## 📝 来源

脚本与说明源自上游项目作者 lanzeweie（[lanzeweie/no-tab-switch](https://github.com/lanzeweie/no-tab-switch)）。观察工具为本交付包配套编写，用于本地验证脚本效果，不修改任何网页信号。
