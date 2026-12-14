// Keep public repository destinations in the catalogue, including the no-script fallback.
const picker = document.querySelector(".picker");
const buttons = [...picker.querySelectorAll("button")];
const exhibits = document.querySelectorAll(".exhibit");
for (const source of document.querySelectorAll("[data-source]")) {
    const repo = document.getElementById(source.dataset.source)?.querySelector(".project-link");
    if (repo) {
        source.href = repo.href;
        source.removeAttribute("data-en");
        source.textContent = "GitHub";
    }
}

for (const button of buttons) {
    button.addEventListener("click", () => {
        for (const item of buttons) item.setAttribute("aria-pressed", String(item === button));
        for (const exhibit of exhibits) exhibit.hidden = exhibit.id !== button.getAttribute("aria-controls");
    });
}
picker.hidden = false;
