# 第三方组件与素材说明

## Microsoft Edge WebView2

桌面界面使用 Microsoft Edge WebView2。构建固定使用 Microsoft.Web.WebView2 1.0.2903.40，NuGet 包在解压前校验 SHA-256。运行时使用 Evergreen WebView2，版本由微软维护。

WebView2 SDK 许可及声明保存在 [WEBVIEW2-LICENSE.txt](docs/WEBVIEW2-LICENSE.txt) 与 [WEBVIEW2-NOTICE.txt](docs/WEBVIEW2-NOTICE.txt)。发布包根目录也附带这两个文件。

安装程序附带微软官方 Evergreen Bootstrapper，仅在用户选择安装运行时且未检测到已有运行时时执行。打包脚本验证其 Authenticode 签名及微软发布者。微软组件按各自条款提供。

## GPT-Image2-Skill

提示词图库、部分创作工具流程及预览素材来自 [wuyoscar/GPT-Image2-Skill](https://github.com/wuyoscar/GPT-Image2-Skill)。图库中文内容经过整理，原文及来源链接可在应用内查看。相关声明保存在 src/ui/scripts/gallery.js。

原项目采用 MIT 许可。

> Copyright (c) 2026 Wuyoscar

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

图库中的人物、商标、参考照片等仍可能涉及其权利人的权益。样图用于展示提示词效果，实际使用时请核对素材和输出的授权范围，不能仅凭软件许可推定对第三方形象的使用授权。

## 应用图标与内置示例

图合图标由内置 AI 图像工具生成。源图及提示词见 assets/branding。通用版的兔子、小熊和示例底图由本项目代码绘制，用于离线排版演示。

当前仓库与通用版安装包均不包含证书自用版的用户照片、固定角色素材、证书成品、API 密钥或本地数据库。

## NSIS

Windows 安装程序由 NSIS 3.11 生成。构建工具从官方 SourceForge 发布 ZIP 获取，并在解压前校验 SHA-256。NSIS 工具本体不纳入本仓库，生成安装包所含 NSIS 运行代码适用其对应许可。请参阅 [NSIS 许可说明](https://nsis.sourceforge.io/License)。
