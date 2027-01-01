// Reviewed, unedited public captures, pinned to their revisions in SCREENS.md.
// A single capture can have light/dark and/or localized versions with identical geometry.
export const screens = {
    "lite-monitor": {
        taskbar: { caption: "两行指标 · 悬浮窗与任务栏|Two rows of stats · floating panel and taskbar", width: 707, height: 203, src: "lite-monitor--overview3.png" }
    },
    "fanspeed": {
        dashboard: { caption: "实时仪表盘 · 风扇与温度|Dashboard · speed and temperature", width: 1160, height: 840, src: "fanspeed--dashboard.png", dark: "fanspeed--dark.png" },
        curve: { caption: "风扇控制 · 六点温控曲线|Fan control · six temperature points", width: 1160, height: 840, src: "fanspeed--curve.png" },
        modes: { caption: "快捷模式 · 按负载切换|Profiles · switch with the workload", width: 1160, height: 840, src: "fanspeed--modes.png", dark: "fanspeed--modes-dark.png" }
    },
    "tokentracker": {
        overview: { caption: "仪表盘 · 用量、费用与热力图|Dashboard · totals, costs and activity", width: 1440, height: 640, src: "tokentracker--zh-dashboard-light.png", dark: "tokentracker--zh-dashboard-dark.png", en: "tokentracker--en-dashboard-light.png", enDark: "tokentracker--en-dashboard-dark.png" }
    },
    "personal-erp": {
        month: { caption: "金额日历 · 十二月|Spending calendar · December", width: 2880, height: 1900, src: "personal-erp--calendar.webp", dark: "personal-erp--calendar-dark.webp" },
        calendar: { caption: "选中 12 月 19 日|Choose December 19", width: 780, height: 1692, src: "personal-erp--calendar-mobile.png" },
        day: { caption: "查看当天的行程和消费|See that day’s trip and spending", width: 780, height: 1692, src: "personal-erp--day-mobile.webp" },
        ledger: { caption: "核对两笔明细|Review the two entries", width: 780, height: 1692, src: "personal-erp--ledger-mobile.webp" },
        flow: { caption: "收支流向 · 每一笔的去处|Cash flow · where it went", width: 2025, height: 1437, src: "personal-erp--money-flow.webp" }
    },
    "local-navigation": {
        home: { caption: "首页 · 聚焦搜索|Home · focus on search", width: 1424, height: 849, src: "local-navigation--home-day.png" },
        services: { caption: "导航 · 按分类打开服务|Directory · services by category", width: 1424, height: 849, src: "local-navigation--navigation-day.png" }
    },
    "ggdesk": {
        launcher: { caption: "快捷启动 · 应用列表|Quick launch · application list", width: 1280, height: 820, src: "ggdesk--launcher-preview.png" }
    },
    "bot-list": {
        mobile: { caption: "移动端 · 库存动态|Mobile · stock movements", width: 390, height: 844, src: "bot-list--05-mobile-dark.png" }
    },
    "solve-ai-ctf": {
        overview: { caption: "比赛总览|Contest overview", width: 1600, height: 900, src: "solve-ai-ctf--overview.png" },
        board: { caption: "项目看板|Project board", width: 1600, height: 900, src: "solve-ai-ctf--board.png" },
        timeline: { caption: "事件时间线|Event history", width: 1600, height: 900, src: "solve-ai-ctf--timeline.png" }
    },
    "netpanel": {
        switches: { caption: "交换机概览 · 模拟设备|Switch dashboard · simulated devices", width: 1440, height: 900, src: "netpanel--dashboard.png", dark: "netpanel--dashboard-dark.png" },
        ports: { caption: "端口详情 · 模拟设备|Port details · simulated devices", width: 1440, height: 1150, src: "netpanel--device-overview.png", dark: "netpanel--device-overview-dark.png" }
    },
    "store-app-guard": {
        health: { caption: "状态速览|Status at a glance", width: 1100, height: 250, src: "store-app-guard--home.png", dark: "store-app-guard--home-dark.png" },
        settings: { caption: "设置 · 修复选项|Settings · repair preferences", width: 1160, height: 760, src: "store-app-guard--settings.png", dark: "store-app-guard--settings-dark.png" }
    },
    "docker-status": {
        host: { caption: "主机与容器用量|Host and container usage", width: 1260, height: 1048, src: "docker-status--dashboard.png" }
    },
    "countdown": {
        year: { caption: "新年倒计时 · 仓库实图|New Year countdown · repository capture", width: 1240, height: 784, src: "countdown--screenshot.png" }
    },
    "mountmate": {
        menu: { caption: "菜单栏 · 外置磁盘|Menu bar · external disks", width: 366, height: 502, src: "mountmate--light.png", dark: "mountmate--dark.png" }
    },
    "xterminal": {
        host: { caption: "系统概览 · 负载和磁盘|System overview · load and storage", width: 1280, height: 991, src: "xterminal--preview.png" }
    },
    "tailnet-panel": {
        route: { caption: "网络路径 · 模拟网络|Network path · simulated network", width: 1440, height: 1000, src: "tailnet-panel--network.png" }
    }
};

export const landscapes = ["hero-landscape-day.webp", "hero-landscape-night.webp"];
export const screenFiles = Object.values(screens).flatMap(group => Object.values(group).flatMap(item =>
    [item.src, item.dark, item.en, item.enDark].filter(Boolean)
)).concat(landscapes);
