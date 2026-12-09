# 刘玉玲 · 个人网站

面向求职的个人作品集网站。中国人民大学历史学院博物馆硕士在读，求职方向：AI 产品、运营实习生。

**线上地址**：https://darcy666-ruc.github.io/rucliuyulingportfolio/

## 快速开始

纯静态站点，无构建、无依赖。

```bash
python3 -m http.server 8931
# 打开 http://127.0.0.1:8931/
```

## 目录结构

```
index.html            页面骨架（含防闪屏内联样式）
assets/
  content.js          ★ 内容层：所有文字、数据、图片/音频路径（改内容只动它）
  style.css           样式层
  main.js             交互层
  resume.pdf          简历
  img/                图片（全部渐进式 JPEG，兼容移动端）
  audio/
    bgm.m4a           背景音乐《稻香》（64kbps AAC，≈2.3MB）
    vn-1..4.m4a       人格小剧场四段克隆配音
```

## 页面流程

前置入口页（点击进入 = 用户手势解锁音乐）→ 加载动画（行走小人 + 星星 + 百分比，化星转场）→ 封面（哈喽哈喽 + 关键词弹出）→ 主页。

章节：01 作品 → 02 影像 → 03 关于我 → 04 人格与星座 → 05 经历 → 06 技能 → 07 联系。

## 特色功能

- **背景音乐**：流式边下边播（不等下载完）、rAF 音量淡入/结尾淡出循环、切后台回来无条件续播
- **人格小剧场**：四情绪状态（高冷/傲娇/暴怒/靠谱），各配专属立绘 + F5-TTS 克隆配音 + 关键词随台词逐个弹出；配音与立绘开场预加载；说话时 BGM 自动压低
- **霍兰德测评**：六维雷达图（SVG 实时绘制，左右标签朝内对齐防裁切）
- **MBTI 人格卡**：素材图直出（非 CSS 绘制）
- **简历预览**：电脑端页内弹层 iframe（懒加载），手机端整页打开（iframe 在手机上渲染不了 PDF）
- **AI 小助手**：关键词匹配脚本，非真实大模型

## 改内容速查

全部在 `assets/content.js`：

| 想改什么 | 改哪里 |
|---|---|
| 问候语 / 开场白 | `profile.greeting`、`profile.opening` |
| 作品 / 项目（含推文链接合集） | `projects` 数组 |
| 影像画廊 | `gallery` 数组 |
| 经历时间轴 | `timeline` 数组 |
| MBTI / 星座 / 霍兰德 | `profile.mbti` / `profile.zodiac` / `profile.holland` |
| 小剧场台词与关键词 | `profile.vn.states`（text/keywords/voice/img） |
| 联系信息 | `contact`（links 已置空：只公开邮箱） |
| 小助手问答 | `assistant.qa` |

**版本号纪律**：`index.html` 里 css/js 三个链接带 `?v=N`，每次改完 +1，否则浏览器吃旧缓存。

## 媒体规范（移动端保命）

- 图片：**只用渐进式 JPEG，禁用 webp**（微信内置浏览器/旧安卓不显示 webp）。宽度上限：背景 1260、卡片 900、立绘 800，质量 ~76
- 音频：AAC ≤ 64kbps（`afconvert -f m4af -d aac -b 64000`）
- 首屏防闪屏：关键样式内联在 `<head><style>` 里；转场先让下一层就位再淡出当前层

## 部署（GitHub Pages，国内网络）

脚本：`~/.hermes/scripts/deploy_pages.py`（纯 REST API，Contents 逐文件 PUT，sha 一致跳过，断网自动重试）

```bash
python3 ~/.hermes/scripts/deploy_pages.py <token> darcy666-ruc rucliuyulingportfolio
```

- Token 存于 `~/.hermes/cache/github-token.txt`（OAuth，撤销才失效）
- 授权刷新：GitHub 设备流（POST /login/device/code → 输码 → 轮询拿 token），github.com 网页端不稳时走 api.github.com
- 构建约 1-3 分钟生效，curl 轮询验证

## 隐私

页面只公开学校邮箱（2026100428@ruc.edu.cn）；电话、微信等私域联系方式不在页面中。
