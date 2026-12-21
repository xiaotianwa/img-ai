# 版本发布流程

发布附件仅包含通用版。安装目录、用户资料目录和源代码仓库分离，禁止打包真实照片、角色素材、密钥或个人证书版。

## 版本与文档

1. 在 VERSION 设置三段版本号，例如 1.0.1。
2. 更新 CHANGELOG.md 与 docs/releases/v1.0.1.md。
3. 更新 README 中下载文件名和受影响功能，必要时替换截图。
4. 如需重新展示新功能引导，修改 onboarding.js 的 revision。

## 本地完整检查

在仓库根目录使用 Windows PowerShell 依次运行下面的脚本。每个脚本出错会终止，先解决错误再发布。

    powershell -ExecutionPolicy Bypass -File .\scripts\bootstrap-tools.ps1
    powershell -ExecutionPolicy Bypass -File .\scripts\test.ps1
    powershell -ExecutionPolicy Bypass -File .\build.ps1
    powershell -ExecutionPolicy Bypass -File .\tests\icon.ps1
    powershell -ExecutionPolicy Bypass -File .\tests\smoke.ps1
    powershell -ExecutionPolicy Bypass -File .\scripts\package.ps1 -SkipBuild
    powershell -ExecutionPolicy Bypass -File .\scripts\verify-release.ps1
    powershell -ExecutionPolicy Bypass -File .\tests\installer.ps1

installer.ps1 在 artifacts/installer-test 下安装并卸载当前版本，临时备份并恢复当前用户的应用注册项与快捷方式。它不删除实际用户资料。请先关闭已运行的图合。该测试目录已有产物时会停止，以便保留诊断现场。重新测试可在确认路径后将该目录归档到 artifacts 内的其他名称。

人工检查首次启动引导、空白默认页、模板空库、中文图库、深浅主题和较小窗口。实际服务商测试可能产生费用，只有在明确配置并授权时执行。常规测试与 CI 仅调用本地模拟服务。

## 附件与校验

artifacts/packages 应包含与当前 VERSION 一致的安装程序、便携 ZIP 和 SHA256SUMS.txt。正式包不包含 check.js、测试命令、用户数据库或私有密钥。

尚未配置代码签名，需在发布说明中保留未签名提示。以后引入签名时，在生成 SHA256SUMS 前签名，并在 CI 中安全配置签名服务，禁止将证书私钥提交仓库。

## GitHub 发布

先推送 main 并检查 Windows CI。确认通过后创建与 VERSION 一致的 v 前缀 tag，例如 v1.0.1，再推送该 tag。

    git tag -a v1.0.1 -m "图合 1.0.1"
    git push origin main
    git push origin v1.0.1

发布工作流会核对 tag 和 VERSION，重新测试、打包并创建 GitHub Release。Release 正文来自 docs/releases/v对应版本.md，附件包括安装包、便携包和哈希文件。失败时查看 Actions 日志，修复并通过 CI 后再发布。

不可使用强制推送覆盖已有公开发布 tag。已发布版本有缺陷时，撤回有问题的附件或标注说明，再以新补丁版本修复。

## 发布后核对

- Release 版本与应用、安装程序均一致。
- 三个附件可下载，文件名和 SHA-256 一致。
- 新用户安装可启动，现有数据升级后保留。
- README 图片与文档链接可打开。
- 不包含测试截图中的凭据、真实参考图和本机私有路径。
