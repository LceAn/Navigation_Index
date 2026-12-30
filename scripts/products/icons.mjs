// Small monoline symbols use the current foreground and never load a web font.
const paths = {
    moon: "M21 14a9.2 9.2 0 0 1-11-11A9.2 9.2 0 1 0 21 14ZM18 3v5m-2.5-2.5h5",
    sun: "M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5",
    search: "M17.5 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0Zm-2 5.5 5 5",
    lock: "M7 10V8a5 5 0 0 1 10 0v2M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2Zm6 5v2",
    copy: "M11 9h8q2 0 2 2v8q0 2-2 2h-8q-2 0-2-2v-8q0-2 2-2Zm-6 6q-2 0-2-2V5q0-2 2-2h8q2 0 2 2",
    check: "m4 12 5 5L20 6",
    windows: "M3 4.8 11 3.7v7.2H3ZM13.3 3.4 21 2.3v8.6h-7.7ZM3 13h8v7.3l-8-1Zm10.3 0H21v8.7l-7.7-1Z",
    fan: "M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm-4-1C5 4 13 1 15 4c1 2-2 2-2 6m1 0c7-5 10 3 7 5-2 1-2-2-7-2m0 1c5 7-3 10-5 7-1-2 2-2 2-7m-1 0c-7 5-10-3-7-5 2-1 2 2 7 2",
    chart: "M4 19v-5m5 5V9m5 10V4m5 15V7",
    rss: "M4 5a15 15 0 0 1 15 15M4 11a9 9 0 0 1 9 9m-6 0a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0Z",
    wallet: "M4 7.5 16 3q2-.8 2 1v3M5 7h14q2 0 2 2v9q0 2-2 2H5q-2 0-2-2V9q0-2 2-2Zm16 5h-5a1.8 1.8 0 0 0 0 3.6h5",
    grid: "M4 4h6v6H4Zm10 0h6v6h-6ZM4 14h6v6H4Zm10 0h6v6h-6Z",
    launch: "M9 15 6 12Q12 2 21 3q1 8-9 15Zm-2-4-4 .5L6 7h4m3 10-.5 4.5L17 18v-4M3.5 20.5l3-3M16 9a1 1 0 1 1-2 0 1 1 0 1 1 2 0Z",
    chip: "M5 5h14v14H5Zm4 4h6v6H9ZM8 2v3m4-3v3m4-3v3M8 19v3m4-3v3m4-3v3M2 8h3m-3 4h3m-3 4h3m14-8h3m-3 4h3m-3 4h3",
    flag: "M5 21V4q4-2 8 0t7 0v10q-3 2-7 0t-8 0",
    folder: "M3 7q0-2 2-2h4l3 3h7q2 0 2 2v7q0 2-2 2H5q-2 0-2-2Zm0 4h18",
    network: "M9 3h6v5H9ZM3 16h6v5H3Zm12 0h6v5h-6ZM12 8v4m-6 4v-4h12v4",
    nodes: "M9 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM21 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0Zm-6 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM9 6h6M7 9l4 6m2 0 4-6",
    shield: "M12 2 3.5 5.5q0 12 8.5 16.5 8.5-4.5 8.5-16.5ZM8 12l3 3 5-6",
    signal: "M2 8a16 16 0 0 1 20 0M5 12a11 11 0 0 1 14 0M8.5 16a6 6 0 0 1 7 0M12 20h.01",
    pulse: "M2 12h5l3-9 4 18 3-9h5",
    box: "m3 7 9-5 9 5v10l-9 5-9-5Zm0 0 9 5 9-5m-9 5v10m-5-17 9 5",
    compass: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM8 16l2-6 6-2-2 6Z",
    clock: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 3",
    calendar: "M3 5h18v16H3Zm0 5h18M8 3v4m8-4v4M8 14h.1m4 0h.1m4 0h.1M8 17h.1m4 0h.1",
    game: "M9 7h6Q21 4 22 17q0 5-6-1H8q-6 6-6 1Q3 4 9 7Zm-4 5h5m-2.5-2.5v5M15 13h.1m2-2h.1",
    cursor: "M4 3 20 10l-7 2.5 5 5-3 3-5-5L8 21Z",
    clean: "M18 2 10 11m-3-1 7 6-5 5-7-6Zm5 11h9M18 8v4m-2-2h4",
    terminal: "M3 5h18v14H3Zm4 4 3 3-3 3m6 0h4",
    upload: "M5 18a5 5 0 0 1 0-9.8A7 7 0 0 1 18.5 9a4.5 4.5 0 0 1 .5 9M12 21V10m-4 4 4-4 4 4",
    code: "m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16",
    dice: "M3 5q0-2 2-2h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2ZM8 8h.1m8 0h.1m-4 4h.1M8 16h.1m8 0h.1",
    sync: "M20 9a8.5 8.5 0 0 0-15-2L3 9m0-5v5h5m-4 6a8.5 8.5 0 0 0 15 2l2-2m0 5v-5h-5",
    route: "M7 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM7 6h10a3 3 0 0 1 0 6H7a3 3 0 0 0 0 6h10",
    repeat: "M3 10V8q0-3 3-3h12l-3-3m0 6 3-3m3 9v2q0 3-3 3H6l3 3m0-6-3 3",
    link: "m10 7 3-3a5 5 0 0 1 7 7l-3 3M7 10l-3 3a5 5 0 0 0 7 7l3-3M9 15l6-6",
    car: "M3 12h18v6H3Zm1 0 3-7h10l3 7M6 18v2m12-2v2M6 15h2m8 0h2",
    monitor: "M3 4h18v13H3Zm9 13v4m-4 0h8M6 12h3l2-4 3 6 2-4h2",
    spark: "M11 3Q10 11 2 12q8 1 9 9 1-8 9-9-8-1-9-9Zm8-1v5m-2.5-2.5h5",
    board: "M3 4h18v16H3Zm4 5h6v6H7Zm10-2v3m0 4v3M9 4v2m3-2v2",
    drive: "M3 14 6 5h12l3 9v5H3Zm0 0h18m-4 2.5h.1m-3 0h.1"
};

export function icon(name, style = "") {
    if (!Object.hasOwn(paths, name)) throw new Error("Missing icon: " + name);
    return `<svg class="glyph ${style}" aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="${name === "windows" ? "currentColor" : "none"}" stroke="currentColor" stroke-width="${name === "windows" ? 0 : 1.7}" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
}
