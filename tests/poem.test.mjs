import test from "node:test";
import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../src/js/jinrishici.js", import.meta.url), "utf8");

function request({ storage = true, cached = null } = {}) {
    const writes = [];
    const window = {
        get localStorage() {
            if (!storage) throw new Error("storage unavailable");
            return { getItem: () => cached, setItem: (key, value) => writes.push([key, value]) };
        }
    };
    const document = {
        readyState: "complete", getElementById: () => null, getElementsByClassName: () => []
    };
    let xhr;
    class XMLHttpRequest {
        constructor() { xhr = this; }
        open(method, url) { this.url = url; }
        send() {}
    }
    runInNewContext(source, { window, document, XMLHttpRequest });
    const poems = [];
    window.jinrishici.load(result => poems.push(result.data.content));
    const end = (status, body) => {
        Object.assign(xhr, { readyState: 4, status, responseText: body });
        xhr.onreadystatechange();
    };
    return { end, poems, writes, xhr };
}

test("blocked, malformed and empty poem responses leave the fallback intact", () => {
    for (const [code, data] of [[0, ""], [200, ""], [403, "denied"], [200, "<html>"], [200, "null"],
        [200, '{"status":"success","data":{}}'], [200, '{"status":"error"}']]) {
        const { end, poems, writes } = request();
        end(code, data);
        assert.deepEqual(poems, []);
        assert.deepEqual(writes, []);
    }
});

test("valid text works without cookies or storage and no missing token is persisted", () => {
    for (const storage of [true, false]) {
        const { end, poems, writes, xhr } = request({ storage });
        end(200, JSON.stringify({ status: "success", data: { content: "示例短句" } }));
        assert.deepEqual(poems, ["示例短句"]);
        assert.deepEqual(writes, []);
        assert.ok(xhr.timeout > 0 && xhr.timeout <= 10000);
    }
});

test("the first valid poem caches the identifier for subsequent requests", () => {
    const { end, writes } = request();
    end(200, JSON.stringify({ status: "success", data: { content: "示例短句" }, token: "example/?=" }));
    assert.deepEqual(writes, [["jinrishici-token", "example/?="]]);
    const next = request({ cached: writes[0][1] });
    assert.match(next.xhr.url, /example%2F%3F%3D/);
});
