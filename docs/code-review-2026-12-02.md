# 代码审查报告 — 2026-12-02

> 审查范围：src 全部 41 个源文件（组件/页面/composables/数据模块）、scripts 全部脚本（admin.mjs / deploy.ps1 / rollback.ps1 / remote-publish.sh / gen-feed.mjs）、工程配置（vite.config.ts / tsconfig.json / package.json / .gitignore / index.html）。
> 审查时 git 状态：main 与 origin/main 同步，工作区干净。
> 严重程度分级：🔴 严重（功能失效 / 安全） · 🟡 中等 · ⚪ 轻微。

---

## 总览

| 级别 | 数量 | 代表问题 |
|---|---|---|
| 🔴 严重 | 4 | 搜索索引永不生效、标签筛选死链、管理面板无真实认证、快照先删后解压 |
| 🟡 中等 | 10 | fetch 硬编码路径、vue shim 削弱类型检查、onclick 注入、sitemap 格式等 |
| ⚪ 轻微 | 20+ | 未清理定时器、魔法数字、.gitignore 遗漏等 |

**总体评价**：工程质量较高。XSS 防护到位（无 v-html、markdown 构建期转义、href 白名单）、事件监听清理完整无内存泄漏、部署脚本对 PS5.1/硬链接的坑处理专业。主要风险集中在：搜索功能的一个响应性 bug、管理面板的认证模型、部署备份的原子性。

---

## 🔴 严重

### S1. 远程搜索索引永不生效（非响应式变量用于 computed）

- 文件：`src/components/SearchModal.vue:28,36,60`
- `remoteIndex` 是模块级普通 `let`，赋值不触发 computed 缓存失效。时序：用户打开弹窗 → fetch 发出 → 用户在 fetch 完成前输入任意字符 → `entries` 被求值并缓存为 `localEntries`（正文全为空）→ 此后整个会话远程索引（含正文搜索）永远不被使用。慢网络下几乎必现，`search-index.json` 的正文搜索形同虚设。

```ts
let remoteIndex: SearchEntry[] | null = null        // 普通 let，非 ref
const entries = computed(() => remoteIndex ?? localEntries.value)
remoteIndex = (await res.json()) as SearchEntry[]   // 赋值不会触发任何更新
```

- 修复：改为 `shallowRef`（**本次已修复**）。

### S2. TagsPage 标签链接指向未实现筛选的路由

- 文件：`src/pages/TagsPage.vue:34`
- 标签链接指向 `/blog?tag=...`，但 `/blog` 对应的 `LatestView.vue` 完全不读取 `route.query.tag`，点击后跳到"最新文章"页，筛选参数被静默丢弃。对比 `ArchivePage.vue:10` 是正确实现。

```html
<RouterLink :to="`/blog?tag=${encodeURIComponent(group.tag)}`">#{{ group.tag }}</RouterLink>
```

- 修复：改指 `/archives?tag=...`（**本次已修复**）。

### S3. 管理面板无真实认证，X-Admin 头可被任意非浏览器客户端伪造

- 文件：`scripts/admin.mjs:330-331, 892-895`
- `X-Admin: 1` 只是 CSRF 防护（浏览器跨站无法携带自定义头），不是认证。面板监听 Tailscale 地址（:36），tailnet 内任何设备或本机任意进程直接带 `X-Admin: 1` 即可完成增删改（含删除文章文件）。

```js
if (MUTATING_METHODS.has(method) && req.headers[ADMIN_HEADER] !== '1') {
  sendJson(res, 403, { error: '缺少 X-Admin 请求头' })
```

- 修复：新增 `ADMIN_TOKEN` 环境变量共享令牌，写操作额外校验 token（timingSafeEqual 防时序侧信道），面板前端自动携带（**本次已修复**）。

### S4. 内容快照先 rm -rf 服务器目录再解压，解压失败即摧毁云端唯一备份

- 文件：`scripts/deploy.ps1:210`
- `/home/ubuntu/blog-src` 被设计为防丢稿云端备份（README.md:6），但旧命令在解压前就删掉 posts/showcases；tgz 损坏/解压失败时备份先毁、新快照未落盘。posts 不入 git（.gitignore:7），此时本地磁盘是唯一副本。

```powershell
"mkdir -p $remoteSrc && rm -rf $remoteSrc/posts $remoteSrc/showcases && tar -xzf /tmp/my-web-src.tgz -C $remoteSrc ..."
```

- 修复：先解压到 `blog-src.new` 临时目录，成功后原子替换（**本次已修复**）。

---

## 🟡 中等

### M1. fetch 硬编码根路径，与 vite base 配置冲突

- 文件：`src/components/SearchModal.vue:57`
- `fetch('/search-index.json')` 与 `vite.config.ts:7-8` 注释中"部署到 GitHub Pages 子路径时改 base"的规划冲突：一旦改 base 即 404，静默退化为本地索引且无报错。建议改为 `` fetch(`${import.meta.env.BASE_URL}search-index.json`) ``。

### M2. `*.vue` shim 削弱 vue-tsc 类型检查

- 文件：`src/env.d.ts:3-7`
- 手写 shim 使所有组件导入退化为 `DefineComponent<{}, {}, any>`，props 类型检查全部失效，`npm run typecheck` 名存实亡。使用 vue-tsc 时应删除该 shim。

### M3. 路由切换无页面标题更新

- 全站无 `document.title` / `useHead`；`index.html:7` 固定 `<title>我的小站</title>`。浏览器历史、分享卡片、搜索引擎看到的都是同一标题。建议路由后置钩子按页面/文章更新。

### M4. scrollBehavior 丢失后退位置、query 变化强制回顶

- 文件：`src/router/index.ts:16`
- `scrollBehavior: () => ({ top: 0 })` 使浏览器前进/后退也回顶（丢弃 savedPosition），`/archives?tag=a → ?tag=b` 这类纯 query 切换同样滚顶。建议 `savedPosition ?? (to.hash ? { el: to.hash } : { top: 0 })`。

### M5. 面板 onclick 拼 slug 可注入 JS

- 文件：`scripts/admin.mjs:597-598、725-726`
- slug 源自磁盘文件名（:199/:221，不做 SLUG_RE 校验），`esc`（:541-549）不转义反斜杠且 `'`→`&#39;` 会被 HTML 属性解码还原后进入 JS 上下文。文件名含 `\` 或 `'` 的手工放置 md 文件可逃逸字符串执行任意 JS。建议 data-slug + 事件委托或 JSON.stringify。

### M6. sitemap lastmod 格式不符合协议；非法日期产出 Invalid Date

- 文件：`scripts/gen-feed.mjs:151、99-102`
- sitemap 协议要求 W3C Datetime（ISO 8601），当前输出 RFC 822 格式（`Tue, 02 Dec 2026 ...`），搜索引擎可能忽略。
- frontmatter date 为自由文本，`2026/11/02` 类输入产出 `Invalid Date` 写进 XML，整份 feed.xml 非法。建议 isNaN 时回退并 console.warn。

### M7. git 闸门 fetch 失败仅警告不拦截

- 文件：`scripts/deploy.ps1:48-51`
- 该闸门存在的唯一目的就是防"旧代码覆盖另一终端已部署的新版本"（AGENTS.md:27 记载真实事故），但网络抖动即完全失效且继续静默走完全程。建议至少交互确认或提供 `-Force` 显式跳过。

### M8. 全部 markdown 原文 eager 打进主包

- 文件：`src/posts.ts:25`、`src/showcases.ts:24`
- 正文编译产物已懒加载（好），但 md 原文以 `eager: true` 的 `?raw` glob 打进主 bundle——正文实际存在三份（raw 原文、编译 chunk、search-index.json）。文章量增长后首包线性膨胀。建议改为构建期生成元数据 JSON。

### M9. projects.json 将内网 IP 发布到公网站点

- 文件：`src/projects.json:23`
- `"demo": "http://100.66.247.91/"` 把 tailnet 内网 IP 随构建产物发布到公网（IP 属 Tailscale CGNAT 段，公网不可直接路由，实际风险有限）。建议 demo 留空或改公网域名。

### M10. 并发部署无互斥

- 文件：`scripts/deploy.ps1:167/203-212`、`scripts/remote-publish.sh:120-122`
- 发布名按秒生成，并发部署时快照互相覆盖、release 清理互相踩踏。单人使用概率低，建议服务器端 flock 或文档注明不要并行 deploy。

---

## ⚪ 轻微

### 前端（src）

1. **`SearchModal.vue:40-47` 弹窗首次打开聚焦失效** — `open.value = true` 后 DOM 未 patch 即调用 `focus()`，ref 尚未绑定，每次打开空跳。需 `await nextTick()`。（本次修复 S1 时一并修复）
2. **`SearchModal.vue:71-93` 焦点不在输入框时 Esc 无法关闭** — Escape 只挂在 `<input @keydown>`，应加进全局 keydown。
3. **`SearchModal.vue:165` 缺 aria-modal / 焦点陷阱** — Tab 可逃逸到下层页面；结果列表无 listbox 语义；关闭后焦点不归还触发按钮。
4. **`ReaderSidebar.vue:77-80` 移动端抽屉** — 无 role="dialog"、无 scroll lock、焦点可进入遮罩内容。
5. **`GiscusComment.vue:45` 评论区主题跟随系统** — 站内手动切深色时出现"深色站点+白色评论区"，giscus 支持 postMessage 动态换主题。
6. **`useMarkdownBody.ts:86` copy-btn setTimeout 未清理** — 组件卸载后仍触发；快速连续复制时旧定时器提前重置新文案。
7. **`useMarkdownBody.ts:178,187-189` MutationObserver 全量重复扫描** — 一次导航最多触发 3 次 refresh × 3 个 nextTick 全 DOM 扫描，可合并去抖。
8. **`useMarkdownBody.ts:26` 全局 `document.querySelector('.markdown-body')` 取 TOC 根** — 明明已有 contentTemplate ref 作为根，未来页面出现第二个 .markdown-body 就会选错。
9. **`useMarkdownBody.ts:97-111` 光箱 overlay 常驻 body 不回收** — 单例常驻属常见取舍，SPA 生命周期内无累积，仅提示知晓。
10. **`markdown-meta.ts:60-66` frontmatter 解析器对含方括号的值误判为数组** — `summary: "[译] 深入 Vue [2026 版]"` 被当数组切分；且与 admin.mjs/gen-feed.mjs 三处手工同步，维护面大。
11. **`PostsPage 相关` "上一篇/下一篇"语义与手动排序冲突** — `PostPage.vue:13-14`，posts 顺序由 post-order.json 手动清单优先，导航方向不总等于时间方向。
12. **`ReaderSidebar.vue:46-56` 与 `LatestView.vue:16-25` 重复实现"最新内容"判定**；**`posts.ts:34-44` 与 `showcases.ts:28-38` 排序函数整段复制** — 提取共享工具函数。
13. **事件名魔法字符串** — `SiteHeader.vue:8,13` dispatch 与 `SearchModal.vue:154`、`ReaderSidebar.vue:33` 监听之间裸字符串松耦合，拼错静默失效。建议集中导出常量。
14. **`posts.ts:48` glob key 偏移时 `?? ''` 静默产出空元数据** — 可加 dev 期 warn。
15. **CSS 细节**（main.css）— `:652` TOC 魔法数字 380 与容器宽耦合；`:836` 日期 opacity 0.75 叠加 muted 后小字号对比度跌破 WCAG AA；`:1107` `--hover` 与 `--fg` 色值几乎相同语义误用；两个移动端断点（560/640px）职责分散。
16. **`ThemeToggle.vue:11-16` title/aria-label/sr-only 三处重复**；`AboutPage.vue:12` v-for 索引 key（静态列表，影响可忽略）；`ProjectGrid.vue:13` projects.json 重名会 key 冲突。
17. **`SiteHeader.vue:20` 品牌文案带 "---" 尾巴** — 疑似调试残留，读屏会读出。
18. **`index.html:12` 与 `useTheme.ts:5` 主题判定双实现** — 防闪烁内联脚本必须保留，但 key 名与判定逻辑需注释互指防漂移。

### 脚本与工程（scripts / config）

19. **`.gitignore` 遗漏** — 缺 `.env*`（`*.local` 仅覆盖 .env.local）、Thumbs.db、desktop.ini、`*.log`、`.vscode/ .idea/`；另建议注释点明 showcases/*.md 有意入库。
20. **`admin.mjs:950-956、1012-1018` PUT 改名非原子** — 先写新再删旧，中途失败留重复文件。
21. **`admin.mjs:375-376` 413 后不消费剩余流** — 超大请求剩余字节悬挂连接（Node 默认超时兜底）。
22. **`admin.mjs:916` POST slug 大写静默转小写** — 与 400 文案不一致。
23. **`remote-publish.sh:13` 缺 `-o pipefail`** — init 的 `tar | tar`（:38-39）上游失败被掩盖，可能产出不完整 base。
24. **`remote-publish.sh:81-115` publish 中断残留半成品 release** — 占用保留名额且可被 rollback 选为目标。建议失败路径清理。
25. **`remote-publish.sh:130` rollback 版本清单重复含 base** — 行为碰巧正确，属冗余写法。
26. **`remote-publish.sh:102` trash 落位名 `tr / _` 碰撞** — `a/b.md` 与 `a_b.md` 同名顶替，理论性问题。
27. **`deploy.ps1:70` / `remote-publish.sh:63` 清单解析不支持含空格文件名** — 手工放文件即破坏增量 diff。
28. **`deploy.ps1:64-65` remoteSrc 缺失时报错误导为 ssh-agent 问题**。
29. **`deploy.ps1:216-219` 验证失败时机文案** — 第 6 步验证时发布已完成，throw 易误读为部署失败。
30. **`package.json`** — 无 engines 字段；无 lint/test（AGENTS.md:10 已声明属有意取舍）。
31. **`tsconfig.json:15`** — `"src/**/*.d.ts"` 被 `"src/**/*.ts"` 包含，冗余。
32. **`index.html:8-19` 内联脚本需 CSP unsafe-inline** — AGENTS.md:31 已记录的已知取舍。

---

## ✅ 设计良好处（对照）

- **XSS 总体防护到位**：无 v-html；markdown 经 unplugin-vue-markdown 构建期编译（markdown-it 默认转义原始 HTML）；运行时 DOM 操作全走 createElement/textContent；所有动态 `:href` 过 `httpUrlOrEmpty`（markdown-meta.ts:83-94）与 `isSafeLink`（site.ts:19-26）白名单，`javascript:` 协议被拦截。
- **无内存泄漏**：所有 window.addEventListener 在 onUnmounted/onBeforeUnmount 成对移除；MutationObserver、rAF 均有清理。
- **deploy.ps1**：每个原生命令后检查 `$LASTEXITCODE` 失败即 throw；CRLF 字节级归一化、无 BOM 清单生成处理了 PS5.1/autocrlf 真实坑；位置探针校验响应内容而非状态码，规避 SPA fallback 误判。
- **remote-publish.sh**：cp -al 硬链接 + 清单 diff + ln -sfn 原子切换 + .trash 延迟删除 + "same file" 硬链接坑处理正确。
- **admin.mjs 路径遍历防护完整**：SLUG_RE 白名单 + path.dirname 双重校验（:138-145）+ decodeSlug 畸形编码 400（:152-159）。
- **正文组件懒加载分 chunk** 做得好；列表规模小，无需虚拟化。

---

## 修复记录（本次已修 4 条严重 + 1 条顺手项）

| 问题 | 文件 | 修复方式 | 验证 |
|---|---|---|---|
| S1 搜索索引失效 | SearchModal.vue | remoteIndex 改 shallowRef | typecheck 通过 |
| S2 标签死链 | TagsPage.vue | 链接改指 /archives?tag= | typecheck 通过 |
| S1 顺手项：弹窗聚焦 | SearchModal.vue | focus 前 await nextTick() | typecheck 通过 |
| S3 面板认证 | admin.mjs | ADMIN_TOKEN + timingSafeEqual | curl 冒烟测试：无令牌/错令牌 403、正确令牌 200、缺 CSRF 头 403 ✓ |
| S4 快照原子替换 | deploy.ps1 | 解压到 blog-src.new 后原子替换 | 下次部署生效 |

**S3 使用说明**：启动管理面板前设置 `ADMIN_TOKEN` 环境变量（如 PowerShell：`$env:ADMIN_TOKEN='你的长随机串'`）。未设置时面板拒绝所有写操作并打印警告。浏览器打开面板会提示输入一次 token，存 localStorage 后自动携带。
