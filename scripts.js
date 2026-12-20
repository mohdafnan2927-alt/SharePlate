const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;


/* ---------- Mobile navbar ---------- */

const menuToggle = $(".menu-toggle");
const navLinks = $(".nav-links");

function setMenu(open) {
    if (!navLinks || !menuToggle) return;

    navLinks.classList.toggle("active", open);
    menuToggle.setAttribute("aria-expanded", open);

    const i = $("i", menuToggle);

    if (i) {
        i.classList.toggle("fa-bars", !open);
        i.classList.toggle("fa-xmark", open);
    }
}

menuToggle?.addEventListener("click", () =>
    setMenu(!navLinks.classList.contains("active"))
);

$$(".nav-links a").forEach(a =>
    a.addEventListener("click", () => setMenu(false))
);

document.addEventListener("keydown", e =>
    e.key === "Escape" && setMenu(false)
);


/* ---------- Scroll: progress, navbar, hide-on-scroll, back-to-top ---------- */

const header = $("header");
const navbar = $(".navbar");
const bar = $("#progress");
const toTop = $("#toTop");

let lastY = 0;
let ticking = false;

function onScroll() {
    const y = scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;

    if (bar) {
        bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    }

    navbar?.classList.toggle("scrolled", y > 50);

    header?.classList.toggle(
        "hide",
        y > lastY && y > 400 && !navLinks?.classList.contains("active")
    );

    toTop?.classList.toggle("show", y > 700);

    lastY = y;
    ticking = false;
}

addEventListener("scroll", () => {
    if (!ticking) {
        ticking = true;
        requestAnimationFrame(onScroll);
    }
}, { passive: true });

toTop?.addEventListener("click", () =>
    scrollTo({
        top: 0,
        behavior: reduced ? "auto" : "smooth"
    })
);


/* ---------- Active nav link ---------- */

if ("IntersectionObserver" in window) {
    const navObs = new IntersectionObserver(es => es.forEach(e => {
        if (!e.isIntersecting) return;

        $$(".nav-links a").forEach(a =>
            a.classList.remove("active")
        );

        $(`.nav-links a[href="#${e.target.id}"]`)
            ?.classList.add("active");

    }), { rootMargin: "-45% 0px -50% 0px" });

    ["hero", "about", "contact"].forEach(id => {
        const el = document.getElementById(id);
        el && navObs.observe(el);
    });
}


/* ---------- Hero: staggered headline + image tilt ---------- */

let wi = 0;

$$(".fh1 h1, .sh1 h1").forEach(h => {
    h.setAttribute("aria-label", h.textContent.trim());

    h.innerHTML = h.textContent.trim().split(/\s+/)
        .map(w => `<span class="w" aria-hidden="true"><span style="--i:${wi++}">${w}</span></span>`)
        .join(" ");
});

const heroImg = $(".donateimg img");

if (heroImg && !reduced && matchMedia("(hover:hover)").matches) {
    const box = $(".right");

    box?.addEventListener("mousemove", e => {
        const r = box.getBoundingClientRect();

        const x = (e.clientX - r.left) / r.width - .5;
        const y = (e.clientY - r.top) / r.height - .5;

        heroImg.style.transform =
            `rotateY(${x * 10}deg) rotateX(${-y * 8}deg) scale(1.03)`;
    });

    box?.addEventListener("mouseleave", () =>
        heroImg.style.transform = ""
    );
}


/* ---------- Cursor spotlight on cards ---------- */

document.addEventListener("pointermove", e => {
    const c = e.target.closest?.(".impact-card, .how-card, .why-card");

    if (!c) return;

    const r = c.getBoundingClientRect();

    c.style.setProperty("--mx", e.clientX - r.left + "px");
    c.style.setProperty("--my", e.clientY - r.top + "px");
});


/* ---------- Ripple on buttons ---------- */

document.addEventListener("click", e => {
    const b = e.target.closest(
        ".login, .getstarted, .claim, .cta-primary, .cta-secondary"
    );

    if (!b || reduced) return;

    const r = b.getBoundingClientRect();
    const d = Math.max(r.width, r.height);

    const s = document.createElement("span");

    s.className = "ripple";

    s.style.cssText =
        `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;

    b.appendChild(s);

    setTimeout(() => s.remove(), 600);
});


/* ---------- Smooth scroll ---------- */

$$('a[href^="#"]').forEach(a => a.addEventListener("click", e => {
    const h = a.getAttribute("href");

    if (h === "#") return;

    const t = $(h);

    if (t) {
        e.preventDefault();

        t.scrollIntoView({
            behavior: reduced ? "auto" : "smooth"
        });
    }
}));


/* ---------- Scroll reveal ---------- */

const revealEls = $$(".how-card, .mission-content, .mission-image, .why-card, .cta-content, .section-heading, .board-tools");

revealEls.forEach(el => {
    el.classList.add("reveal");

    const sibs = $$(".reveal", el.parentElement);

    el.style.setProperty("--d", sibs.indexOf(el) * 100 + "ms");
});

if ("IntersectionObserver" in window) {
    const ro = new IntersectionObserver((es, o) => es.forEach(e => {
        if (e.isIntersecting) {
            e.target.classList.add("visible");
            o.unobserve(e.target);
        }
    }), { threshold: .15 });

    revealEls.forEach(el => ro.observe(el));
} else {
    revealEls.forEach(el => el.classList.add("visible"));
}


/* ---------- Animated counters ---------- */

const ease = t => 1 - Math.pow(1 - t, 3);

if ("IntersectionObserver" in window) {
    const co = new IntersectionObserver((es, o) => es.forEach(e => {
        if (!e.isIntersecting) return;

        const el = e.target;
        const txt = el.textContent.trim();
        const m = txt.match(/^([\d,]+)(.*)$/);

        o.unobserve(el);

        if (!m || reduced) return;

        const target = +m[1].replace(/,/g, "");
        const t0 = performance.now();

        (function tick(now) {
            const p = Math.min((now - t0) / 1800, 1);

            el.textContent =
                Math.round(target * ease(p)).toLocaleString("en-US") + m[2];

            p < 1
                ? requestAnimationFrame(tick)
                : (el.textContent = txt);

        })(t0);

    }), { threshold: .6 });

    $$(".impact-card h2").forEach(el => co.observe(el));
}


/* ---------- Toasts ---------- */

function toast(msg, undo) {
    const t = document.createElement("div");

    t.className = "toast";
    t.setAttribute("role", "status");

    const message = document.createElement("span");
    message.textContent = msg;

    t.appendChild(message);

    if (undo) {
        const b = document.createElement("button");

        b.textContent = "Undo";

        b.onclick = () => {
            undo();
            close();
        };

        t.appendChild(b);
    }

    const container = $("#toasts");

    if (!container) return;

    container.appendChild(t);

    const close = () => {
        t.classList.add("out");
        setTimeout(() => t.remove(), 300);
    };

    setTimeout(close, 4500);
}


/* ---------- Live food board: MongoDB integration ---------- */

const grid = $("#foodGrid");

let FOOD = [];
let cat = "All";
let q = "";
let deb;

const MAX = 720;


/* ---------- Category formatting ---------- */

function getCategory(category = "") {
    const c = category.toLowerCase();

    if (c.includes("cook")) return "Cooked";
    if (c.includes("baker")) return "Bakery";
    if (c.includes("produc") || c.includes("vegetable")) return "Produce";
    if (c.includes("packag")) return "Packaged";

    return category;
}


/* ---------- MongoDB food ID compatibility ---------- */

function getFoodId(food) {
    return food._id || food.food_id;
}


/* ---------- Expiry formatting ---------- */

function getExpiryMinutes(expiry) {
    return Math.floor((new Date(expiry) - Date.now()) / 60000);
}

function fmt(m) {
    if (m <= 0) return "Expired";

    if (m >= 1440) {
        return `${Math.floor(m / 1440)}d left`;
    }

    if (m >= 60) {
        return `${Math.floor(m / 60)}h ${m % 60}m left`;
    }

    return `${m}m left`;
}


/* ---------- Load food from MongoDB backend ---------- */

async function loadFood() {
    if (!grid) return;

    try {
        grid.innerHTML = `<p class="empty">Loading available food...</p>`;

        const response = await fetch("/api/food/public-available");

        if (!response.ok) {
            throw new Error("Unable to load food donations.");
        }

        const data = await response.json();

        FOOD = Array.isArray(data) ? data : data.foods || [];

        renderFood();

    } catch (error) {
        console.error(error);

        grid.innerHTML =
            `<p class="empty">Unable to load food donations. Please try again later.</p>`;
    }
}


/* ---------- Display food cards ---------- */

function renderFood(quiet = false) {
    if (!grid) return;

    const list = FOOD.filter(f => {
        const category = getCategory(f.category);

        const matchesCategory =
            cat === "All" || category === cat;

        const donorName =
            f.donor_id?.name || f.donor_name || "Donor";

        const matchesSearch =
            `${f.food_name} ${donorName} ${f.category || ""}`
                .toLowerCase().includes(q);

        return matchesCategory && matchesSearch;

    }).sort((a, b) =>
        new Date(a.expiry_time) - new Date(b.expiry_time)
    );

    grid.innerHTML = list.length ? list.map((f, i) => {

        const m = getExpiryMinutes(f.expiry_time);

        const cls =
            m < 60 ? "urgent" :
            m < 180 ? "soon" : "";

        const user = JSON.parse(localStorage.getItem("user") || "{}");

        const foodId = getFoodId(f);

        const donorName =
            f.donor_id?.name || f.donor_name || "Donor";

        const requested = user.role === "ngo" &&
            localStorage.getItem(`requested_${foodId}`) === "true";

        return `
        <article class="food-card"
            style="animation:${quiet ? "none" : `pop .5s var(--ease) ${i * 60}ms both`}">

            <div class="food-top">
                <span>${getCategory(f.category)}</span>

                <span>
                    <i class="fa-solid fa-location-dot"></i>
                    ${f.pickup_address || "Location available"}
                </span>
            </div>

            <h3>${f.food_name}</h3>

            <div class="food-meta">
                <span>
                    <i class="fa-solid fa-store"></i>
                    ${donorName}
                </span>

                <span>
                    <i class="fa-solid fa-utensils"></i>
                    ${f.quantity} ${f.quantity_unit || ""}
                </span>
            </div>

            <p>${f.description || ""}</p>

            <div class="expiry ${cls}">
                ${fmt(m)}
            </div>

            <div class="bar">
                <i style="--p:${Math.max(0, Math.min(m / MAX * 100, 100))}%"></i>
            </div>

            <button class="claim ${requested ? "done" : ""}"
                data-id="${foodId}"
                ${requested ? "disabled" : ""}>

                ${requested
                    ? '<i class="fa-solid fa-check"></i> Pickup requested'
                    : "Request pickup"}

            </button>

        </article>
        `;

    }).join("") : `
        <p class="empty">
            No listings match. Try another category or clear your search.
        </p>
    `;
}


/* ---------- Request food pickup ---------- */

grid?.addEventListener("click", async e => {

    const b = e.target.closest(".claim");

    if (!b) return;

    // MongoDB ObjectIds are strings, not numbers
    const foodId = b.dataset.id;

    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    if (!token || user.role !== "ngo") {
        toast("Please login with an NGO account to request food.");

        setTimeout(() => {
            window.location.href = "/pages/login.html";
        }, 1200);

        return;
    }

    if (!confirm("Are you sure you want to request this food?")) {
        return;
    }

    try {
        b.disabled = true;

        const response = await fetch("/api/requests", {
            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },

            body: JSON.stringify({
                food_id: foodId
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Request failed.");
        }

        localStorage.setItem(`requested_${foodId}`, "true");

        toast(data.message || "Pickup request sent!");

        renderFood(true);

    } catch (error) {
        toast(error.message);
        b.disabled = false;
    }
});


/* ---------- Category filters ---------- */

$$(".chip").forEach(c => c.addEventListener("click", () => {

    cat = c.dataset.cat;

    $$(".chip").forEach(x =>
        x.setAttribute("aria-pressed", x === c)
    );

    renderFood();
}));


/* ---------- Food search ---------- */

$("#foodSearch")?.addEventListener("input", e => {

    clearTimeout(deb);

    deb = setTimeout(() => {
        q = e.target.value.trim().toLowerCase();
        renderFood();
    }, 200);

});


/* ---------- Refresh food board ---------- */

loadFood();

setInterval(() => {
    renderFood(true);
}, 60000);