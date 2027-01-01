// Curated public data only. Text pairs are Chinese | English; unlabeled strings
// (product names, sample file names and numbers) are shared across locales.
export const categories = {
    desktop: "桌面应用|Desktop",
    service: "自托管|Self-hosted",
    creative: "日常工具|Everyday",
    developer: "开发工具|Developer",
    community: "社区项目|Community"
};

// The three views describe real workflows. Their numbers and labels are
// illustrative examples, never pulled from a user's device or dashboard.
export const products = [
    {
        slug: "fanspeed", repo: "FanSpeed", name: "FanSpeed", category: "desktop",
        platform: "Windows", featured: true, art: "fan", icon: "fan", color: "blue", download: true,
        kind: "风扇控制|Fan control", title: "让风扇，跟着温度走。|Cooling that follows the heat.",
        intro: "把 CPU、GPU 温度和风扇转速放在一张图里。为每个风扇单独画一条曲线，在安静与散热之间找到平衡。|Watch CPU and GPU temperatures alongside fan speed. Shape a curve for each fan to balance cooling and quiet.",
        start: "第一次打开只会监测。可用通道取决于硬件与驱动，确认设置后才会接管调速。|FanSpeed starts in monitor-only mode. Controls depend on hardware and drivers, and only take effect after confirmation.",
        topic: "对比三条温控曲线|Find a curve for each workload",
        steps: [
            ["静音|Quiet", "写作、浏览时，让风扇在低温区保持平缓，减少忽快忽慢的噪声。|A gentle slope at low temperatures helps keep speed steady while you read or write.", "32|45|58|70|81|90", "18|22|30|48|72|100"],
            ["均衡|Balanced", "在图上左右拖动，看看模拟温度变化时，转速目标怎样沿六个节点过渡。|Drag across the graph to simulate a temperature change and follow the target speed between six control points.", "32|45|58|70|81|90", "25|32|46|62|82|100"],
            ["性能|Performance", "渲染或编译时，让曲线更早上扬。需要时可以把控制权交还给硬件。|Start ramping up earlier for rendering or builds. Return control to the hardware whenever you need to.", "32|45|58|70|81|90", "38|50|68|83|96|100"]
        ]
    },
    {
        slug: "tokentracker", anchor: "tokens", repo: "TokenTracker", name: "TokenTracker", category: "desktop",
        platform: "macOS · Windows · Linux", featured: true, art: "tokens", icon: "chart", color: "violet", download: true,
        parent: "xiufengsun/TokenTracker", site: "https://token.lcean.com/",
        kind: "AI 用量统计|AI usage", title: "每一次调用，都有数。|Know what your AI work costs.",
        intro: "从本地记录汇总 Claude Code、Codex、Cursor 和 Gemini CLI 的用量。看清 token 花在哪里，再决定是否同步到云端。|Bring local logs from Claude Code, Codex, Cursor and Gemini CLI together. See where tokens go and choose whether to sync.",
        start: "装好后照常使用编程工具，从菜单栏或托盘打开仪表盘。社区版可选云端，不登录也能在本机查看。|Keep using your coding tools and open the dashboard from the tray or menu bar. This community edition offers optional sync without requiring sign-in for local use.",
        topic: "从一次会话到一周用量|From a session to a week",
        steps: [
            ["Token 用量|Tokens", "读取用量、时间和模型名称，不需要把对话内容交给统计工具。|Measure token counts, time and model names without reading conversation content.", "1.86 M", "26|40|28|66|49|88|76"],
            ["费用估算|Estimates", "把用量换算成费用，比较不同工作日的开销。估算不等同于服务商账单。|Compare daily cost estimates. These figures are a guide, not a provider invoice.", "$ 12.40", "20|58|32|52|44|76|89"],
            ["模型分布|Models", "把不同模型放在一起比较，看清哪种工作负载占用了大部分预算。|Compare models side by side and spot where the largest share of your budget goes.", "3 个模型|3 models", "86|48|24"]
        ]
    },
    {
        slug: "rss-reader", anchor: "rss", repo: "RSS-Reader", name: "RSS Reader", category: "service",
        platform: "Web · Go", featured: true, art: "rss", icon: "rss", color: "orange",
        kind: "订阅与提醒|Feed monitoring", title: "只为在意的消息，响一声。|A quieter way to follow the news.",
        intro: "把分散的 RSS、Atom 和 JSON Feed 收到一处。文章标题命中关键词时，再把提醒送到你常用的聊天工具。|Collect RSS, Atom and JSON feeds in one place. Get a message only when a headline matches a keyword you follow.",
        start: "在自己的服务器上部署服务，添加订阅源和关键词。通知渠道可按需开启。|Run the service on your server, add feed URLs and set keywords. Enable only the notification channels you need.",
        topic: "一篇文章如何到达你手里|Follow a story from feed to inbox",
        steps: [
            ["订阅|Subscribe", "在阅读页浏览文章，顺便确认每个来源的拉取状态。|Read across sources and check the fetch status of each feed.", "设计周刊|Design Weekly", "RSS", "开源笔记|Open Source Notes", "Atom", "技术日报|Tech Daily", "JSON Feed"],
            ["筛选|Filter", "从「字体」切到「设计」，看看哪些文章标题会命中。|Switch from “Fonts” to “Design” to see which headlines match.", "可变字体入门|Variable type", "命中|Match", "设计系统手记|Design systems", "—", "中文字体排印|Chinese type", "命中|Match"],
            ["通知|Notify", "按需选择 Telegram、飞书或钉钉，不用一直打开阅读页等更新。|Choose Telegram, Feishu or DingTalk and close the reader while you wait.", "Telegram", "已开启|Active", "飞书|Feishu", "已开启|Active", "钉钉|DingTalk", "未开启|Off"]
        ]
    },
    {
        slug: "personal-erp", anchor: "assets", repo: "personal-erp", name: "Personal ERP", category: "service",
        platform: "Web", art: "wallet", icon: "wallet", color: "mint",
        kind: "个人资产管理|Personal finance", title: "哪一天，花得最多？|Which day cost the most?",
        intro: "日历里，每一天的高低代表收支金额。点开一格查账，拉远看整月的资金流向，再回到资产和负债。|See spending and income rise out of a calendar. Open one day to check the entries, or step back to see cash flow, assets and debt.",
        start: "部署自己的实例，从一个账户和第一笔收支开始。画面中的金额为虚构示例。|Start a self-hosted instance with one account and a first transaction. All amounts here are fictitious.",
        topic: "同一本账，三个视角|Three views of the same ledger",
        steps: [
            ["日常收支|Cash flow", "记录一顿午餐或一笔收入，再回看钱花在了哪里。|Log a lunch or a payment, then look back at where the money went.", "午餐|Lunch", "− ¥ 32", "地铁|Transit", "− ¥ 6", "稿费|Writing", "+ ¥ 800"],
            ["净资产|Net worth", "从总资产中扣除未偿负债，得到更贴近实际的余额。|See the difference between what you own and what you owe.", "资产|Assets", "¥ 80,000", "负债|Debt", "¥ 12,000", "净资产|Net worth", "¥ 68,000"],
            ["续费计划|Renewals", "把容易忘记的卡片还款日和订阅周期放在账本旁边。|Keep card due dates and subscription renewals alongside everyday spending.", "云存储|Storage", "03 / 06", "信用卡|Credit card", "03 / 12", "音乐|Music", "03 / 18"]
        ]
    },
    {
        slug: "local-navigation", anchor: "local", repo: "LocalNavigationPage", name: "Local Navigation", category: "service",
        platform: "Web · LAN", art: "compass", icon: "grid", color: "blue",
        kind: "本地导航页|Local start page", title: "局域网里，只记一个入口。|One address for your whole network.",
        intro: "把家里或工作室的服务、本地模型和工具整理在浏览器首页。常看的仪表盘也能直接嵌进去。|Organize services, local models and tools on a browser start page for your home or studio. Embed the dashboards you open every day.",
        start: "按照仓库的快速开始指南启动本地服务。先加一个常用地址，再试试 Ctrl + K 搜索。|Start the local service using the quick start guide. Add a favorite, then try Ctrl + K to find it.",
        topic: "从常用服务到本地模型|From daily services to local models",
        steps: [
            ["服务入口|Shortcuts", "按用途整理网址和端口，换台设备也不用重新翻书签。|Group URLs and ports by purpose instead of recreating bookmarks on each device.", "文件|Files", "NAS", "相册|Photos", "Gallery", "阅读|Reading", "RSS"],
            ["本地 AI|Local AI", "集中查看 Ollama 模型、MCP 服务和常用 Skills。|Keep Ollama models, MCP services and skills within reach.", "模型|Models", "Ollama", "工具|Tools", "MCP", "技能|Skills", "Skills"],
            ["面板|Dashboards", "让支持嵌入的状态页直接在导航里展开。|Open embeddable status pages without leaving the directory.", "网络|Network", "LAN", "容器|Containers", "Docker", "主机|Host", "CPU"]
        ]
    },
    {
        slug: "ggdesk", repo: "GGDesk", name: "GGDesk", category: "desktop",
        platform: "Windows", art: "rocket", icon: "launch", color: "indigo",
        kind: "桌面启动器|App launcher", title: "按下快捷键，接着做事。|Your next task is a keystroke away.",
        intro: "用 Ctrl + Alt + G 唤出搜索框。启动应用、找文件、切换窗口，顺手还能算个数。|Press Ctrl + Alt + G to launch apps, find a file, switch windows or run a quick calculation.",
        start: "Windows 版基于 WebView2。首次使用可先扫描开始菜单，再添加自己的快捷方式目录。|The Windows app uses WebView2. Start with a scan of the Start Menu and add custom shortcut folders as needed.",
        topic: "一个搜索框，三种用法|Three things to try in search",
        steps: [
            ["启动应用|Launch", "搜索程序名，在熟悉的原生图标里找到它。|Find programs by name and recognize their native icons.", "记事本|Notepad", "App", "画图|Paint", "App", "终端|Terminal", "App"],
            ["找文件|Files", "输入文件名，省去一层一层打开文件夹的步骤。|Search by filename instead of clicking through nested folders.", "brief.pdf", "Documents", "brief.txt", "Desktop", "brief.png", "Pictures"],
            ["计算|Calculate", "直接把搜索框当计算器，不用离开手头的窗口。|Evaluate an expression without leaving your active window.", "1920 / 2", "960", "12 * 24", "288", "1440 − 320", "1120"]
        ]
    },
    {
        slug: "bot-list", anchor: "components", repo: "BOT_list", name: "BOT_list", category: "service",
        platform: "Web · BOM", art: "chip", icon: "chip", color: "cyan",
        kind: "电子元器件看板|Components & BOM", title: "下单之前，先看看抽屉。|Check the drawer before you order.",
        intro: "把元器件库存、出入库记录和项目 BOM 放在一起。按型号对照需求，弄清下一块板还缺什么。|Put stock, movements and project BOMs side by side. Compare part numbers and quantities before ordering your next board.",
        start: "自托管后先录入常用器件，再建立项目物料表。这里使用虚构的型号和数量。|Host the dashboard, add parts, then build a bill of materials. The part names and quantities shown here are examples.",
        topic: "这批小板还缺多少料？|What’s missing for the next board?",
        steps: [
            ["库存|In stock", "先按型号翻一遍库存，确认手边已有的数量。|Look up the quantity on hand for each part number.", "R · 10 kΩ", "24", "C · 100 nF", "8", "LED · 0603", "12"],
            ["物料表|Project BOM", "为项目列出电阻、电容和指示灯的用量。|List the resistors, capacitors and LEDs needed for the project.", "R · 10 kΩ", "12", "C · 100 nF", "16", "LED · 0603", "4"],
            ["待补齐|To buy", "做一块还差八颗电容。改变制作数量，看看哪些器件需要补货。|One board needs eight more capacitors. Adjust the quantity to see what else runs short.", "R · 10 kΩ", "0", "C · 100 nF", "+ 8", "LED · 0603", "0"]
        ]
    },
    {
        slug: "solve-ai-ctf", repo: "solve-ai-ctf", name: "Solve AI CTF", category: "developer",
        platform: "Web · Docker", art: "flag", icon: "flag", color: "violet",
        kind: "CTF 竞赛工作台|CTF workbench", title: "比赛结束，思路还在。|Keep the reasoning after the contest.",
        intro: "把比赛题目、过程记录与赛后复盘串成一条时间线。重新打开一道题，还能知道当时为什么做了这个选择。|Keep challenge notes, decisions and post-contest reviews on one timeline. Revisit the reasoning behind each choice.",
        start: "参照仓库说明在本地运行工作台，用于有授权的竞赛或练习。|Follow the repository guide to run a local workspace for authorized competitions and practice.",
        topic: "一场比赛的记录|A record of a competition",
        steps: [
            ["整理题目|Organize", "用题目清单把赛程中的任务分开。|Keep the work for each challenge separate.", "Alpha", "09:00", "Beta", "09:15", "Gamma", "09:30"],
            ["过程记录|Journal", "把判断、验证和结论放回实际发生的时间顺序。|Place decisions, checks and conclusions in chronological order.", "想法|Idea", "10:06", "记录|Note", "10:24", "结论|Result", "10:40"],
            ["赛后复盘|Review", "回顾已完成的题目，记下下次值得保留的经验。|Review finished challenges and carry useful lessons into the next event.", "题目|Challenge", "Alpha", "用时|Duration", "40 min", "笔记|Notes", "3"]
        ]
    },
    {
        slug: "ftp-studio", repo: "ftp-studio", name: "FTP Studio", category: "desktop",
        platform: "Desktop · Python", icon: "folder", color: "orange",
        kind: "文件共享|File sharing", title: "共享哪个文件夹，自己说了算。|Choose exactly which folders to share.",
        intro: "在桌面窗口里选目录、分配 FTP 访问权限、查看实时传输。共享文件不用再手写配置。|Pick folders, set FTP permissions and watch transfers from a desktop window instead of editing configuration files.",
        start: "在受信任的网络使用。仓库分别提供 Python 桌面版和实验中的 Rust 重写版。|Use on a trusted network. The repository separates the Python desktop version from its experimental Rust rewrite.",
        topic: "从本地目录到文件传输|From folder to transfer",
        steps: [
            ["目录|Folders", "选择要共享的文件夹，保留其他文件的边界。|Share the chosen folders, not the rest of the disk.", "Design", "4 GB", "Photos", "8 GB", "Drop", "1 GB"],
            ["权限|Access", "区分只需下载的素材和允许上传的收件目录。|Separate read-only assets from a writable inbox.", "Design", "只读|Read", "Photos", "只读|Read", "Drop", "读写|Write"],
            ["传输|Transfers", "查看哪些文件正在传输，跟踪当前的进度。|Check which files are moving and how far they have travelled.", "cover.png", "100%", "photo.zip", "64%", "take.mov", "28%"]
        ]
    },
    {
        slug: "netpanel", anchor: "network", repo: "netpanel", name: "NetPanel", category: "service",
        platform: "Web · LAN", icon: "network", color: "teal",
        kind: "交换机管理|Switch management", title: "看清每一根线的另一头。|Know what’s on each port.",
        intro: "在同一个面板里管理多台局域网交换机。查看端口协商速率和历史变化，保留原厂管理页面。|Manage multiple LAN switches from one panel. Review port speeds and history while keeping each vendor’s interface available.",
        start: "先核对支持的交换机型号。面板通过设备现有的管理界面连接，不需要刷写固件。|Check the supported switch models first. NetPanel talks to the existing admin UI without flashing firmware.",
        topic: "沿着一条链路追溯|Trace a connection",
        steps: [
            ["设备|Switches", "把不同位置的交换机放在同一个设备列表中。|Group switches across rooms into one device list.", "工作间|Studio", "8 ports", "客厅|Lounge", "5 ports", "机柜|Rack", "16 ports"],
            ["端口|Ports", "查看连接状态，快速发现速率不符合预期的设备。|Spot links negotiating at a lower speed than expected.", "Port 01", "2.5 G", "Port 02", "1 G", "Port 03", "100 M"],
            ["历史|History", "对照端口之前的状态和变更时间。|Compare previous states against the time a link changed.", "09:30", "1 G", "10:45", "离线|Down", "10:46", "2.5 G"]
        ]
    },
    {
        slug: "tailnet-panel", repo: "tailnet-panel", name: "Tailnet Panel", category: "service",
        platform: "Web · Tailscale", icon: "nodes", color: "blue", download: true,
        kind: "组网状态|Tailnet status", title: "是直连，还是绕了一程？|Direct or relayed?",
        intro: "从本机的 tailscaled 读取设备和连接路径，在浏览器里对比直连、中继与各区域延迟。|Read device state from local tailscaled. Compare peer paths, relay regions and latency from a browser.",
        start: "在已加入 Tailscale 网络的设备上运行。部分管理功能需要额外授权。|Start on a device already joined to Tailscale. Some administrative features need additional authorization.",
        topic: "一条连接的三个线索|Three clues about a connection",
        steps: [
            ["设备|Devices", "先确认希望访问的设备是否在线。|Check that the device you want to reach is online.", "Laptop", "在线|Online", "Studio", "在线|Online", "Tablet", "离线|Offline"],
            ["路径|Paths", "对比对端的直连和中继状态。|See whether each peer is direct or relayed.", "Laptop", "Direct", "Studio", "DERP", "Tablet", "—"],
            ["延迟|Latency", "查看不同 DERP 区域的往返时间。|Compare round-trip times for DERP regions.", "Tokyo", "36 ms", "Singapore", "68 ms", "Sydney", "128 ms"]
        ]
    },
    {
        slug: "store-app-guard", anchor: "repair", repo: "FixStoreApps", name: "StoreAppGuard", category: "desktop",
        platform: "Windows · UWP / MSIX", icon: "shield", color: "blue", download: true,
        kind: "商店应用修复|App repair", title: "点了没反应？从启动记录找原因。|When a Store app won’t start.",
        intro: "在 Windows 托盘里关注商店应用的启动失败。先尝试影响较小的修复，需要动到应用数据时再询问。|Watch for failed Store app launches from the Windows tray. Try lighter repairs first and ask before touching app data.",
        start: "安装前核对 Windows 版本与权限要求。重要数据请先备份。|Check Windows and permission requirements before installation. Back up important app data first.",
        topic: "一次启动失败之后|After a failed launch",
        steps: [
            ["发现|Detect", "识别没有正常启动的应用和失败时间。|Identify which app failed and when.", "Notes", "09:25", "Photos", "10:15", "Weather", "13:08"],
            ["修复|Repair", "从较轻的处理方式开始，避免直接重置应用。|Start with lighter steps instead of immediately resetting an app.", "Notes", "已恢复|Restored", "Photos", "检查中|Checking", "Weather", "待处理|Pending"],
            ["确认|Confirm", "涉及用户数据的步骤留给你决定。|Decide whether to proceed with a change that affects data.", "应用|App", "Weather", "操作|Action", "重置|Reset", "状态|Status", "待确认|Confirm"]
        ]
    },
    {
        slug: "ufi-tools", repo: "UTools-Beautifier", name: "UTools Beautifier", category: "creative",
        platform: "ZTE F50 · UFI-TOOLS", icon: "signal", color: "indigo", download: true,
        kind: "随身路由器扩展|Router extensions", title: "给随身路由器一张新面孔。|A new face for a pocket router.",
        intro: "为中兴 F50 的 UFI-TOOLS 控制台换上更清晰的布局。按需添加插件管理、电话短信和运营商信息面板。|Refresh the ZTE F50 console with an updated interface, plugin organization, calls and messages, and carrier information.",
        start: "仅适用于对应版本的 F50 管理页面。四个插件独立提供，按需选用。|Check F50 console compatibility. The four independent plugins can be installed separately.",
        topic: "把常用功能放到顺手的位置|A workspace for your router",
        steps: [
            ["概览|Overview", "重新组织设备状态，减少在页面间切换。|Review router information in a reorganized dashboard.", "设备|Device", "F50", "网络|Network", "5G", "信号|Signal", "−82 dBm"],
            ["插件|Plugins", "给扩展分类，整理已经装好的小工具。|Organize the extensions already installed.", "界面|Theme", "UI", "消息|Messages", "SMS", "服务|Services", "SIM"],
            ["通信|Phone", "用独立面板查看电话、短信和运营商相关信息。|Use dedicated panels for calls, texts and carrier information.", "通话|Calls", "2", "短信|Messages", "6", "运营商|Carrier", "XXX"]
        ]
    },
    {
        slug: "xterminal", repo: "xterminal", name: "xterminal", category: "service",
        platform: "Linux · Go", icon: "pulse", color: "mint",
        kind: "Linux 系统面板|System dashboard", title: "一页看完主机近况。|Your Linux host at a glance.",
        intro: "一个 Go 源文件，内含网页和 JSON 接口。打开浏览器就能查看主机负载、存储和网络状态。|One Go source file includes a web UI and JSON API for load, storage and network statistics.",
        start: "在需要观察的 Linux 主机上运行，将管理界面留在自己的可信网络内。|Run on the Linux host you want to observe. Keep the dashboard inside your trusted network.",
        topic: "主机的实时切面|Inside the host",
        steps: [
            ["负载|Load", "查看处理器负载、温度和内存占用。|Review CPU load, temperature and memory use.", "CPU", "24%", "温度|Thermal", "52 °C", "RAM", "6.4 GB"],
            ["存储|Disks", "按文件系统核对剩余空间。|Compare free space by filesystem.", "Root", "42 GB", "Data", "320 GB", "Backup", "1.2 TB"],
            ["网络|Network", "查看网络接口收发总量与连接数。|Inspect network traffic totals and socket counts.", "RX", "26 GB", "TX", "9 GB", "TCP", "74"]
        ]
    },
    {
        slug: "docker-status", repo: "DockerStatusWeb", name: "Docker Status", category: "service",
        platform: "Web · Flask", icon: "box", color: "blue",
        kind: "容器监测|Container monitor", title: "主机忙，忙在哪个容器？|Which container is keeping the host busy?",
        intro: "把整机资源和每个 Docker 容器的用量放在同一页，找出 CPU、内存或网络开销来自哪里。|Compare host resources with individual Docker containers to see where CPU, memory and network traffic go.",
        start: "需要访问本机 Docker Engine。只在可信的管理环境中运行。|Requires access to the local Docker Engine. Run in a trusted administration environment.",
        topic: "按资源查看示例容器|Compare resources by container",
        steps: [
            ["CPU", "比较同时运行的服务正在使用多少处理时间。|Compare CPU use across running services.", "web", "8%", "worker", "46%", "db", "12%"],
            ["内存|Memory", "区分计算繁忙的任务和常驻内存较大的服务。|Tell a compute-heavy job from a memory-heavy service.", "web", "164 MB", "worker", "512 MB", "db", "1.4 GB"],
            ["网络|Network", "从容器流量找到传输量大的任务。|Use container traffic to spot large transfers.", "web", "2.7 GB", "worker", "76 MB", "db", "452 MB"]
        ]
    },
    {
        slug: "navigation-index", repo: "Navigation_Index", name: "Navigation Index", category: "creative",
        platform: "Web", icon: "compass", color: "teal", site: "https://www.lcean.com/",
        kind: "个人主页|Personal homepage", title: "给互联网留一个自己的角落。|A personal corner of the internet.",
        intro: "用中英文查找站点与项目，浏览作品示例和公开目录。|Search sites and projects in English or Chinese and explore working examples in the public gallery.",
        start: "直接访问线上主页体验。也可以从仓库复制静态模板，换成自己的内容。|Visit the live homepage or adapt the static template with your own content.",
        topic: "从首页出发|Start at the homepage",
        steps: [
            ["欢迎页|Welcome", "在昼夜主题和中英文之间切换。|Choose a light or dark palette and a reading language.", "中文|Chinese", "中", "English", "EN", "主题|Theme", "自动|Auto"],
            ["站点|Directory", "按用途筛选站点，也可以直接搜索。|Filter sites by purpose or search the directory.", "项目|Products", "Studio", "文章|Writing", "Blog", "代码|Code", "GitHub"],
            ["关于|About", "在个人介绍和时间线里读到站点背后的故事。|Learn about the person behind the site and how it evolved.", "关于我|About", "Profile", "时间线|History", "Timeline", "更多|More", "More"]
        ]
    },
    {
        slug: "countdown", repo: "Countdown", name: "Countdown", category: "creative",
        platform: "Web", icon: "clock", color: "violet",
        kind: "新年倒计时|New Year countdown", title: "这一年，走到了哪一秒？|How much of this year is left?",
        intro: "在浏览器里看新年倒计时和本年度进度。无需服务端，也不用手工改下一年的日期。|Watch the time to New Year and the progress of this year. No backend or manual date changes.",
        start: "打开静态页面即可，显示时间以访问设备的本地时钟为准。|Open the static page. It uses the local clock on the viewing device.",
        topic: "一年的三帧画面|Three moments in a year",
        steps: [
            ["一月|January", "从元旦零点开始，新一年的进度归零。|At midnight on January 1, a new year begins.", "01 / 01", "00:00", "剩余天数|Days left", "365", "进度|Progress", "0%"],
            ["七月|July", "年中时，把已经过的日子和剩下的时间放在一起看。|At midyear, see elapsed and remaining time together.", "07 / 01", "00:00", "剩余天数|Days left", "184", "进度|Progress", "49.6%"],
            ["跨年夜|New Year’s Eve", "最后十秒，让倒计时陪你等到下一年。|Count the last ten seconds into the next year.", "12 / 31", "23:59:50", "剩余秒数|Seconds", "10", "进度|Progress", "99.99%"]
        ]
    },
    {
        slug: "cron-expression", repo: "CronExpression", name: "CronExpression", category: "developer",
        platform: "Python · Tkinter", icon: "calendar", color: "indigo",
        kind: "定时表达式|Cron builder", title: "改了计划，哪些时刻会变？|Which trigger times would change?",
        intro: "预览五或六字段 Cron，比较两条计划的新增、移除和重叠时刻。|Preview five- or six-field cron schedules and compare shared, added and removed times.",
        start: "桌面点击「比较两条计划」，也可以用命令行或只读 MCP。按本地时间计算，保留原有计划。|Compare in the desktop app, the CLI or read-only MCP. All calculations use local wall time.",
        topic: "从每 15 分钟改成每 20 分钟|From every 15 minutes to every 20",
        steps: [
            ["区间|Window", "从早上九点后比较到十点整。|Compare runs after 09:00 through 10:00.", "开始后|After", "09:00", "截至|Through", "10:00", "共同|Shared", "10:00"],
            ["原计划|Original", "每隔 15 分钟一次，一小时内触发 4 次。|An interval of 15 minutes produces four triggers.", "分|Minute", "*/15", "次数|Runs", "4", "移除|Removed", "3"],
            ["新计划|Proposed", "新增 09:20 和 09:40。十点整保留。|Add 09:20 and 09:40, keeping 10:00.", "分|Minute", "*/20", "次数|Runs", "3", "新增|Added", "2"]
        ]
    },
    {
        slug: "steam-library", repo: "Steam_Inventory_List", name: "Steam Inventory", category: "creative",
        platform: "Python · CSV", icon: "game", color: "blue",
        kind: "游戏库整理|Library export", title: "把游戏时光，存成一张表。|Your game library in a spreadsheet.",
        intro: "按游玩时长整理公开 Steam 游戏库。也可以读取保存的页面，把游戏和成就信息带进 CSV。|Sort a public Steam library by playtime or turn a saved library page into a CSV with game and achievement data.",
        start: "仅处理可公开查看的游戏库。选择在线读取脚本，或用本地保存的页面转换。|Use a publicly visible library. Choose the online reader or convert a previously saved page.",
        topic: "从游戏库到表格|From library to CSV",
        steps: [
            ["游玩时长|Playtime", "按累计时长列出常玩的游戏。|Rank the games you play by total hours.", "Orbit", "106 h", "Skybound", "42 h", "Fern", "16 h"],
            ["成就|Achievements", "从保存的页面中整理每款游戏的成就数据。|Read achievement data from the saved page.", "Orbit", "36 / 48", "Skybound", "8 / 12", "Fern", "5 / 10"],
            ["导出|Export", "存成 CSV，在自己喜欢的表格软件里继续筛选。|Keep filtering the CSV in your favorite spreadsheet app.", "文件|File", "games.csv", "记录|Rows", "3", "格式|Format", "CSV"]
        ]
    },
    {
        slug: "selection-menu", repo: "EnhancedTextSelectionMenu", name: "ETSMenu", category: "creative",
        platform: "Tampermonkey · Violentmonkey", icon: "cursor", color: "orange",
        kind: "浏览器划词菜单|Selection menu", title: "选中一句话，下一步就在手边。|Select text and act on it.",
        intro: "选中文字后，就地搜索、复制、翻译或打开链接。少在阅读页、剪贴板和新标签之间来回切换。|Search, copy, translate or open links directly from selected text. Stay close to what you’re reading.",
        start: "需要兼容的浏览器用户脚本管理器。安装前检查脚本适用的网站范围。|Use a compatible userscript manager and review the site permissions before installing.",
        topic: "选中之后|After you select",
        steps: [
            ["搜索|Search", "用选中的短语发起常规搜索或图片搜索。|Start a web or image search with the selected phrase.", "选中|Text", "Aurora", "网页|Web", "Search", "图片|Images", "Search"],
            ["复制|Copy", "提取一段想记下的文字。|Copy just the passage you want to keep.", "文本|Text", "Design notes", "动作|Action", "Copy", "目标|Target", "剪贴板|Clipboard"],
            ["翻译|Translate", "遇到生词时从浮动菜单打开翻译。|Reach translation from the selection menu.", "原文|Source", "Aurora", "语言|Language", "EN · ZH", "译文|Result", "极光"]
        ]
    },
    {
        slug: "linux-clean", repo: "LinuxClean", name: "LinuxClean", category: "developer",
        platform: "Debian · Ubuntu", icon: "clean", color: "mint",
        kind: "系统清理|System cleanup", title: "先看清，再清理。|See what goes before it goes.",
        intro: "从系统状态报告开始，预览候选文件、核对影响范围，再确认要执行的清理。|Start with a system report, inspect eligible files and review the scope before confirming a cleanup.",
        start: "适用于 Debian、Ubuntu 等系统。首次建议只运行预览，确认计划符合预期。|For Debian and Ubuntu-like systems. Start with a dry run and check the plan before proceeding.",
        topic: "确认之前的检查|Before confirmation",
        steps: [
            ["报告|Report", "了解磁盘使用情况，判断是否真的需要清理。|Check disk usage to decide whether cleanup is needed.", "总容量|Total", "128 GB", "已用|Used", "104 GB", "可用|Free", "24 GB"],
            ["范围|Scope", "按需求选择快速、标准或自定义模式。|Select a quick, standard or custom cleanup.", "快速|Quick", "420 MB", "标准|Standard", "1.8 GB", "自定义|Custom", "860 MB"],
            ["预览|Preview", "模拟列出候选项，不对磁盘作更改。|Preview candidates without changing the disk.", "模式|Mode", "Dry run", "候选项|Candidates", "24", "已删除|Deleted", "0"]
        ]
    },
    {
        slug: "init-system", repo: "initsystem", name: "InitSystem", category: "developer",
        platform: "Linux · Zsh", icon: "terminal", color: "cyan",
        kind: "终端初始化|Shell setup", title: "换台机器，还是熟悉的终端。|A familiar shell on a new machine.",
        intro: "检测可用包管理器和镜像，安装 Zsh、Oh My Zsh 与常用插件，同时记录哪些内容由脚本管理。|Detect the available package manager and mirror, install Zsh with Oh My Zsh and plugins, and track the changes.",
        start: "先查看脚本会管理的内容，并备份已有终端配置。|Review the managed changes and back up existing shell settings before starting.",
        topic: "一套可追溯的终端环境|A setup you can trace",
        steps: [
            ["检测|Detect", "判断当前系统可用的安装方式。|Identify which package manager and mirror are available.", "系统|System", "Linux", "包管理|Packages", "APT", "镜像|Mirror", "可用|Ready"],
            ["安装|Install", "让新的 Shell、配置框架和插件就位。|Set up the shell, framework and plugins together.", "Shell", "Zsh", "框架|Framework", "Oh My Zsh", "插件|Plugins", "已安装|Installed"],
            ["记录|Track", "根据状态记录区分原有配置和脚本添加的内容。|Use recorded state to distinguish previous settings from new ones.", "原有配置|Existing", "保留|Keep", "新增项|Added", "记录|Track", "管理范围|Scope", "本次安装|This setup"]
        ]
    },
    {
        slug: "upload-to-github", repo: "UploadToGithub", name: "UploadToGithub", category: "developer",
        platform: "Python · Git", icon: "upload", color: "violet",
        kind: "Git 提交助手|Git assistant", title: "推送之前，先过一遍改动。|Review the diff before you push.",
        intro: "在一个交互式命令行流程里，检查仓库、预览变更，再依次暂存、提交和推送。|Check your repository, inspect changes, then stage, commit and push in one interactive command-line flow.",
        start: "在自己的 Git 工作副本中使用。推送前确认目标分支与文件清单。|Use inside your Git checkout. Double-check the target branch and file list before pushing.",
        topic: "一次提交的三个关口|Three checkpoints for a commit",
        steps: [
            ["仓库|Repository", "先对照当前工作目录和远端。|Verify the current working copy and remote.", "目录|Folder", "sample-app", "远端|Remote", "origin", "分支|Branch", "feature"],
            ["文件|Files", "查看哪些文件被修改，哪些刚加入。|See what changed and which files are new.", "index.html", "M", "style.css", "M", "notes.md", "A"],
            ["提交|Commit", "确认提交说明，再决定是否推送。|Review the message before choosing to push.", "说明|Message", "Update UI", "文件|Files", "3", "推送|Push", "待确认|Pending"]
        ]
    },
    {
        slug: "code-snippet", repo: "CodeSnippet", name: "CodeSnippet", category: "developer",
        platform: "Python · Bash", icon: "code", color: "indigo",
        guide: {tag:"v2.1.0", revision:"732a8c334a3d4c7e3613464b03205fa9ab34ef21"},
        kind: "可运行示例|Runnable examples", title: "从一个用例开始。|Start with one working example.",
        intro: "选用独立的 Python、Bash 启动示例，或验证 Flask 应用工厂。|Reuse Python and Bash startup examples or test a Flask app factory.",
        start: "先运行示例和测试。只需要结构化输出时，使用 Python 例子的 --json 选项即可。|Run the example and its tests. For structured output, use --json in the Python example.",
        topic: "选择要复用的行为|Choose what to reuse",
        steps: [
            ["Python", "离线查看版本，或把 JSON 输出交给下一步。|Read the version offline or pass JSON to the next step.", "版本|Version", "--version", "管道|Pipe", "--json", "联网|Network", "按需|Opt-in"],
            ["Bash", "在已有脚本里加载提示函数，保留原来的 Shell 选项。|Source the status function without changing your shell options.", "加载|Load", "source", "提示|Function", "print_status", "重定向|Redirect", "纯文本|Text"],
            ["Flask", "分别创建两个应用，检查配置和日志独立生效。|Create two apps and verify their settings and logging independently.", "入口|Entry", "create_app", "实例|Instances", "2", "数据库|Storage", "SQLite"]
        ]
    },
    {
        slug: "random-characters", repo: "RandomCharacterGeneration", name: "Random Characters", category: "developer",
        platform: "Python · Tkinter", icon: "dice", color: "orange",
        kind: "随机字符生成|Random strings", title: "长度、字符集，按需组合。|Choose the alphabet and the length.",
        intro: "通过命令行、桌面窗口或 Python 函数生成随机字符串。三种入口使用相同的生成逻辑。|Generate random strings from a terminal, desktop window or Python function, all backed by the same generator.",
        start: "在本地运行 Python 工具。页面只展示选项，不在这里生成或收集密码。|Run locally with Python. The examples here show settings only and never collect or generate passwords.",
        topic: "选一个顺手的入口|Choose an interface",
        steps: [
            ["桌面|Window", "在图形窗口里选定字符范围。|Pick character groups in a graphical window.", "长度|Length", "16", "数字|Digits", "开启|On", "字母|Letters", "开启|On"],
            ["命令行|Terminal", "在终端里指定需要的长度与字符集。|Choose a length and character set in the terminal.", "长度|Length", "24", "字母|Letters", "开启|On", "符号|Symbols", "开启|On"],
            ["Python", "把同一套生成逻辑引入自己的程序。|Import the generator into a Python program.", "接口|Interface", "Python", "来源|Source", "SystemRandom", "返回值|Return", "str"]
        ]
    },
    {
        slug: "openclaw-sync", repo: "openclaw-sync", name: "OpenClaw Sync", category: "developer",
        platform: "Git · OpenClaw", icon: "sync", color: "teal",
        kind: "工作区同步|Workspace sync", title: "给配置也留一份变更记录。|A revision history for your workspace.",
        intro: "预览 OpenClaw 配置目录的变化，再用 Git 在设备间同步。随时知道本地与远端相差几次提交。|Preview OpenClaw configuration changes and sync them with Git. Check how far the local and remote histories differ.",
        start: "使用自己控制的私有仓库。先排除凭据和个人数据，再预览将要同步的文件。|Use a private repository you control. Exclude secrets and personal data before previewing the files.",
        topic: "先核对，再同步|Review, then sync",
        steps: [
            ["状态|Status", "对比本地分支和远端的进度。|Compare local and remote branch history.", "分支|Branch", "main", "领先|Ahead", "2", "落后|Behind", "0"],
            ["预览|Preview", "预览新增和修改的路径。|Inspect new and changed paths before committing.", "guide.md", "M", "style.md", "A", "notes.md", "M"],
            ["历史|History", "查看最近提交，了解上一台设备做了什么。|Check recent commits made from another device.", "10:30", "Guide", "13:20", "Style", "15:45", "Notes"]
        ]
    },
    {
        slug: "routing-lists", repo: "proxy-filter-rules", name: "Routing Lists", category: "developer",
        platform: "Surge · Quantumult X", icon: "route", color: "blue",
        kind: "规则清单|Rule library", title: "按服务整理网络规则。|Network lists organized by service.",
        intro: "把常用网络服务的规则分门别类，按客户端格式和用途查阅对应的列表。|Browse service-specific network lists by category and client format.",
        start: "使用前核对清单来源、更新时间及客户端支持的格式。|Check each list’s source, update time and supported client format.",
        topic: "快速查阅清单|Browse the library",
        steps: [
            ["分类|Categories", "从服务场景进入对应类型。|Browse by service category.", "开发|Development", "Dev", "媒体|Media", "Media", "游戏|Games", "Games"],
            ["格式|Formats", "区分不同客户端适用的清单。|Check which list belongs to which client.", "客户端|Client", "Surge", "客户端|Client", "Quantumult X", "文件|File", ".list"],
            ["来源|Sources", "在仓库说明中核对来源和维护信息。|Check sources and maintenance notes in the repository.", "说明|Guide", "README", "历史|Changes", "Git", "清单|Lists", "Files"]
        ]
    },
    {
        slug: "qinglong-scripts", repo: "qinglong-scripts", name: "QingLong Scripts", category: "developer",
        platform: "Python · JavaScript", icon: "repeat", color: "mint",
        kind: "定时脚本|Scheduled scripts", title: "把日常任务放进日程。|Put routine tasks on a schedule.",
        intro: "一组面向青龙面板的独立脚本，分别给出运行环境和任务调度说明。|A collection of independent scripts for QingLong Panel with per-task setup and schedule notes.",
        start: "按需查看单个脚本及其依赖，只运行你有权执行且符合服务条款的任务。|Review each script and its dependencies. Run only permitted tasks in accordance with service terms.",
        topic: "了解一项任务|Anatomy of a task",
        steps: [
            ["选择|Choose", "从清单选择需要了解的任务。|Choose a task from the collection.", "任务 A|Task A", "JS", "任务 B|Task B", "Python", "任务 C|Task C", "JS"],
            ["环境|Runtime", "检查运行环境和依赖是否齐全。|Check the required runtime and dependencies.", "语言|Language", "JavaScript", "运行时|Runtime", "Node.js", "面板|Panel", "QingLong"],
            ["计划|Schedule", "对照脚本说明查看运行周期。|Review the schedule documented for each script.", "周期|Interval", "每日|Daily", "时间|Time", "08:30", "状态|Status", "未启用|Disabled"]
        ]
    },
    {
        slug: "md-link-check", repo: "md-link-check", name: "md-link-check", category: "developer",
        platform: "Python · CI", icon: "link", color: "cyan",
        guide: {tag:"v0.3.0", revision:"e481a4dd2bcd2df8f430e663e6253c022e128435"},
        kind: "文档链接检查|Markdown link checker", title: "移动一页，会影响哪里？|What breaks if a page moves?",
        intro: "查找引用、预演文档迁移，或用只读 MCP 核对 Markdown 链接。|Find backlinks, preview moves or check Markdown links with a read-only MCP server.",
        start: "在项目根目录运行 md-link-check --offline . --backlinks README.md，先看哪些页面引用了它。|In the project root, run md-link-check --offline . --backlinks README.md to see which pages link to it.",
        topic: "迁移一篇文档|Move a document",
        steps: [
            ["引用|References", "查看哪些文档引用了旧路径，按原文件和行号定位。|Locate incoming links by file and line.", "页面|Page", "intro.md", "引用|Links", "5", "联网|Network", "关闭|Off"],
            ["预演|Preview", "移动到另一个目录后，页内指向其他文件的路径也可能要改。|Check outgoing paths as well as links to the moved page.", "目标|Folder", "guide/", "需修改|Changes", "6", "已写入|Writes", "0"],
            ["复查|Recheck", "按建议替换路径，保留参数和锚点，再检查变更后的目录。|Keep queries and anchors, then rescan the edited directory.", "检查|Check", "--offline", "新增问题|New issues", "0", "报告|Report", "JSON"]
        ]
    },
    {
        slug: "dashplay", repo: "DashPlay", name: "DashPlay", category: "community",
        parent: "yizhixiaoheigou/DashPlay", platform: "Web · CarPlay", icon: "car", color: "cyan",
        kind: "车载浏览器|In-car browser", title: "从车机浏览器了解 CarPlay。|CarPlay in a car browser.",
        intro: "DashPlay 探索通过车载浏览器使用 CarPlay，提供面向玩客云与斐讯 N1 的方案。|DashPlay brings CarPlay to an in-car browser, with options for OneCloud and Phicomm N1.",
        start: "设备兼容性和固件说明以上游为准。请在停车状态下了解和设置。|Refer to the upstream project for firmware and device compatibility. Set up only while parked.",
        topic: "项目适配范围|What the project covers",
        steps: [
            ["硬件|Hardware", "上游列出了对应的设备和固件。|Check the upstream device and firmware list.", "设备 A|Device A", "OneCloud", "设备 B|Device B", "N1", "界面|Interface", "Web"],
            ["连接|Connection", "查阅有线和无线方案的不同要求。|Compare requirements for wired and wireless use.", "有线|Cable", "USB", "无线|Wireless", "Wi-Fi", "兼容性|Compatibility", "见上游|Upstream"],
            ["界面|Display", "以车机浏览器作为显示入口。|Use the in-car browser as a display.", "平台|Platform", "CarPlay", "界面|View", "Browser", "文档|Docs", "README"]
        ]
    },
    {
        slug: "lite-monitor", repo: "LiteMonitor", name: "LiteMonitor", category: "community",
        parent: "Diorser/LiteMonitor", platform: "Windows", icon: "monitor", color: "mint",
        kind: "任务栏监控|Taskbar monitor", title: "把硬件状态放进任务栏。|Hardware stats in the taskbar.",
        intro: "在 Windows 桌面或任务栏常驻显示 CPU、GPU、内存和网络指标，可自定义显示内容。|Keep CPU, GPU, memory and network readings visible on the Windows desktop or taskbar. Choose the metrics you want.",
        start: "请前往上游查看 Windows 版本要求、插件说明与正式下载。|See the upstream release for Windows requirements, downloads and plugin documentation.",
        topic: "能放进任务栏的读数|A few useful readings",
        steps: [
            ["性能|Performance", "查看处理器和显卡的负载。|Watch processor and graphics load.", "CPU", "28%", "GPU", "42%", "FPS", "60"],
            ["存储|Storage", "把内存和磁盘用量放到一起。|Compare memory and disk usage.", "RAM", "54%", "C:", "61%", "D:", "42%"],
            ["网络|Network", "随时查看传输速度。|Watch current network speed.", "下载|Down", "8.2 MB/s", "上传|Up", "1.6 MB/s", "接口|Interface", "Wi-Fi"]
        ]
    },
    {
        slug: "hermes-agent", repo: "hermes-agent", name: "Hermes Agent", category: "community",
        parent: "NousResearch/hermes-agent", platform: "Python · AI", icon: "spark", color: "orange",
        kind: "个人 AI 助手|Personal AI agent", title: "让常做的任务，留下经验。|Carry lessons from one task to the next.",
        intro: "Nous Research 的开源智能助手，围绕会话、记忆和能反复使用的技能组织日常工作。|An open-source agent by Nous Research that organizes work around conversations, memory and reusable skills.",
        start: "安装前请阅读上游文档，了解模型要求以及工具的访问范围。|Review the upstream guide for model requirements and tool permissions before setup.",
        topic: "一个研究任务的例子|A research example",
        steps: [
            ["会话|Session", "先说清需要整理的材料和输出形式。|Specify the source material and desired format.", "主题|Topic", "Design", "材料|Sources", "3", "输出|Output", "笔记|Notes"],
            ["偏好|Preferences", "让之后的会话能用到常用偏好。|Bring recurring preferences into later conversations.", "语言|Language", "中文|English", "格式|Format", "Markdown", "篇幅|Length", "简短|Brief"],
            ["技能|Skills", "把反复出现的整理方法归纳成技能。|Turn a repeated workflow into a reusable skill.", "收集|Collect", "Sources", "归纳|Summarize", "Outline", "排版|Format", "Notes"]
        ]
    },
    {
        slug: "riscv-boards", repo: "riscv-board-wandering", name: "RISC-V Board Wandering", category: "community",
        parent: "rv2036/riscv-board-wandering", platform: "RISC-V", icon: "board", color: "indigo",
        kind: "开发板漂流|Board sharing", title: "一块开发板，接力去往下一站。|A development board on the move.",
        intro: "甲辰计划的一部分。用开发板漂流的方式，让更多人有机会接触真实的 RISC-V 硬件。|Part of the Jiachen Project. Shared development boards give more people a chance to try real RISC-V hardware.",
        start: "参与要求、板卡清单与最新安排请前往上游项目确认。|Check the upstream project for participation details, available boards and current arrangements.",
        topic: "一次漂流的示意|An example journey",
        steps: [
            ["了解|Discover", "阅读计划说明，了解可以接触的硬件。|Read about the initiative and hardware.", "架构|Architecture", "RISC-V", "设备|Device", "开发板|Board", "项目|Initiative", "甲辰|Jiachen"],
            ["体验|Explore", "在真实开发板上记录一次实验。|Document an experiment on a physical board.", "系统|System", "Linux", "语言|Language", "C", "笔记|Notes", "Markdown"],
            ["分享|Share", "整理体验与注意事项，让下一位参与者受益。|Share notes that can help the next participant.", "说明|Guide", "README", "例子|Example", "Demo", "记录|Log", "Notes"]
        ]
    },
    {
        slug: "mountmate", repo: "mountmate", name: "MountMate", category: "community",
        parent: "homielab/mountmate", platform: "macOS", icon: "drive", color: "blue",
        kind: "外置磁盘管理|External drives", title: "菜单栏里的外置磁盘。|External drives in your menu bar.",
        intro: "一款轻量的 macOS 菜单栏工具，让外置磁盘的日常管理更顺手。|A small macOS menu bar utility that keeps external drives within easy reach.",
        start: "请从上游项目确认支持的 macOS 版本和安装方式。|Check the upstream project for supported macOS versions and installation.",
        topic: "三个常见的移动存储场景|Three portable storage workflows",
        steps: [
            ["摄影|Photography", "区分相机存储卡和照片归档盘。|Distinguish a camera card from a photo archive.", "Camera", "SD", "Photos", "SSD", "Archive", "HDD"],
            ["办公|Work", "辨认需要带走的工作盘。|Identify the work drive you want to take with you.", "Work", "SSD", "Export", "USB", "Backup", "HDD"],
            ["备份|Backup", "核对外接磁盘名称再进行操作。|Check volume names before managing an external drive.", "Primary", "SSD", "Mirror", "HDD", "Portable", "USB"]
        ]
    }
];
