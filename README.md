# veneraX-jm 漫画源索引

本仓库为 Venera 漫画阅读器提供漫画源索引文件 `index.json`，当前收录 3 个源（禁漫天堂经典版、禁漫天堂X 增强版、拷贝漫画），用于源的导入与版本检查。

仓库地址：<https://github.com/zerotwo1514/veneraX-jm>

## 免责声明

本仓库仅供个人学习与研究使用，所有漫画内容版权归原作者及原站点所有。

- 本仓库不托管任何漫画内容，仅提供漫画源脚本与索引
- 本仓库不对任何第三方网站、内容的版权纠纷承担责任
- 使用本仓库所产生的一切法律责任由使用者自行承担
- 请在法律允许的范围内使用，请勿用于商业用途
- 本项目不是 Venera 官方仓库，也不代表任何源站点的官方立场
- 仅用于用户有权访问的网页内容，不绕过付费、验证码、DRM 或访问控制
- 收录的源涉及成人向内容，请确认你已满 18 岁，且所在地区允许访问此类内容；未成年人请勿使用

## 使用方法

1. 打开 Venera 漫画阅读器应用
2. 进入「漫画源」界面
3. 点击「漫画源列表」
4. 更改仓库地址为（GitHub 直链）:

```
https://raw.githubusercontent.com/zerotwo1514/veneraX-jm/main/index.json
```

如直链访问不畅，可改用 jsDelivr 镜像：

```
https://cdn.jsdelivr.net/gh/zerotwo1514/veneraX-jm@main/index.json
```

5. 点击确定或刷新，在列表里添加需要的漫画源。

已安装的源可在「漫画源」页检查更新。Venera 会从当前仓库索引按 `key` 比较版本，发现新版后按索引条目的 `url` 下载脚本。

各源对 App 版本的要求不同：经典版要求 Venera `1.5.0` 及以上，增强版与拷贝漫画要求 `1.6.0` 及以上。若导入后无法加载，请先升级 Venera。

## 收录的源

本仓库的 3 个源 `key` 各不相同，因此可以在 Venera 中同时存在、互不覆盖。其中两个为「禁漫天堂」系列，一个为「拷贝漫画」。

| 名称 | key | 版本 | 脚本来源 | 说明 |
| --- | --- | --- | --- | --- |
| 禁漫天堂 (经典版) | `jm` | v1.4.0 | 本仓库 `jm.js` | 脚本存放在本仓库根目录，更新随本仓库提交；要求 Venera `minAppVersion` 1.5.0 |
| 禁漫天堂X (增强版) | `jmx` | v2.1.0 | [137syh.github.io/venera-syh/jmcomic.js](https://137syh.github.io/venera-syh/jmcomic.js) | 直接引用第三方托管的增强版脚本，导入或更新时取上游最新版，仓库内有 2.1.0 存档；要求 Venera `minAppVersion` 1.6.0 |
| 拷贝漫画 | `copy_manga` | v1.7.2 | 本仓库 `copy_manga.js` | 来自上游仓库 `handahao666-boop/venera_comic_source`，仓库内保存完整脚本；要求 Venera `minAppVersion` 1.6.0 |

两个禁漫脚本内置的漫画站客户端版本不同：经典版对应 JM 客户端 `2.0.16`，增强版对应 `2.1.7`。增强版由上游作者持续维护，功能与站点适配会更及时；经典版由本仓库自行控制版本。

### 禁漫源对照

| 项目 | 经典版 (`jm`) | 增强版 (`jmx`) |
| --- | --- | --- |
| 脚本位置 | 本仓库 `jm.js` | 上游 URL 直链（仓库内有 2.1.0 存档） |
| 版本控制方 | 本仓库 | 上游仓库 `137syh/venera-syh` |
| 账号登录 | 支持账号密码登录 | 支持账号密码登录 |
| 每日签到 | 支持签到任务（设置开关控制） | 支持签到任务，连接失败自动重试并提示结果 |
| 站点域名 | 内置备用域名列表，可在源设置中切换 | 内置多渠道分流与回退 |

### 拷贝漫画说明

拷贝漫画源取自 `handahao666-boop/venera_comic_source` 仓库的 v1.7.2，已随本仓库收录。已核对的能力与设置：

- 支持账号密码登录，可设置收藏排序规则
- 首页排行与分类浏览，含轻小说分类
- 搜索支持网页 API 与 App API 切换（源设置 `search_api`）
- 评论与吐槽互动
- 内置风控应对设置：设备指纹可自动重置（支持按章节自动重置）、虚拟 IP 开关、区域与图片质量切换、API 域名切换

脚本内部的 `url` 字段仍指向原仓库 `handahao666-boop/venera_comic_source@main/copy_manga.js`。若希望「检查更新」从本仓库获取，可在 Venera 的漫画源编辑页把脚本的 `url` 改为本仓库直链：

```
https://raw.githubusercontent.com/zerotwo1514/veneraX-jm/main/copy_manga.js
```

### 增强版的版本说明

`index.json` 中增强版登记为 `2.1.0`，但该条目直接指向上游脚本 URL，导入时下载到的实际是上游当前版本（上游索引现已为 `2.2.0`）。因此 Venera 内显示的版本可能高于索引登记值，这属于预期行为，不影响使用。

仓库根目录同时保留了一份 `jmcomic.js`（v2.1.0）存档，`index.json` 并未引用它。如需固定使用 2.1.0、不跟随上游更新，可把索引第二条的 `url` 改为本仓库直链：

```
https://raw.githubusercontent.com/zerotwo1514/veneraX-jm/main/jmcomic.js
```

## index.json 格式

本仓库的索引条目使用 `url` 字段（绝对地址），而不是 `fileName`：

```json
[
  {
    "name": "禁漫天堂 (经典版)",
    "url": "https://raw.githubusercontent.com/zerotwo1514/veneraX-jm/main/jm.js",
    "key": "jm",
    "version": "1.4.0",
    "description": "经典版禁漫天堂源，key 为 jm。"
  },
  {
    "name": "禁漫天堂X (增强版)",
    "url": "https://137syh.github.io/venera-syh/jmcomic.js",
    "key": "jmx",
    "version": "2.1.0",
    "description": "直接引用原作者托管的增强版脚本，自动保持最新。"
  },
  {
    "name": "拷贝漫画",
    "url": "https://raw.githubusercontent.com/zerotwo1514/veneraX-jm/main/copy_manga.js",
    "key": "copy_manga",
    "version": "1.7.2",
    "description": "拷贝漫画源，来自 handahao666-boop/venera_comic_source。"
  }
]
```

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `name` | 是 | 源显示名称 |
| `url` | 是 | 脚本的绝对下载地址；本仓库条目均使用该字段 |
| `fileName` | 否 | 脚本与 `index.json` 同级时的相对文件名，本仓库未使用 |
| `key` | 是 | 源唯一标识，用于判断版本更新与是否重复安装 |
| `version` | 是 | 索引登记的版本号，与脚本内 `version` 字段保持一致 |
| `description` | 否 | 列表中的补充说明 |

## 仓库文件

| 文件 | 说明 |
| --- | --- |
| `index.json` | 源索引，Venera 从该地址读取源列表 |
| `jm.js` | 经典版脚本（v1.4.0），由 `index.json` 第一条引用 |
| `jmcomic.js` | 增强版脚本存档（v2.1.0），`index.json` 第二条未引用，实际使用上游最新版 |
| `copy_manga.js` | 拷贝漫画脚本（v1.7.2），由 `index.json` 第三条引用 |

## 维护说明

- 本仓库只存放 `index.json` 与 `.js` 源脚本，均位于根目录。
- 新增源：把 `.js` 文件放入仓库根目录，并在 `index.json` 中增加一条 `url` 指向该文件直链的记录，`key` 不得与已有条目重复。
- 发布新版本时：同时提高脚本内的 `version` 与 `index.json` 中同一条目的 `version`，保留 `key` 和 `url` 不变，将脚本与索引一起提交到 `main`。
- 更新仓库内存档 `jmcomic.js` 时，需同步修改 `index.json` 中增强版条目的 `version`，否则列表显示的登记版本会与实际脚本不一致。
- 使用 `cdn.jsdelivr.net/gh/...@main/...` 形式时，CDN 缓存可能导致索引更新有短暂延迟，可通过刷新或等待缓存过期解决。

### 关于更新地址

经典版 `jm.js` 内部的 `url` 字段目前仍指向官方仓库 `venera-app/venera-configs@main/jm.js`，拷贝漫画 `copy_manga.js` 内部的 `url` 字段仍指向原仓库 `handahao666-boop/venera_comic_source@main/copy_manga.js`。若希望「检查更新」始终从本仓库获取，可在 Venera 的漫画源编辑页把脚本的 `url` 改为对应直链：

```
https://raw.githubusercontent.com/zerotwo1514/veneraX-jm/main/jm.js
https://raw.githubusercontent.com/zerotwo1514/veneraX-jm/main/copy_manga.js
```

改完重新加载源后再执行一次检查更新即可。

## 版本变更

| 日期 | 变更 |
| --- | --- |
| 2026-12-11 | 新增拷贝漫画 `copy_manga.js` v1.7.2，来源为 `handahao666-boop/venera_comic_source`，源总数由 2 增至 3；同步 `index.json`、源清单与 README |
| 2026-12-11 | 建立仓库索引，初始收录禁漫天堂经典版 `jm.js` v1.4.0 与禁漫天堂X 增强版 `jmx` v2.1.0，共 2 个源；补充 README、免责声明与使用说明 |

## 参考资料

- 源格式与可用 API：[Venera 漫画源文档](https://github.com/venera-app/venera/blob/master/doc/comic_source.md)、[JavaScript API](https://github.com/venera-app/venera/blob/master/doc/js_api.md)
- 官方源配置仓库：[venera-app/venera-configs](https://github.com/venera-app/venera-configs)