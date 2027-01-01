# Navigation Index

[![Version](https://img.shields.io/badge/Version-1.9.0-blue)](https://github.com/LceAn/Navigation_Index/releases/tag/v1.9.0)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Live Demo](https://img.shields.io/badge/demo-www.lcean.com-5e6ad2)](https://www.lcean.com)

[English](README.md) · 简体中文

**个人网站导航入口页。** 以暖纸白、灰绿与山水笔触呈现的个人数字花园：全高山水首屏、每日诗句、可配置的站点卡片。站点数据、分类与功能开关集中在 `src/cfg/config.js`，改配置即可换成自己的导航，无需改动布局代码。纯静态 HTML / CSS / JavaScript，无需构建，支持中文与英文原地切换。

在线预览：[https://www.lcean.com](https://www.lcean.com)。[项目展厅](https://projects.lcean.com/)独立部署在 Cloudflare Pages，源码位于 `projects/`。双语产品介绍、目录生成、离线预览与维护台的更新方式见[产品站维护指南](scripts/README.gallery.md)。

## 从任务找项目

在[展厅源码](projects/index.html)中搜索 `MCP 迁移`、`Flask --json` 或 `Cron 重叠`。搜索支持多词和中英文混合。带版本说明的项目会指向与示例对应的发布标签。离线预览用 `node scripts/build-products.mjs --preview ../gallery-review` 生成到新目录，再打开其中的 `index.html`。

[公开 JSON 目录](projects/catalog.json)和详情页使用同一份来源。可以按仓库名核对用途、社区分支的上游和已标注的版本。更新方法见 [AI 协作指南](AGENTS.md)。

## 预览

桌面端：

![桌面端预览](https://github.com/user-attachments/assets/5bd0b4cb-1c81-4d21-88d6-2223de6a6526)

移动端：

![移动端预览](https://github.com/user-attachments/assets/4518165b-347f-407b-be0b-f48153b49937)

夜间模式：

![夜间模式预览](https://github.com/user-attachments/assets/10d05248-0709-4aa7-a09c-6283603884fe)

## 功能特性

- 中英双语：中文与英文原地切换，无需刷新页面；自动识别浏览器语言，可用 `?lang=zh` 或 `?lang=en` 强制指定，选择结果保存在 `localStorage`。
- 昼夜主题：一键切换并记住偏好，山水背景与整套配色随主题变化。
- 滚动展卷首屏：山水画随页面滚动柔和展开并可平滑回退；系统开启「减少动态效果」时自动跳过动画。
- 配置驱动卡片：16 个站点分为生活 / 开发 / 工具三类，可用 `featured` 标记精选；首尾各两张卡片加宽展示。
- 图片多级兜底：远程图片加载失败时回退到 `src/img/cards/` 下的本地副本，再失败则以六色渐变作为背景。
- 即时搜索与分类筛选：在卡片标题、描述、英文译名与 URL 中纯前端筛选。
- 可混合输入中英文关键词，如 `photo 旅行`。按 `/` 聚焦搜索，按 `Esc` 先清除搜索词，再按一次恢复全部分类。卡片可选填字符串数组 `keywords`，补充别名。
- 分享地址栏中的 `#directory?category=life&q=photo` 可还原筛选。`#about`、`#timeline` 和 `#more` 支持直达、前进、后退和刷新。搜索词只进入片段，复制完整链接时也会带上它。
- 氛围小组件：每日诗词（jinrishici API）、访问量统计（不蒜子）与访客 IP，均由 `config.features` 中的开关控制。
- 子页面与扩展：关于、时间线、更多三个子页面，独立的 404 页面，以及 `projects/` 中独立的项目展厅源码。

## 技术栈

| 层次 | 使用内容 |
| --- | --- |
| 标记 | HTML5，配合 `src/js/i18n.js` 轻量翻译层 |
| 样式 | 原生 CSS + CSS 自定义属性实现昼夜配色（`src/css/garden.css`、`src/css/redesign.css`），本地图标字体（`src/css/iconfont.css`） |
| 脚本 | 原生 JavaScript ES Module：`redesign.js`、`i18n.js`、`hero-intro.js`、`curtain.js`；无框架、无构建步骤 |
| 字体 | Google Fonts（Inter、Noto Serif SC）及 `src/ttf/` 内置字体 |
| 测试 | Node.js 内置测试运行器 |

## 项目结构

```
Navigation_Index/
├── index.html              # 主页面
├── 404.html                # 404 页面
├── src/
│   ├── cfg/
│   │   ├── config.js       # 主配置文件（改这个）
│   │   └── CONFIG.md       # 配置说明
│   ├── css/                # 样式与图标字体
│   ├── js/                 # 前端模块（redesign.js、i18n.js、curtain.js 等）
│   ├── b_html/             # 子页面：关于、时间线、更多
│   ├── img/                # 图片与卡片封面
│   └── ttf/                # 内置字体
├── projects/               # 项目展厅静态站点（Cloudflare Pages）
├── scripts/                # 展厅维护脚本
├── tests/                  # Node 测试套件
├── Zd/                     # 独立的额外页面
├── CHANGELOG.md
├── ROADMAP.md
└── LICENSE
```

## 快速开始

页面使用 ES Module，请通过 HTTP 服务访问，不要直接从文件系统打开 `index.html`。

```bash
git clone https://github.com/LceAn/Navigation_Index.git
cd Navigation_Index
python3 -m http.server 8000
```

打开 `http://localhost:8000`。任意静态文件服务器均可。

### GitHub Pages

1. Fork 本仓库（或推送到自己的 GitHub 仓库）。
2. 进入 **Settings** → **Pages**，将 **Source** 设为 **Deploy from a branch**。
3. 选择 `main` 分支和 `/`（根目录）后保存。
4. 站点发布在 `https://yourusername.github.io/Navigation_Index`。

### Docker

```bash
docker run -d -p 80:80 -v "$(pwd):/usr/share/nginx/html:ro" nginx:alpine
```

打开 `http://localhost`。仓库根目录以只读方式挂载；修改文件后重启容器即可。

## 配置

所有配置都在 `src/cfg/config.js`，修改保存后刷新页面即可生效。完整字段说明见 [src/cfg/CONFIG.md](src/cfg/CONFIG.md)。

### `site`

| 字段 | 作用 |
| --- | --- |
| `title` | 浏览器标签页标题与品牌名 |
| `description` | 用于 SEO 与社交预览的页面描述 |
| `author` | 作者名 |
| `subtitle`、`welcome`、`intro` | 首屏标题、欢迎语与简短介绍 |
| `homepage` | 页脚链接的站点地址 |
| `beian` | 页脚显示的 ICP 备案号 |
| `copyright` | 页脚版权文字，年份自动补全 |
| `githubRepo` | 页脚链接与版本检测使用的 GitHub 仓库地址 |
| `version` | 关于页面显示的当前站点版本 |

### `features`

| 键 | 默认值 | 作用 |
| --- | --- | --- |
| `poetry` | `true` | 显示从 jinrishici API 获取的每日诗词 |
| `showIP` | `true` | 在页脚显示访客 IP |
| `visitorCount` | `true` | 在页脚显示不蒜子访问量统计 |

`config.features` 中仍保留 `sakura` 与 `scanLight` 两个历史兼容键；当前页面不加载这两项特效。

### `weblists`

`weblists` 中每个条目对应一张卡片。`url`、`title`、`description` 显示在卡片上；`img_url` 是封面图片，`alt` 是其替代文本；`span` 是左上角的小标签；`category` 取 `life`、`dev`、`tools` 之一；`featured: true` 会加上精选标记。向数组中追加对象即可新增卡片。

```javascript
weblists: [
    {
        url: 'https://example.com',
        alt: '示例站点',
        img_url: 'https://example.com/thumb.webp',
        span: 'Tools',
        title: '示例站点',
        description: '简短描述',
        category: 'tools',
        featured: false,
    },
]
```

`sidebarButtons` 定义右下角的悬浮按钮（`scrollToTop` 回到顶部，或带 `href` 的 `goToLink` 打开链接）；`websites` 存放 `Zd/` 下独立页面读取的共享条目。

## 测试

```bash
node --test tests/*.test.mjs
node scripts/build-products.mjs --check
```

测试覆盖配置与卡片数据、本地资源引用、双语词典、展卷与首屏动画计算，以及本 README 的版本徽章与发布标签是否一致。

## 浏览器支持

| 浏览器 | 支持情况 |
| --- | --- |
| Chrome、Edge（桌面端与 Android） | 支持 |
| Firefox（桌面端） | 支持 |
| Safari（macOS 与 iOS） | 支持 |

## 文档

- [CHANGELOG.md](CHANGELOG.md) — 版本更新记录
- [ROADMAP.md](ROADMAP.md) — 后续内容与工程计划
- [src/cfg/CONFIG.md](src/cfg/CONFIG.md) — 配置字段说明
- [LICENSE](LICENSE) — MIT 许可证全文

## 许可证

MIT — 详见 [LICENSE](LICENSE)。

## 贡献

欢迎提交 Issue 和 Pull Request。涉及界面的改动请附截图。

## 联系

- GitHub：[@LceAn](https://github.com/LceAn)
- 博客：https://ae.lcean.com/
- 站点：https://www.lcean.com/
