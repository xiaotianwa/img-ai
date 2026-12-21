# 架构与迭代约定

图合 1.0.0 以 Windows Forms 承载 WebView2，界面通过受控消息桥调用文件、凭据与网络能力。生产运行无需 Node.js。此轮整理保留现有生图行为，并按职责拆分原先集中的文件，减少功能迭代时的相互影响。

## 目录职责

| 位置 | 职责 | 修改示例 |
| --- | --- | --- |
| src/host/Program.cs | DPI 与应用入口 | 应用级启动处理 |
| src/host/MainWindow.cs | 窗口、WebView2、本地站点、用户目录 | 宿主环境与生命周期 |
| src/host/Bridge/CommandRouter.cs | 消息校验与命令分派 | 增加本地能力的入口 |
| src/host/Services/CredentialStore.cs | 渠道槽位、DPAPI 密钥保护 | 新增渠道存储 |
| src/host/Services/EndpointResolver.cs | API 地址规范化 | 增加协议端点 |
| src/host/Services/ConnectionProbe.cs | 模型列表与连通性 | 模型发现、错误解释 |
| src/host/Services/ImageGeneration.cs | 各协议请求、图像响应解析 | 生图模型与参数 |
| src/host/Services/PromptAnalysis.cs | 参考图识别 | 提示词反推协议 |
| src/host/Services/SpreadsheetReader.cs | XLSX 姓名列读取 | 导入名单 |
| src/ui/scripts/art.js | 本地绘制示例与图标 | 离线示例 |
| src/ui/scripts/core.js | 消息桥、IndexedDB、图层合成与公共状态 | 本地数据及输出处理 |
| src/ui/scripts/app.js | 模板编辑、批量、API 设置、记录 | 模板工作流 |
| src/ui/scripts/free.js | 文生图、多图参考、比例、数量、进度 | 自由生图 |
| src/ui/scripts/creative.js | 图库、风格、模型选择、反推弹窗 | 创作辅助 |
| src/ui/scripts/gallery.js | 中文提示词与素材映射 | 增补图库与来源 |
| src/ui/scripts/onboarding.js | 首次启动与可重开的引导 | 新功能介绍 |
| src/ui/styles | 主界面和引导样式 | 主题、响应式与视觉 |
| tests | 模拟接口、桌面回归、图标、启动、安装检查 | 缺陷复现与验证 |
| scripts | 构建、依赖准备、测试、打包、发布检查 | 工程流程 |
| installer | NSIS 安装和卸载 | Windows 分发 |

C# 文件当前使用 partial class Tuhe 共享宿主成员，仍有一定耦合。JavaScript 采用有序脚本和少量共享状态。此版本没有引入打包框架或改变数据库格式。后续可按测试覆盖逐步把协议适配器提取为独立类，把界面状态与 DOM 渲染分离。

## 运行流程

1. Program 创建窗口，MainWindow 加载本地 ui 文件。
2. WebView2 将 tuhe.local 映射到 ui 目录，限制导航和新窗口。
3. core.js 建立消息桥与数据库，app.js 读取本地设置和模板。
4. free.js 打开空白创作页，onboarding.js 检查引导版本。
5. 用户确认生成后，前端发送 ai 命令，宿主通过所选协议调用服务商。
6. 结果在本地按比例处理，并通过 write 命令保存 PNG。

模板工作流会缓存 AI 图层，姓名文字与最终合成在本机完成。自由生图的参考图、提示词与结果留在本次窗口内，重启从空白页进入。记录保留已保存成品的路径。

## 消息桥边界

请求包含 id、cmd、data，响应包含相同 id 和 result 或 error。命令白名单集中在 CommandRouter。生产版不包含 sheetTest、testWindow、snap 和 report 测试命令。

桥接入口只接受当前本地页面来源。网页 CSP 限制资源和脚本来源。远程 API 请求在 C# 内执行，默认禁止自动重定向，避免把 Authorization 随意转发到新地址。下载远程图片不附加 API 密钥。

增加桥命令时需同时检查来源、参数、文件名及输出目录，并编写成功与失败测试。不要增加任意命令执行、任意脚本注入或任意路径覆盖能力。

## 用户数据

| 数据 | 位置 | 说明 |
| --- | --- | --- |
| 密钥 | %LOCALAPPDATA%\TuheStudio 下的凭据文件 | Windows DPAPI CurrentUser 加密，与渠道地址关联 |
| 界面数据 | 同目录 Web 下的 WebView2 Profile | IndexedDB tuhe 数据库 |
| 输出目录设置 | 同目录 output.txt | 升级与卸载保留 |
| PNG 成品 | 用户指定目录，默认 图片\图合成品 | 不随卸载删除 |
| 测试数据 | artifacts/tests/某次运行/profile 与 out | 与真实用户数据分离 |

IndexedDB 版本当前为 1，包含 main、images、cache 三个对象仓库。模板、工作状态、历史、渠道配置、主题和 onboarding 存在 main。图像 Blob 存在 images，AI 图层结果存在 cache。

后续变更数据库时，提升数据库版本并写迁移逻辑。对旧模板字段增加默认值，确保以前导出的 .tuhe 文件仍能导入。不得在升级中直接清空用户数据。

引导独立维护 revision。新版本只需介绍少量新功能时，可提高 revision 并修改步骤，避免把引导完成状态与每次补丁升级绑定。

## 新增渠道与模型

1. 在 core.js 的 profiles 与宿主槽位中注册渠道。
2. 在 EndpointResolver、ConnectionProbe 和 ImageGeneration 中实现协议差异。
3. 若支持识图，在 PromptAnalysis 中加入对应处理。
4. 在 creative.js 维护可选模型和能力提示，在 free.js 处理支持的比例与尺寸。
5. 在 mock.cjs 和 check.js 覆盖文字、多图、错误、模型列表和地址行为。
6. 更新 README、第三方声明及引导中涉及的功能说明。

不要用聊天模型列表成功代替生图权限验证。保留服务商的可理解错误，确保任何错误提示、测试日志和截图都不会包含密钥。

## 构建与版本

VERSION 是人工维护的唯一发布版本。构建生成程序集元数据，安装程序和附件沿用该版本。正式版与测试版分目录输出。SDK 固定版本与哈希，NSIS 固定 ZIP 与哈希，微软运行时引导程序验证数字签名。

测试版编译时定义 TEST，启用隔离目录和桌面测试桥。正式版不得携带 check.js 或 TEST 能力。打包检查会验证源文件、版本、附件哈希和通用版范围。

## 已知边界

- 模型协议适配仍按既有服务商实现，兼容接口不保证完全一致。
- 服务商不提供实时内部百分比时，界面显示已完成张数、阶段和耗时。
- 4K 是长边 4096 像素输出，模型原始尺寸不足时会本地放大。
- 区域重绘保留选区外像素，但选区边缘可能出现接缝。
- 当前没有签名、自动更新、数据库迁移工具或后台崩溃上传。
- 生产启动冒烟测试验证窗口和 WebView2，完整 UI 行为由隔离测试版验证。
