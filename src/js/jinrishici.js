/**
 * 今日诗词V2 JS-SDK 1.2.2
 * 今日诗词API 是一个可以免费调用的诗词接口：https://www.jinrishici.com
 */
// Local adapter for the bundled browser SDK. Keep the static poem on an unavailable endpoint.
(function (global) {
    const key = "jinrishici-token";
    function load(onPoem) {
        let token;
        try { token = global.localStorage.getItem(key); } catch {}
        const endpoint = "https://v2.jinrishici.com/one.json?client=browser-sdk/1.2";
        const xhr = new XMLHttpRequest();
        xhr.onreadystatechange = () => {
            if (xhr.readyState !== 4 || xhr.status !== 200 || !xhr.responseText) return;
            let result;
            try { result = JSON.parse(xhr.responseText); } catch { return; }
            const content = result?.data?.content;
            if (result?.status !== "success" || typeof content !== "string" || !content.trim()) return;
            if (!token && typeof result.token === "string" && result.token) {
                try { global.localStorage.setItem(key, result.token); } catch {}
            }
            onPoem(result);
        };
        try {
            xhr.open("GET", token ? endpoint + "&X-User-Token=" + encodeURIComponent(token) : endpoint);
            xhr.withCredentials = true;
            xhr.timeout = 6500;
            xhr.send();
        } catch { /* A blocked third-party request leaves the original text visible. */ }
    }
    global.jinrishici = { load };

    function hydrate() {
        const single = document.getElementById("jinrishici-sentence");
        const group = document.getElementsByClassName("jinrishici-sentence");
        if (!single && !group.length) return;
        load(({ data }) => {
            if (single) single.textContent = data.content;
            for (const item of group) item.textContent = data.content;
        });
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", hydrate, { once: true });
    else hydrate();
})(window);
