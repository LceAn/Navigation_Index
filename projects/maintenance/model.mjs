export const owner = "LceAn";
export const periods = [14, 30, 60, 90, 180];
export const defaultPeriod = 60;
const dayMs = 86_400_000;
const calendar = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai", year: "numeric", month: "2-digit", day: "2-digit"
});

export function dayOf(value = Date.now()) {
    if (value == null || !Number.isFinite(new Date(value).getTime())) return null;
    const parts = Object.fromEntries(calendar.formatToParts(new Date(value)).map(({ type, value }) => [type, value]));
    return `${parts.year}-${parts.month}-${parts.day}`;
}

function validDay(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    const millis = Date.parse(value);
    return Number.isFinite(millis) && new Date(millis).toISOString().slice(0, 10) === value ? value : null;
}
export const addDays = (date, days) => new Date(Date.parse(date) + days * dayMs).toISOString().slice(0, 10);
export const daysBetween = (date, later) => (Date.parse(later) - Date.parse(date)) / dayMs;

export function normalizePlan(value, today = dayOf()) {
    const reviewed = validDay(value?.reviewed);
    return {
        period: periods.includes(value?.period) ? value.period : defaultPeriod,
        mode: ["track", "paused"].includes(value?.mode) ? value.mode : "default",
        reviewed: reviewed && reviewed <= today ? reviewed : null,
        snooze: validDay(value?.snooze),
        note: typeof value?.note === "string" ? value.note.trim().slice(0, 500) : ""
    };
}

export function classify(repo, saved, today = dayOf()) {
    const plan = normalizePlan(saved, today);
    const pushed = dayOf(repo.pushedAt);
    const inactive = repo.archived ? "archived" : repo.disabled ? "disabled"
        : plan.mode === "paused" ? "paused"
            : repo.fork && plan.mode !== "track" ? "fork" : null;
    if (inactive) return { status: "inactive", reason: inactive, due: null, plan, pushed };
    const base = plan.reviewed || pushed;
    if (!base && !plan.snooze) return { status: "due", reason: "unknown", due: null, plan, pushed };
    const scheduled = base ? addDays(base, plan.period) : null;
    const deferred = plan.snooze && (!scheduled || plan.snooze > scheduled);
    const due = deferred ? plan.snooze : scheduled;
    const delta = daysBetween(today, due);
    return { status: delta <= 0 ? "due" : delta <= 7 ? "soon" : "ok",
        reason: deferred ? "deferred" : plan.reviewed ? "reviewed" : "pushed",
        due, delta, plan, pushed };
}

export function orderRows(rows) {
    const priority = { due: 0, soon: 1, ok: 2, inactive: 3 };
    return [...rows].sort((a, b) => priority[a.status] - priority[b.status]
        || (a.due ?? "").localeCompare(b.due ?? "")
        || (b.repo.openWork ?? 0) - (a.repo.openWork ?? 0)
        || a.repo.name.localeCompare(b.repo.name));
}

export function normalizePlans(source) {
    if (!source || typeof source !== "object" || Array.isArray(source)) return {};
    return Object.fromEntries(Object.entries(source).slice(0, 2500)
        .filter(([key, value]) => /^\d{1,16}$/.test(key) && value && typeof value === "object")
        .map(([key, value]) => [key, normalizePlan(value)]));
}

export function privateRepository(row) {
    if (row?.owner?.login?.toLowerCase() !== owner.toLowerCase() || row.private !== true
        || !Number.isSafeInteger(row.id) || row.id <= 0 || !/^[\w.-]{1,100}$/.test(row.name)) return null;
    return {
        id: row.id, name: row.name, private: true,
        pushedAt: typeof row.pushed_at === "string" && Number.isFinite(Date.parse(row.pushed_at)) ? row.pushed_at : null,
        archived: row.archived === true, disabled: row.disabled === true, fork: row.fork === true,
        openWork: Number.isSafeInteger(row.open_issues_count) && row.open_issues_count >= 0 ? row.open_issues_count : null
    };
}

// Compare the owner's GitHub list with the static public catalogue locally.
// Private and disabled rows must never produce a product URL or a missing-page task.
export function productStatus(repo, catalogue) {
    if (repo.private !== false || repo.disabled || repo.name.toLowerCase() === owner.toLowerCase()) {
        return { product: null, missing: false };
    }
    const product = Object.hasOwn(catalogue, repo.name) ? catalogue[repo.name] : null;
    return { product, missing: !product && !repo.archived };
}
