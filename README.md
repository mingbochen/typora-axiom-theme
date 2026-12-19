# Axiom

一款适合写中文长文和技术笔记的 Typora 浅色主题。白纸、墨色字，一点日光黄。

[下载 1.1 预览版](https://github.com/mingbochen/typora-axiom-theme/releases/tag/v1.1.0-preview)　·　[1.0 稳定版](https://github.com/mingbochen/typora-axiom-theme/releases/tag/v1.0.0)　·　[Typora 主题展廊](https://theme.typora.io/theme/Axiom/)

![灯塔以西。宋体标题、海岸版画、中文正文和细黄线引用](docs/images/browser-preview.png)

*《灯塔以西》* 是一篇[可编辑的短文](examples/west-of-the-light.md)。海边的插画来自文中的本地图片，平时打开自己的笔记，页面仍是白色的。

## 写作与阅读

一级、二级标题和引文使用本机衬线字体，正文保留系统无衬线字体。默认 16px 字号、28px 行高，宽屏下每行约 50 个汉字。打开侧栏后，页边距随可用空间收窄。

代码块也从 16px 起排。数字在表格里等宽对齐，长公式可以在自己的区域内横向滚动。侧栏的黄线标出当前标签，选区和搜索结果各有不同的底色。

![一条请求的 KV Cache。中英文标题、Python 代码、右对齐数值表格和提示框](docs/images/technical-preview.png)

[技术笔记](examples/showcase.md) 还包括公式、Mermaid 图和嵌套任务列表。两张图都由浏览器使用 **1.1 预览版** CSS 和随包 Markdown 排版生成。代码着色由示例工具模拟，Typora 编辑器的实际效果受本机字体和偏好设置影响。

## 安装

1. 从[发行页](https://github.com/mingbochen/typora-axiom-theme/releases)下载 `axiom.css`。想看完整样例可下载 ZIP，解压时保留 `examples/assets` 目录。
2. 在 Typora 选择 **偏好设置 → 外观 → 打开主题文件夹**，复制 `axiom.css` 到该目录。
3. 重启 Typora，在 **主题** 菜单选择 **Axiom**。

Windows 也可以在解压后的 `axiom` 目录运行 `pwsh -File scripts/install.ps1`。脚本会在覆盖同名主题前创建带时间戳的备份。需要回退时，换回备份或 [1.0.0 的 CSS](https://github.com/mingbochen/typora-axiom-theme/releases/download/v1.0.0/axiom.css)。

## 字体与自定义

样张里的中文标题用了思源宋体，英文标题用了 Source Serif 4。主题依次选用本机已有的字体，离线可用，无需下载字体或安装插件。字号可直接在 Typora 里调节。

喜欢全篇用系统无衬线字体，可以在主题文件夹创建或编辑 `axiom.user.css`，写入下面的规则。以后更新主题时保留这个文件即可。

```css
:root {
    --axiom-display-font: var(--axiom-ui-font);
}
```

更多选项见[自定义示例](examples/customization.user.css)，包括引文字体、代码字体、列宽、行距和颜色。

## English

Axiom is a light, offline Typora theme for Chinese and English writing. The 1.1 preview pairs serif headings with system body text, a warm sidebar and a yellow accent. Both images above are browser renderings of the included Markdown examples. The lighthouse is part of the sample document.

Download `axiom.css` from [Releases](https://github.com/mingbochen/typora-axiom-theme/releases). In Typora, choose **Preferences → Appearance → Open Theme Folder**, copy the CSS there, restart and select **Axiom**. The [stable release](https://github.com/mingbochen/typora-axiom-theme/releases/tag/v1.0.0) retains the original sans-serif headings.

## 验证与开发

已在 Windows 版 Typora 1.9.5 查看《灯塔以西》，检查了标题、插画、正文、引用、表格、代码块和键盘选区。1.1 的原生编辑与导出回归尚未全部完成。macOS 和 Linux 尚未实机验证。五种提示框需要支持该语法的 Typora 版本。

开发工具仅用于源码仓库。使用 Node.js 20+ 和 Python 3.10+，运行以下命令生成浏览器样张与安装包。

```sh
npm ci --ignore-scripts
npx playwright install chromium
npm run check
npm run capture
npm run check:print
npm run check:export
npm run build
```

[视觉规格](docs/DESIGN.md)　·　[验证记录](docs/QA.md)　·　[发布说明](docs/PREVIEW_NOTES.md)　·　[改动历史](CHANGELOG.md)

Axiom 由社区独立开发，设计参考 [ChatGPT / Codex 浅色配置](reference/chatgpt-light.json)，与 OpenAI 和 Typora 无官方关联。主题和原创插画采用 [MIT 许可](LICENSE)。
