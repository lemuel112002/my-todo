const timeEl = document.getElementById("time");
const periodEl = document.getElementById("period");
const dateEl = document.getElementById("date");
const zoneEl = document.getElementById("zone");

const toggle24 = document.getElementById("toggle24");
const toggleSeconds = document.getElementById("toggleSeconds");
const toggleTheme = document.getElementById("toggleTheme");

const pad = (n) => String(n).padStart(2, "0");

function updateClock() {
    const now = new Date();
    const use24 = toggle24.checked;
    const showSeconds = toggleSeconds.checked;

    let hours = now.getHours();
    const minutes = pad(now.getMinutes());
    const seconds = pad(now.getSeconds());
    let period = "";

    if (!use24) {
        period = hours >= 12 ? "PM" : "AM";
        hours = hours % 12 || 12;
    }

    const colon = '<span class="clock-colon">:</span>';
    let html = pad(hours) + colon + minutes;
    if (showSeconds) html += colon + seconds;

    timeEl.innerHTML = html;
    periodEl.textContent = period;

    dateEl.textContent = now.toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    });

    zoneEl.textContent = Intl.DateTimeFormat().resolvedOptions().timeZone;
}

toggleTheme.addEventListener("change", () => {
    document.documentElement.setAttribute(
        "data-bs-theme",
        toggleTheme.checked ? "dark" : "light"
    );
});

[toggle24, toggleSeconds].forEach((el) =>
    el.addEventListener("change", updateClock)
);

updateClock();
setInterval(updateClock, 1000);
