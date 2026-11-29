const form = document.querySelector("form");
const statusText = document.querySelector("#status");
const submitButton = form.querySelector("button");

async function sendMessage(event)
{
    event.preventDefault();
    submitButton.disabled = true;
    statusText.textContent = "Sending your message…";

    try
    {
        const response = await fetch(form.action,
        {
            method: "POST",
            body: new URLSearchParams(new FormData(form))
        });

        if (!response.ok)
        {
            throw new Error("Submission failed");
        }

        statusText.textContent = "Thanks for reaching out. Your message has been received.";
        form.reset();
    }
    catch
    {
        statusText.textContent = "Your message could not be sent. Please try again.";
    }
    finally
    {
        submitButton.disabled = false;
    }
}

form.addEventListener("submit", sendMessage);

const header = document.querySelector("header");
const menuToggle = document.querySelector("#menu-toggle");

function closeMenu()
{
    menuToggle.setAttribute("aria-expanded", "false");
}

menuToggle.addEventListener("click", function ()
{
    const isClosed = menuToggle.getAttribute("aria-expanded") === "false";
    menuToggle.setAttribute("aria-expanded", String(isClosed));
});

document.addEventListener("click", function (event)
{
    if (!header.contains(event.target) || event.target.closest("header a"))
    {
        closeMenu();
    }
});

document.addEventListener("keydown", function (event)
{
    if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true")
    {
        closeMenu();
        menuToggle.focus();
    }
});

window.matchMedia("(max-width: 720px)").addEventListener("change", closeMenu);
const themeToggle = document.querySelector("#theme-toggle");
const root = document.documentElement;
let lastScroll = window.scrollY;

function updateHeader()
{
    const position = Math.max(0, window.scrollY);
    const distance = position - lastScroll;

    if (position === 0 || Math.abs(distance) >= 6)
    {
        header.classList.toggle("is-hidden", position > 0 && distance > 0);
        lastScroll = position;
    }
}

function updateHeaderHeight()
{
    root.style.setProperty("--header-height", header.offsetHeight + "px");
}

function applyTheme(theme)
{
    root.dataset.theme = theme;
    const nextTheme = theme === "dark" ? "light" : "dark";
    themeToggle.setAttribute("aria-label", "Switch to " + nextTheme + " mode");
}

function toggleTheme()
{
    const theme = root.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(theme);

    try
    {
        localStorage.setItem("aci-theme", theme);
    }
    catch
    {
        // The switch still works when browser storage is unavailable.
    }
}

try
{
    applyTheme(localStorage.getItem("aci-theme") === "dark" ? "dark" : "light");
}
catch
{
    applyTheme("light");
}

themeToggle.addEventListener("click", toggleTheme);
window.addEventListener("scroll", updateHeader, { passive: true });
new ResizeObserver(updateHeaderHeight).observe(header);
