export const esc = text => String(text).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
export const zh = text => text.split("|")[0];
export const en = text => text.split("|")[1] ?? text;
export function label(text, tag = "span", attributes = "") {
    return `<${tag}${attributes ? " " + attributes : ""}${text.includes("|") ? ` data-en="${esc(en(text))}"` : ""}>${esc(zh(text))}</${tag}>`;
}
