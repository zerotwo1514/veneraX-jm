class JM extends ComicSource {
    name = "禁漫天堂X"
    key = "jmx"
    version = "2.1.0"
    minAppVersion = "1.6.0"

    static jmVersion = "2.1.7"
    static jmPkgName = "com.example.app"
    url = "https://137syh.github.io/venera-syh/jmcomic.js"

    dailyCheckInInProgress = false
    _shuntMapping = null
    _activeApiIndex = 0
    _lastDomainRefresh = 0

    static fallbackServers = [
        "www.cdnhjk.net",
        "www.cdngwc.cc",
        "www.cdngwc.net",
        "www.cdngwc.club",
        "www.cdnutc.me",
    ];
    // 补充域名池：
    static extraServers = [
        "www.cdntwice.org",
        "www.cdnsha.org",
        "www.cdnaspa.cc",
        "www.cdnntr.cc",
    ];
    // 初始活跃域名池 = 主池 + 补充池（远端刷新成功后会被覆盖为最新域名）
    static apiDomains = [...JM.fallbackServers, ...JM.extraServers];
    static imageUrl = "https://cdn-msp.jmapinodeudzn.net"
    // 图片CDN备用池：
    static fallbackImageUrls = [
        "https://cdn-msp.jmapinodeudzn.net",
        "https://cdn-msp.jmapinodeudzn.cc",
        "https://cdn-msp.jmapiproxy1.cc",
        "https://cdn-msp.jmapiproxy2.cc",
        "https://cdn-msp.jmapiproxy3.cc",
        "https://cdn-msp2.jmapiproxy2.cc",
        "https://cdn-msp3.jmapiproxy2.cc",
        "https://cdn-msp3.jmapinodeudzn.net",
    ]

    static ua = "Mozilla/5.0 (Linux; Android 10; K; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/130.0.0.0 Mobile Safari/537.36"

    get ua() {
        return JM.ua;
    }

    get baseUrl() {
        // 按用户在设置中选择的 Api 域名线路
        let index = parseInt(this.loadSetting('apiDomain')) - 1;
        if (isNaN(index) || index < 0 || index >= JM.apiDomains.length) {
            index = 0;
        }
        this._activeApiIndex = index;
        return `https://${JM.apiDomains[index]}`;
    }

    /**
     * 完整域名列表（固定顺序）：
     * 固定顺序保证"线路 N"编号与域名稳定对应，测速结果编号不随远端刷新而乱序
     */
    _getAllTestDomains() {
        const seen = new Set()
        const result = []
        const push = (d) => { if (d && !seen.has(d)) { seen.add(d); result.push(d) } }
        // 1. 内置主池（固定 1-5）
        for (let d of JM.fallbackServers) push(d)
        // 2. 补充池（固定 6-9）
        for (let d of JM.extraServers) push(d)
        // 3. 远端刷新新增的域名（追加在后，编号 10+）
        for (let d of JM.apiDomains) push(d)
        return result
    }

    /**
     * 合并远端域名列表与内置池：保持主池+补充池在前，远端新增域名追加在后（去重）
     * 防止"刷新域名列表"后备用域名丢失，同时保证线路编号稳定
     */
    _mergeDomainPools(remoteServers) {
        const seen = new Set()
        const result = []
        const push = (d) => { if (d && !seen.has(d)) { seen.add(d); result.push(d) } }
        // 内置主池 + 补充池固定在前
        for (let d of JM.fallbackServers) push(d)
        for (let d of JM.extraServers) push(d)
        // 远端域名追加（去重后的新增项）
        for (let d of remoteServers) push(d)
        return result
    }

    // 自动选择可用域名：用户设置线路优先 > 其余域名池
    _resolveBaseUrls() {
        const all = this._getAllTestDomains()
        let index = parseInt(this.loadSetting('apiDomain')) - 1;
        if (isNaN(index) || index < 0 || index >= JM.apiDomains.length) {
            index = 0;
        }
        const primary = JM.apiDomains[index];
        return [primary, ...all.filter((d) => d !== primary)];
    }

    get imageUrl() {
        return JM.imageUrl
    }

    overwriteApiDomains(domains) {
        if (domains.length != 0) JM.apiDomains = domains
    }

    overwriteImgUrl(url) {
        if (url.length != 0) JM.imageUrl = url
    }

    isNum(str) {
        return /^\d+$/.test(str)
    }

    get baseHeaders() {
        return {
            "Accept": "*/*",
            "Accept-Encoding": "gzip, deflate, br, zstd",
            "Accept-Language": "zh-CN,zh;q=0.9,en-US;q=0.8,en;q=0.7",
            "Connection": "keep-alive",
            "Origin": "https://localhost",
            "Referer": "https://localhost/",
            "Sec-Fetch-Dest": "empty",
            "Sec-Fetch-Mode": "cors",
            "Sec-Fetch-Site": "cross-site",
            "X-Requested-With": JM.jmPkgName,
        }
    }

    getApiHeaders(time) {
        const jmAuthKey = "18comicAPPContent"
        let token = Convert.md5(Convert.encodeUtf8(`${time}${jmAuthKey}`))

        return {
            ...this.baseHeaders,
            "Authorization": "Bearer",
            "Sec-Fetch-Storage-Access": "active",
            "token": Convert.hexEncode(token),
            "tokenparam": `${time},${JM.jmVersion}`,
            "User-Agent": this.ua,
        }
    }

    getImgHeaders() {
        return {
            "Accept": "image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8",
            "Accept-Encoding": "gzip, deflate, br, zstd",
            "Accept-Language": "zh-CN,zh;q=0.9,en-US;q=0.8,en;q=0.7",
            "Connection": "keep-alive",
            "Referer": "https://localhost/",
            "Sec-Fetch-Dest": "image",
            "Sec-Fetch-Mode": "no-cors",
            "Sec-Fetch-Site": "cross-site",
            "Sec-Fetch-Storage-Access": "active",
            "User-Agent": this.ua,
            "X-Requested-With": JM.jmPkgName,
        }
    }

    getCoverUrl(id) {
        return `${this.imageUrl}/media/albums/${id}_3x4.jpg`
    }

    getImageUrl(id, imageName) {
        return `${this.imageUrl}/media/photos/${id}/${imageName}`
    }

    getAvatarUrl(imageName) {
        return `${this.imageUrl}/media/users/${imageName}`
    }

    // 把用户输入的任意 id（含 JM 前缀、冒号、中文标题、章节号 ep_xxx 等）清洗成纯数字漫画 id
    _normalizeComicId(input) {
        if (input == null) return input
        let id = String(input).trim()
        if (/^[Jj][Mm]/.test(id)) {
            id = id.substring(2)
        }
        let colonIdx = Math.max(id.indexOf(':'), id.indexOf('：'));
        if (colonIdx !== -1) {
            let afterColon = id.substring(colonIdx + 1);
            let numbers = afterColon.match(/\d+/g);
            if (numbers) {
                let combined = numbers.join('');
                if (combined.length >= 5) {
                    return combined;
                }
            }
        } else if (!/^\d+$/.test(id)) {
            let numbers = id.match(/\d+/g);
            if (numbers) {
                let combined = numbers.join('');
                if (combined.length >= 5) {
                    return combined;
                }
            }
        }
        if (!/^\d+$/.test(id)) {
            let idMatch = id.match(/(\d{5,})/);
            if (idMatch) {
                return idMatch[1];
            }
        }
        return id;
    }

    _sanitizeHtml(html) {
        if (!html || typeof html !== 'string') return html || '';
        const allowed = ['a', 'b', 'i', 'u', 's', 'br', 'span', 'img'];
        const keep = new RegExp('</?(?:' + allowed.join('|') + ')\\b[^>]*>', 'gi');
        const strip = /<[^>]+>/gi;
        return html.replace(keep, '\x00$&\x00').replace(strip, '').replace(/\x00/g, '');
    }

    // ---------- 初始化 ----------
    async init() {
        this._backgroundReady = false;
        setTimeout(() => this._initBackground(), 0);
    }

    async _initBackground() {
        if (this._backgroundReady) return;
        try {
            if (this.loadSetting('refreshDomainsOnStart')) await this.refreshApiDomains(false);
            await this.refreshImgUrl(false);
            await this._autoLogin();
            if (this.loadSetting("dailyCheckInTask")) {
                this.dailyCheckIn(true).catch(() => {});
            }
            this._backgroundReady = true;
        } catch (e) {
            console.log("后台初始化失败:", e);
        }
    }

    // ---------- 启动时验证登录状态 ----------
    async _autoLogin() {
        try {
            const valid = await this._verifyLogin();
            if (valid) {
                console.log("登录状态有效");
                return;
            }
        } catch (e) {
            console.log("Cookie 验证失败:", e);
        }
        console.log("未登录或登录已过期");
    }

    async _verifyLogin() {
        try {
            let time = Math.floor(Date.now() / 1000);
            let res = await Network.get(`${this.baseUrl}/favorite?page=1`, this.getApiHeaders(time));
            if (res.status >= 500) {
                console.log("服务器临时不可用 (" + res.status + ")，跳过登录验证");
                return true;
            }
            return res.status === 200;
        } catch (e) {
            console.log("登录验证网络错误:", e);
            return true;
        }
    }

    // ---------- 域名刷新 ----------
    // 官方 jmcomic 库 API_URL_DOMAIN_SERVER_LIST：三个发布源互为备份
    static domainServerUrls = [
        "https://rup4a04-c01.tos-ap-southeast-1.bytepluses.com/newsvr-2025.txt",
        "https://rup4a04-c02.tos-cn-hongkong.bytepluses.com/newsvr-2025.txt",
        "https://rup4a04-c03.tos-cn-beijing.bytepluses.com.cn/newsvr-2025.txt",
    ]

    async _fetchDomainServers() {
        let domainSecret = "diosfjckwpqpdfjkvnqQjsik"
        for (let serverUrl of JM.domainServerUrls) {
            try {
                let res = await fetch(serverUrl, { headers: this.baseHeaders });
                if (res && res.status === 200) {
                    let data = this.convertData(await res.text(), domainSecret)
                    let json = JSON.parse(data)
                    if (json["Server"] && json["Server"].length > 0) {
                        return { servers: json["Server"], source: serverUrl }
                    }
                }
            } catch (error) {
                // 尝试下一个发布源
            }
        }
        return { servers: null, source: null }
    }

    async refreshApiDomains(showConfirmDialog) {
        let title = ""
        let message = ""
        let servers = []
        let domains = []
        let { servers: fetchedServers } = await this._fetchDomainServers()
        if (fetchedServers) {
            servers = fetchedServers
            title = "更新成功"
            message = "已获取最新域名（自动合并 jm1.4.0 备用池）：\n\n"
        }
        if (servers.length === 0) {
            title = "更新失败"
            message = "使用内置域名（主池 + jm1.4.0 补充池）：\n\n"
            servers = [...JM.fallbackServers, ...JM.extraServers]
        }
        // 远端域名与补充池合并去重，防止刷新后备用域名丢失
        domains = this._mergeDomainPools(servers)
        for (let i = 0; i < domains.length; i++) {
            let isBackup = JM.extraServers.includes(domains[i])
            message = message + `线路${i + 1}:  ${domains[i]}${isBackup ? "  (备用)" : ""}\n\n`
        }
        if (showConfirmDialog) {
            UI.showDialog(
                title,
                message,
                [
                    {
                        text: "取消",
                        callback: () => { }
                    },
                    {
                        text: "应用",
                        callback: () => {
                            this.overwriteApiDomains(domains)
                            this._shuntMapping = null
                            this._shuntResults = null
                            this.refreshImgUrl(true)
                        }
                    }
                ]
            )
        } else {
            this.overwriteApiDomains(domains)
        }
    }

    async refreshImgUrl(showMessage) {
        let option = parseInt(this.loadSetting('imageStream')) || 1
        const force = !!showMessage
        let mapping = await this._buildShuntMapping(force)
        let actualIndex = mapping[Math.min(option - 1, mapping.length - 1)]

        let res = await this.get(
            `${this.baseUrl}/setting?app_img_shunt=${actualIndex}&express=`
        )
        let setting = JSON.parse(res)
        if (setting["img_host"]) {
            if (showMessage) {
                UI.showMessage(`图片分流 ${option} → 实际线路${actualIndex}:\n${setting["img_host"]}`)
            }
            this.overwriteImgUrl(setting["img_host"])
        }
    }

    /**
     * 构建去重后的分流映射表：选项 N → 第 N 个不重复的实际分流编号
     * 同时缓存所有分流的原始结果供 testImageSpeed 复用
     * @returns {Promise<number[]>} 如 [1, 2, 3, 4, 6, 9]
     */
    async _buildShuntMapping(forceRefresh = false) {
        const SHUNT_TTL = 12 * 60 * 60 * 1000
        if (!forceRefresh && this._shuntMapping && this._shuntMapping.length > 0) {
            return this._shuntMapping
        }
        // 尝试读取持久化缓存，避免每次启动重复并发拉取全部分流
        if (!forceRefresh) {
            let cached = this.loadData('shuntCache')
            if (cached && typeof cached === 'object') {
                let ttlOk = (cached.ts && (Date.now() - cached.ts) < SHUNT_TTL) || !cached.ts
                if (ttlOk && Array.isArray(cached.mapping) && cached.mapping.length > 0) {
                    this._shuntMapping = cached.mapping
                    this._shuntResults = Array.isArray(cached.results) ? cached.results : null
                    return this._shuntMapping
                }
            }
        }
        const MAX_SHUNTS = 10
        const seenUrls = new Map()
        const uniqueIndices = []

        const tasks = []
        for (let i = 1; i <= MAX_SHUNTS; i++) {
            tasks.push(
                this._fetchCdnUrl(i).catch(() => ({ index: i, url: null }))
            )
        }
        const results = await Promise.all(tasks)

        for (const r of results) {
            if (r.url && !seenUrls.has(r.url)) {
                seenUrls.set(r.url, r.index)
                uniqueIndices.push(r.index)
            }
        }

        this._shuntMapping = uniqueIndices
        this._shuntResults = results
        this.saveData('shuntCache', {
            ts: Date.now(),
            mapping: uniqueIndices,
            results: results
        })
        return uniqueIndices
    }

    // ---------- 节点 Ping ----------
    async testApiNode(domain) {
        let testPath = "/promote?page=1"
        let url = `https://${domain}${testPath}`
        let time = Math.floor(Date.now() / 1000)
        let startTime = Date.now()

        try {
            let res = await Promise.race([
                Network.get(url, this.getApiHeaders(time)),
                new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 4000))
            ])
            if (res.status !== 200) {
                return { success: false, latency: 0 }
            }
            let latency = Date.now() - startTime
            return { success: true, latency: latency }
        } catch (e) {
            return { success: false, latency: 0 }
        }
    }

    formatSpeed(speedMBps) {
        if (speedMBps >= 1) {
            return `${speedMBps.toFixed(2)} MB/s`
        }
        return `${(speedMBps * 1024).toFixed(1)} KB/s`
    }

    formatSize(bytes) {
        if (bytes >= 1024 * 1024) {
            return `${(bytes / 1024 / 1024).toFixed(2)} MB`
        }
        return `${(bytes / 1024).toFixed(1)} KB`
    }

    async optimizeNodes() {
        UI.showMessage("正在测试节点延迟...")
        // 测速范围：内置主池 + jm1.4.0 补充池 + 远端新增域名（固定顺序，编号稳定）
        const domains = this._getAllTestDomains()

        // 同步创建所有 Promise，确保请求同时发出
        const promises = []
        for (let i = 0; i < domains.length; i++) {
            promises.push(this.testApiNode(domains[i]))
        }
        const nodeResults = await Promise.all(promises)

        const results = []
        for (let i = 0; i < domains.length; i++) {
            let isBackup = !JM.fallbackServers.includes(domains[i])
            results.push({
                index: i + 1,
                domain: domains[i],
                latency: nodeResults[i].latency,
                success: nodeResults[i].success,
                isBackup: isBackup
            })
        }

        results.sort((a, b) => {
            if (!a.success && !b.success) return 0
            if (!a.success) return 1
            if (!b.success) return -1
            return a.latency - b.latency
        })

        let message = "节点延迟测试结果（编号与 Api域名 线路一一对应）:\n\n"
        for (let i = 0; i < results.length; i++) {
            let r = results[i]
            let status = r.success ? `${r.latency}ms` : "连接失败"
            let mark = i === 0 && r.success ? " 👈 最快" : ""
            message += `线路${r.index}: ${r.domain}${r.isBackup ? " (备用)" : ""}\n延迟: ${status}${mark}\n\n`
        }

        let best = results[0]
        if (!best.success) {
            message += "所有节点均连接失败，请检查网络后重试"
        }

        UI.showDialog(
            "节点延迟",
            message,
            [
                { text: "关闭", callback: () => { } },
                { text: "重新测试", callback: () => this.optimizeNodes() }
            ]
        )
    }

    // ---------- 图片分流测速 ----------
    async testImageSpeed() {
        // 覆盖全部去重后的分流线路（服务端最多 10 个分流）
        const MAX_OPTIONS = 10
        const TEST_IMG_BASE = "/media/photos/209654/"
        const TEST_IMG_NAMES = ["00001.webp", "00002.webp", "00003.webp"]
        const IMG_TIMEOUT_MS = 5000

        UI.showMessage("正在获取分流列表...")

        // ===== 第一步：获取去重映射（选项 N → 实际线路编号） =====
        const mapping = await this._buildShuntMapping(true)
        const optionIndices = mapping.slice(0, MAX_OPTIONS)

        // ===== 第二步：获取每个选项对应的 CDN 域名（优先复用上一步拉取的结果） =====
        const knownResults = Array.isArray(this._shuntResults) ? this._shuntResults : []
        const fetchTasks = optionIndices.map(idx => {
            let cached = knownResults.find(r => r && r.index === idx && r.url)
            if (cached) return Promise.resolve(cached)
            return this._fetchCdnUrl(idx).catch(() => ({ index: idx, url: null }))
        })
        const cdnResults = await Promise.all(fetchTasks)

        UI.showMessage("正在测速...")

        // ===== 第三步：并行测速 =====
        const testTasks = cdnResults.map(r => {
            if (!r.url) return Promise.resolve({ speed: 0, size: 0, success: false })
            return this._testSingleDomain(r.url, TEST_IMG_BASE, TEST_IMG_NAMES, IMG_TIMEOUT_MS)
        })
        const testResults = await Promise.all(testTasks)

        // ===== 第四步：构建结果并排序 =====
        const entries = optionIndices.map((shuntIdx, i) => ({
            option: i + 1,
            shunt: shuntIdx,
            url: cdnResults[i].url || "获取失败",
            speed: cdnResults[i].url ? testResults[i].speed : 0,
            size: cdnResults[i].url ? testResults[i].size : 0,
            success: cdnResults[i].url ? testResults[i].success : false
        }))

        // 按速度降序
        entries.sort((a, b) => {
            if (!a.success && !b.success) return 0
            if (!a.success) return 1
            if (!b.success) return -1
            return b.speed - a.speed
        })

        let message = "图片分流测速结果:\n\n"
        for (let i = 0; i < entries.length; i++) {
            const r = entries[i]
            let status
            if (r.success) {
                status = `${this.formatSpeed(r.speed)}  (${this.formatSize(r.size)})`
            } else {
                status = "连接失败"
            }
            const mark = (i === 0 && r.success) ? " 👈 最快" : ""
            message += `分流选项${r.option} (线路${r.shunt})\n${r.url}\n速度: ${status}${mark}\n\n`
        }

        if (entries.every(r => !r.success)) {
            message += "所有节点均连接失败，请检查网络后重试"
            UI.showDialog("图片分流测速", message, [
                { text: "关闭", callback: () => { } },
                { text: "重新测速", callback: () => setTimeout(() => this.testImageSpeed(), 100) }
            ])
            return
        }

        UI.showDialog(
            "图片分流测速",
            message,
            [
                { text: "关闭", callback: () => { } },
                { text: "重新测速", callback: () => this.testImageSpeed() }
            ]
        )
    }

    /**
     * 获取指定线路的图片 CDN 域名
     * @param {number} index - 线路编号 (1-10)
     * @returns {Promise<{index: number, url: string|null}>}
     */
    async _fetchCdnUrl(index) {
        try {
            const res = await this.get(`${this.baseUrl}/setting?app_img_shunt=${index}&express=`)
            const setting = JSON.parse(res)
            const url = setting["img_host"] || null
            return { index, url }
        } catch (e) {
            return { index, url: null }
        }
    }

    /**
     * 对单个 CDN 域名进行测速：并行下载多张小图，计算总大小与耗时
     * @param {string} cdnUrl - CDN 域名（如 "https://cdn-xxx.net"）
     * @param {string} imgBase - 图片路径前缀
     * @param {string[]} imgNames - 待下载的图片文件名列表
     * @param {number} timeoutMs - 单张图片超时毫秒数
     * @returns {Promise<{speed: number, size: number, success: boolean}>}
     */
    async _testSingleDomain(cdnUrl, imgBase, imgNames, timeoutMs) {
        const startTime = Date.now()
        let totalSize = 0
        let anySuccess = false

        // 并行下载所有图片
        const downloads = imgNames.map(imgName =>
            this._downloadImage(`${cdnUrl}${imgBase}${imgName}`, timeoutMs)
        )

        const results = await Promise.all(downloads)

        for (const data of results) {
            if (data !== null) {
                totalSize += data.byteLength
                anySuccess = true
            }
        }

        if (!anySuccess || totalSize === 0) {
            return { speed: 0, size: 0, success: false }
        }

        const elapsed = (Date.now() - startTime) / 1000
        const speedMBps = (totalSize / 1024 / 1024) / elapsed

        return { speed: speedMBps, size: totalSize, success: true }
    }

    /**
     * 下载单张图片，带超时控制
     * @param {string} url - 图片完整 URL
     * @param {number} timeoutMs - 超时毫秒数
     * @returns {Promise<ArrayBuffer|null>} - 成功返回 ArrayBuffer，失败返回 null
     */
    async _downloadImage(url, timeoutMs) {
        try {
            const fetchPromise = fetch(url, { headers: this.getImgHeaders() })
            const timeoutPromise = new Promise((_, reject) =>
                setTimeout(() => reject(new Error('timeout')), timeoutMs)
            )
            const res = await Promise.race([fetchPromise, timeoutPromise])
            if (res.status !== 200) return null
            const data = await res.arrayBuffer()
            return data
        } catch (e) {
            return null
        }
    }
    // ---------- 数据转换 ----------
    parseComic(comic) {
        let id = comic.id.toString()
        let author = comic.author ?? ""
        let title = comic.name ?? ""
        let description = comic.description ?? ""
        let cover = this.getCoverUrl(id)
        let tags = []
        if (comic?.category?.title) {
            tags.push(comic.category.title)
        }
        if (comic?.category_sub?.title) {
            tags.push(comic.category_sub.title)
        }
        return new Comic({
            id: id,
            title: title,
            subtitle: author,
            cover: cover,
            tags: tags,
            description: description
        })
    }

    convertData(input, secret) {
        let key = Convert.encodeUtf8(Convert.hexEncode(Convert.md5(Convert.encodeUtf8(secret))))
        let data = Convert.decodeBase64(input)
        let decrypted = Convert.decryptAesEcb(data, key)
        let res = Convert.decodeUtf8(decrypted)
        let start = 0
        while (start < res.length && res[start] !== '{' && res[start] !== '[') {
            start++
        }
        let end = res.length - 1
        while (end > start && res[end] !== '}' && res[end] !== ']') {
            end--
        }
        return res.substring(start, end + 1)
    }

    // ---------- 核心请求方法 ----------
    async get(url) {
        let kJmSecret = "185Hcomic3PAPP7R"
        // 自动域名切换：主域名失败后依次尝试其他域名
        let lastError = null
        const urls = this._rebuildUrlCandidates(url)
        for (let candidate of urls) {
            let time = Math.floor(Date.now() / 1000)
            try {
                let res = await Network.get(candidate, this.getApiHeaders(time))
                if (res.status !== 200) {
                    if (res.status === 401) {
                        let json = JSON.parse(res.body);
                        let message = json.errorMsg;
                        if (message === "請先登入會員") {
                            throw new Error("Login expired");
                        }
                        throw new Error(message ?? `HTTP ${res.status}`);
                    }
                    if (res.status >= 500) {
                        lastError = new Error(`服务器临时不可用 (${res.status})，请稍后重试`)
                        continue
                    }
                    throw new Error(`HTTP ${res.status}`);
                }
                let json = JSON.parse(res.body)
                let data = json.data
                if (typeof data !== 'string') {
                    throw new Error('无效数据')
                }
                return this.convertData(data, `${time}${kJmSecret}`)
            } catch (e) {
                if (e.message === "Login expired") throw e
                lastError = e
                if (String(e.message).startsWith('HTTP 4')) throw e
                // 网络错误或5xx → 尝试下一个域名
            }
        }
        throw lastError ?? new Error("所有域名均请求失败")
    }

    // 构造候选 URL 列表：将 url 中的 host 替换为各备选域名
    _rebuildUrlCandidates(url) {
        try {
            const m = url.match(/^(https:\/\/[^/]+)(\/.*)?$/)
            if (!m) return [url]
            const path = m[2] || ""
            const hosts = this._resolveBaseUrls().map((d) => `https://${d}`)
            const seen = new Set()
            const list = []
            for (let h of hosts) {
                if (!seen.has(h)) {
                    seen.add(h)
                    list.push(h + path)
                }
            }
            if (!list.includes(url)) list.unshift(url)
            return list
        } catch (e) {
            return [url]
        }
    }

    async post(url, body) {
        let kJmSecret = "185Hcomic3PAPP7R"
        let lastError = null
        const urls = this._rebuildUrlCandidates(url)
        for (let candidate of urls) {
            let time = Math.floor(Date.now() / 1000)
            try {
                let res = await Network.post(candidate, {
                    ...this.getApiHeaders(time),
                    "Content-Type": "application/x-www-form-urlencoded"
                }, body)
                if (res.status !== 200) {
                    if (res.status === 401) {
                        let json = JSON.parse(res.body);
                        let message = json.errorMsg;
                        if (message === "請先登入會員") {
                            throw new Error("Login expired");
                        }
                        throw new Error(message ?? `HTTP ${res.status}`);
                    }
                    if (res.status >= 500) {
                        lastError = new Error(`服务器临时不可用 (${res.status})，请稍后重试`)
                        continue
                    }
                    throw new Error(`HTTP ${res.status}`);
                }
                let json = JSON.parse(res.body)
                let data = json.data
                if (typeof data !== 'string') {
                    throw new Error('无效数据')
                }
                return this.convertData(data, `${time}${kJmSecret}`)
            } catch (e) {
                if (e.message === "Login expired") throw e
                lastError = e
                if (String(e.message).startsWith('HTTP 4')) throw e
                // 网络错误或5xx → 尝试下一个域名
            }
        }
        throw lastError ?? new Error("所有域名均请求失败")
    }

    // ---------- 签到 ----------
    async dailyCheckIn(isTask = false) {
        if (this.dailyCheckInInProgress) return
        this.dailyCheckInInProgress = true
        try {
            const lastCheckInDate = this.loadData("lastCheckInDate")
            const now = new Date()
            const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
            if (lastCheckInDate && lastCheckInDate === today) {
                if (isTask) return
                UI.showMessage("今日已签到")
                throw new Error("今日已签到")
            }
            if (!this.loadData("uid")) {
                if (isTask) return
                UI.showMessage("登录已过期，正在重新登录...")
                throw new Error("Login expired")
            }
            const uid = this.loadData("uid")
            const checkRecordRes = await this.get(`${this.baseUrl}/daily?user_id=${uid}`)
            const checkRecord = JSON.parse(checkRecordRes)
            if (!('daily_id' in checkRecord)) {
                UI.showMessage("签到失败：无法获取签到标识")
                throw new Error("无效的签到标识，签到失败")
            }
            const daily_id = checkRecord.daily_id
            const checkResultRes = await this.post(`${this.baseUrl}/daily_chk`, `user_id=${uid}&daily_id=${daily_id}`)
            const checkResult = JSON.parse(checkResultRes)
            if (!checkResult.msg) {
                UI.showMessage("签到失败：服务器返回异常")
                throw new Error("无效的签到结果，签到失败")
            }
            UI.showMessage(checkResult.msg)
            this.saveData("lastCheckInDate", today)
        } finally {
            this.dailyCheckInInProgress = false
        }
    }

    // ---------- 账号管理 ----------
    account = {
        login: async (account, pwd) => {
            let time = Math.floor(Date.now() / 1000);
            let res = await this.post(
                `${this.baseUrl}/login`,
                `username=${encodeURIComponent(account)}&password=${encodeURIComponent(pwd)}`
            );
            let json = JSON.parse(res);
            if (json.uid) {
                this.saveData("uid", json.uid);
                return "ok";
            }
            throw new Error("登录失败，未返回 uid");
        },

        logout: () => {
            for (let domain of this._getAllTestDomains()) {
                Network.deleteCookies(`https://${domain}`)
            }
            this.saveData("uid", null);
        },

        registerWebsite: null
    }

    // ---------- 探索 ----------
    explore = [
        {
            title: "禁漫天堂X",
            type: "multiPartPage",

            load: async (page) => {
                let res = await this.get(`${this.baseUrl}/promote?page=0`)
                let result = []

         