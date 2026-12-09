# 刘玉玲 · 个人网站

面向求职的个人作品集网站。博物馆硕士在读，方向是内容运营与 AI 产品。

## 快速开始

纯静态站点，没有构建步骤、没有依赖、没有包管理器。

```bash
# 方式一：直接双击 index.html

# 方式二：本地起个静态服务器（推荐，避免 file:// 下的一些限制）
python3 -m http.server 8000
# 然后打开 http://localhost:8000
```

部署：把整个目录传到任意静态托管（GitHub Pages / Vercel / Netlify / 对象存储）即可，无需配置。

## 目录结构

```
index.html            页面骨架（各区块的 DOM 结构）
assets/
  content.js          ★ 内容层：所有文字、链接、图片路径
  style.css           样式层
  main.js             交互层
  resume.pdf          简历
  img/                图片资源（全部 WebP）
```

## 改内容只动一个文件

**`assets/content.js`** 是唯一的内容来源。页面上的所有文案、项目、经历、技能、联系方式都从这里读取，改完刷新即生效，不需要碰 HTML。

```js
window.SITE = {
  profile: { name, nickname, greeting, opening, about, facts, interests,
             keywords,   // 首屏逐个弹出的关键词
             mbti,       // MBTI 人格卡
             zodiac },   // 星座卡
  projects:  [ ... ],    // 作品区卡片 + 详情弹层
  gallery:   [ ... ],    // 影像画廊
  timeline:  [ ... ],    // 经历时间轴
  skills:    [ ... ],    // 技能标签
  contact:   { ... },    // 联系方式与社交链接
  assistant: { ... }     // AI 小助手问答
};
```

### 常见修改

| 想改什么 | 改哪里 |
|---|---|
| 首屏问候语 / 开场白 | `profile.greeting`、`profile.opening` |
| 首屏关键词 | `profile.keywords`（前 3 个带 `is-hot` 高亮，见下） |
| 换头像 | `profile.avatar` 指向 `assets/img/` 下的图片 |
| 新增 / 改项目 | `projects` 数组，字段见下方说明 |
| 改经历 | `timeline` 数组 |
| 改技能 | `skills` 数组，按 `group` 分组 |
| 换邮箱 | `contact.email` |
| 补社交链接 | `contact.links`，`url` 留空则显示「待补充」 |
| 改人格卡文字 | `profile.mbti` 的 `code` / `cardTitle` / `eyebrow` / `cardFoot` / `traits` |
| 改人格卡要点 | `profile.mbti.points`（左栏「雷厉风行」等） |
| 加小助手问答 | `assistant.qa`，`keys` 是匹配关键词，`answer` 是回答 |

### 项目字段

```js
{
  no: "04",                    // 卡片编号
  title: "项目名",
  kind: "产品改版 / 交互设计",   // 分类，显示在标题上方
  year: "2026",
  role: "独立开发",
  cover: "assets/img/xxx.webp", // 封面图，16:10 裁切
  url: "https://...",          // 留空则不显示外链按钮
  urlLabel: "查看演示",
  summary: "卡片上的一句话简介",
  detail: "弹层里的详细说明",
  highlights: ["要点 1", "要点 2"],
  tech: ["标签 1", "标签 2"],
  metrics: [{ value: "35", label: "覆盖同学" }]
}
```

卡片配色按数组顺序自动循环（金 / 薄荷 / 珊瑚），加第 4 个项目会回到金色。

### 首屏关键词高亮

`main.js` 里硬编码了高亮词：

```js
var hot = ["博物馆", "运营", "AI 产品"];
```

想换高亮项，改这一行即可（没命中就是普通描边样式）。

## 设计约定

**配色**（CSS 变量，定义在 `style.css` 顶部 `:root`）

| 变量 | 用途 |
|---|---|
| `--night-800` `#070b14` | 主背景 |
| `--paper` `#eef2f8` | 主文字 |
| `--ink-2` / `--ink-3` | 次级文字 |
| `--gold` `#f3c969` | 主强调色 |
| `--amber` `#f6b352` | 载入进度 / 高亮 |
| `--hair` | 描边线条 |

**字体**：标题用宋体（`--serif`），正文用苹方（`--sans`），标签和编号用等宽（`--mono`）。都是系统字体栈，没有外部字体请求。

**章节编号**：01 作品 → 02 影像 → 03 关于我 → 04 人格 → 05 经历 → 06 技能 → 07 联系。新增章节时，`.sec-idx` 里的序号要手动同步。

**人格卡（`#mbtiArt`）是 CSS 绘制的，不是图片**：配色全部取自上面的 CSS 变量，
文字来自 `profile.mbti`（`code` / `cardTitle` / `eyebrow` / `traits` / `cardFoot`）。
改样式只需改 `style.css` 里的 `.mbti-art` 与 `.pc-*` 规则；想整张隐藏，把
`profile.mbti.card` 设为 `false`。

## 交互说明

| 功能 | 实现 |
|---|---|
| 前置入口页 | 全屏「刘玉玲 · 点击进入」，点击后解锁背景音乐并进入载入动画 |
| 载入动画 | 行走的小人走向前方的星星 + 百分比数字；越走越快，到 80% 进入加速态，冲线时化作星光淡出 |
| 封面 | 背景图缓慢漂移，标题逐字入场，关键词逐个弹出 |
| 进入站点 | 点「欢迎来到我的世界」或滚动；封面淡出后显示导航 |
| 导航高亮 | IntersectionObserver 监听各区块 |
| 项目详情 | 弹层，支持左右切换、键盘方向键 / Esc |
| 图片预览 | 灯箱，Esc 关闭 |
| AI 小助手 | 右下角，脚本关键词匹配，**不是真实大模型** |
| 人格小剧场 | 4 段配音对话（高冷 / 傲娇 / 暴怒 / 靠谱），点击推进 |
| 载入配色 | 页脚按钮切换「夜色 / 粉」，存在 localStorage（当前载入层固定为夜色） |

### URL 参数

| 参数 | 作用 |
|---|---|
| `?freeze=50` | 载入进度停在 50%，用于检查载入动画 |
| `?noloader=1` | 跳过载入动画 |

## 图片规范

- 格式统一 WebP，质量 72–86
- 入口页 / 载入层背景 `loader-bg.webp`，已在 `<head>` 里 preload
- 项目封面按 16:10 显示，建议 1280×800
- 画廊按 4:5 裁切，竖图效果最好
- 压图：`cwebp input.png -o output.webp -q 80`

## 响应式断点

| 宽度 | 变化 |
|---|---|
| > 1400px | 显示右侧章节指示点 |
| ≤ 980px | 导航收成汉堡菜单 |
| ≤ 900px | 项目卡片、MBTI、星座改单栏 |
| ≤ 720px | 首屏关键词云收紧 |
| ≤ 560px | 关于我信息卡改 2 列 |

## 无障碍

- 语义标签 + `aria-label` / `aria-hidden` / `aria-live`
- 键盘可达：Tab 聚焦，Esc 关闭弹层，方向键切换项目
- `:focus-visible` 统一金色描边
- 支持 `prefers-reduced-motion`：开启后跳过所有动画

## 待补充

- [ ] R史小记小程序如果有截图，可替换当前的占位封面
- [ ] 部署后把 `<head>` 里的 `og:image` 改成绝对地址
- [ ] 部署后补 `<link rel="canonical">`

## 隐私说明

页面只公开邮箱；电话、微信、小红书等私域联系方式不在页面与 `content.js` 中。
`assets/resume.pdf` 已抹去手机号，仅保留邮箱。

如需再次添加联系方式，改 `contact.links` 数组即可（每项 `{ label, url, handle }`，
`url` 留空则显示「待补充」）。请注意：页面内容与 PDF 都是公开可访问的，
搜索引擎也可能收录，添加前请确认该信息适合公开。
