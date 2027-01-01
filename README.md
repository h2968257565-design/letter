# 表白页

纯静态网页：`index.html` + `style.css` + `app.js` + `config.js`，没有框架、没有构建工具、不引用任何外部资源。
小狗、小猪都是内联 SVG 手绘的，页面里所有姿势（坐着、奔跑、拥抱）都由同一套部件拼成。
拥抱 5 秒之后，拥抱画面淡出、花束交叉淡入并播放开花动画（花束模块：`bouquet.css` + `bouquet.js`）。

## 目录

| 文件 | 作用 |
| --- | --- |
| `config.js` | **所有文案、称呼、音乐路径都在这里，以后只改这一个文件** |
| `index.html` | 页面结构、角色部件、分享卡片 meta |
| `style.css` | 样式与动画 |
| `app.js` | 流程：封面 → 情书 → 提问 → 拥抱 → 花束 |
| `bouquet.css` / `bouquet.js` | 花束模块（从 `../bouquet/` 原样复制，样式都限定在 `.lb` 下，别手改 `bouquet.js`） |
| `og-image.png` | 分享卡片图（300×300，小狗小猪抱在一起） |
| `bgm.mp3` | 背景音乐，**需要你自己放进来**；没有这个文件页面照常运行 |

## 怎么改 config.js

用记事本打开 `config.js`，改完保存即可。文案里的 `{name}` 会自动换成 `herName`。

| 项 | 含义 |
| --- | --- |
| `herName` | 她的称呼，默认"姐姐" |
| `pageTitle` / `shareDesc` | 标签页标题、分享卡片简介 |
| `coverLine` / `startButton` | 封面那句话、按钮文字 |
| `letterLines` | 情书，3~5 句，逐句打字出现 |
| `letterButton` | 情书写完后出现的按钮 |
| `question` / `questionHint` | 提问那句、下面的小提示 |
| `yesButton` / `noButton` | 两个按钮的文字 |
| `noLines` | "拒绝"每躲一次换一句 |
| `noMaxEscapes` | "拒绝"最多躲几次后消失（默认 7：躲 6 次，第 7 次碰到时消失） |
| `finalLine` | 抱在一起之后出现的最后一句 |
| `hugToBouquet` | 拥抱几秒之后交叉淡入花束（毫秒），默认 5000 |
| `music` / `musicVolume` | 音乐文件名、音量（0~1） |
| `typeSpeed` / `linePause` | 打字速度（毫秒/字）、句间停顿（毫秒） |

小提示：信纸点一下可以直接显示全部情书。

### 分享卡片要另外改 index.html

微信抓取分享卡片时不执行 JS，所以卡片标题、简介、图片读的是 `index.html` 头部的这几行，**不会跟着 config.js 变**：

```html
<title>有一句话想对你说</title>
<meta property="og:title" content="有一句话想对你说">
<meta property="og:description" content="我写了一封小小的信，想请你亲自打开看看。">
<meta property="og:image" content="og-image.png">
```

- 改了 `pageTitle` / `shareDesc`，请把 `<title>`、`og:title`、`og:description` 同步改成一样的。
- `og:image` 请在部署后换成图片的**绝对地址**，例如 `https://你的用户名.github.io/仓库名/og-image.png`。

## 怎么本地预览

直接双击 `index.html` 就能看。想用手机预览，在本目录运行：

```bash
python -m http.server 8000
```

然后手机和电脑连同一个 Wi-Fi，用手机浏览器打开 `http://电脑的IP:8000`。

## 怎么部署到 GitHub Pages

仓库已经 `git init` 好（分支 `main`），但**还没有提交、没有推送**，需要你自己来：

```bash
cd love-page
git add .
git commit -m "表白页"
git remote add origin https://github.com/你的用户名/仓库名.git
git push -u origin main
```

然后在 GitHub 网页上：

1. 打开仓库 → **Settings** → 左侧 **Pages**
2. **Build and deployment** → **Source** 选 **Deploy from a branch**
3. **Branch** 选 `main`，目录选 `/ (root)`，点 **Save**
4. 等 1~2 分钟，打开 `https://你的用户名.github.io/仓库名/`

## 发给她之前

1. 改好 `config.js` 的文案，放好 `bgm.mp3`（如果需要音乐）
2. 按上面改好 `index.html` 里的分享卡片，`og:image` 换成绝对地址
3. **用手机流量（不要用 Wi-Fi）打开一次正式链接**，确认能打开、声音正常
   —— `github.io` 在国内有时很慢甚至打不开，这一步不能省
4. iPhone 侧面静音键打开时，微信内置浏览器不会出声，这是系统限制

## 尺寸

整个目录约 350KB（不含音乐），没有外部请求。
