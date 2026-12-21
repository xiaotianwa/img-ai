# 开发与贡献

欢迎通过 Issue 提供可复现的问题，通过 Pull Request 提交改进。请使用有权分享的测试图片，删除密钥、个人照片与私人服务地址。

## 准备

- Windows 10 / 11 x64。
- .NET Framework 4.8 和 Microsoft Edge WebView2 Runtime。
- Git、Windows PowerShell 5.1 或 PowerShell 7。
- Node.js 20 或更高版本，仅用于检查和测试。
- 制作安装包使用 NSIS 3.11。运行 scripts/bootstrap-tools.ps1 可下载经过哈希校验的免安装 ZIP。

源代码目录和运行目录分开。请从 build.ps1 生成产物，不要直接修改 artifacts 下的复制文件。

## 日常流程

1. 从 main 创建功能分支，说明修改的目标和受影响工作流。
2. 修改 src，尽量保持数据格式和现有模板兼容。
3. 为新行为补充 tests/mock.cjs 或 tests/check.js 回归。
4. 执行 scripts/test.ps1，确认本地模拟测试通过。
5. 执行 build.ps1、tests/icon.ps1 和 tests/smoke.ps1。
6. 涉及安装逻辑时运行 scripts/package.ps1 与 tests/installer.ps1。
7. 更新功能文档、CHANGELOG 和相关截图后提交 PR。

UI 变更请同时检查深浅主题、较小窗口、长中文名称、键盘焦点、空状态、运行状态和错误提示。截图应来自本地模拟数据。

## 编码与数据要求

- 前端保持原生 JavaScript，新增依赖前说明必要性与许可。
- C# 代码需兼容系统 .NET Framework 编译器，避免使用该编译器不支持的语法。
- 使用清晰的函数名，在协议或平台兼容点添加简短注释。
- 所有网络服务调用均需用户配置，不能把开发者密钥写进仓库。
- 测试使用本地模拟接口，常规 CI 不调用付费 API。
- 失败后不要自动重复提交可能计费的生图任务。
- 不清理用户输出，不把用户缓存或凭据加入分发包。
- 改变数据库结构需提供迁移和旧格式回归。
- 引入提示词、图片或字体需保留来源，并检查相应授权。

PowerShell 和 NSIS 文件的工作区编码为 UTF-8 BOM，行尾为 CRLF，Git 会按照 .gitattributes 正规化。JavaScript、CSS、HTML、Markdown 与 YAML 使用 UTF-8。

## 提交与验证信息

建议提交描述包含改动目标、验证命令和已知限制。UI 修改附上截图。协议修改应注明测试所用模拟响应及是否经过实际服务验证，切勿在 PR 中粘贴真实密钥。

发布由维护者按 docs/RELEASING.md 执行。普通贡献无需修改版本号。
