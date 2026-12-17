
/* ==========================================
   NFC PREMIUM DIGITAL BUSINESS CARD
   Compatible with your original HTML
========================================== */

/* 1. YOUR PROFILE INFORMATION */

const profileData = {
    name: "Mohamed Sadiki",
    job: "Devloppeur",
    bio: "Welcome to my digital space. Let's connect!",

    phone: "+2120775380689",
    whatsapp: "2120775380689",
    email: "sadikie340@email.com",

    instagram: "https://www.instagram.com/____sadiki____?psln=dXZmeHltdm5hczlp&utm_source=qr",
    linkedin: "https://www.linkedin.com/in/mohamed-sadiki-8484723a9/",

    facebook: "https://www.facebook.com/share/1FPrnNiYxd/?mibextid=wwXIfr"
};


/* 2. SELECTORS */

const $ = id => document.getElementById(id);

const root = document.documentElement;

const body = document.body;


/* 3. HELPERS */

function clean(value) {
    return String(value || "").trim();
}

function getValue(key, id) {
    return clean(profileData[key]) || clean($(id)?.textContent);
}

function normalizePhone(value) {
    let number = clean(value).replace(/[^\d+]/g, "");

    // Moroccan local mobile number: 06/07...
    const digits = number.replace(/\D/g, "");

    if (/^0[567]\d{8}$/.test(digits)) {
        return "+212" + digits.substring(1);
    }

    return number;
}

function normalizeWhatsApp(value) {
    let number = clean(value).replace(/\D/g, "");

    if (number.startsWith("00")) {
        number = number.substring(2);
    }

    if (/^0[567]\d{8}$/.test(number)) {
        number = "212" + number.substring(1);
    }

    return number;
}

function socialURL(value, platform) {
    let url = clean(value);

    if (!url) return "";

    // Accept @username or plain username
    if (
        url.startsWith("@") ||
        (!url.includes("://") && !url.includes("/") && !url.includes("."))
    ) {
        const username = url.replace(/^@/, "");

        const bases = {
            instagram: "https://www.instagram.com/",
            linkedin: "https://www.linkedin.com/in/",
            facebook: "https://www.facebook.com/"
        };

        return bases[platform] + encodeURIComponent(username) + "/";
    }

    try {
        const parsed = new URL(
            /^https?:\/\//i.test(url) ? url : "https://" + url
        );

        if (!["http:", "https:"].includes(parsed.protocol)) {
            return "";
        }

        return parsed.href;

    } catch {
        return "";
    }
}

function setLink(id, url) {
    const element = $(id);

    if (!element) return;

    if (!url || url === "#") {
        element.hidden = true;
        return;
    }

    element.hidden = false;
    element.href = url;
}


/* 4. LOAD PROFILE */

function renderProfile() {

    const name = getValue("name", "name") || "Your Name";
    const job = getValue("job", "job");
    const bio = getValue("bio", "bio");

    $("name").textContent = name;
    $("job").textContent = job;
    $("bio").textContent = bio;

    document.title = name + " | Digital Business Card";

    /* Profile picture */

    const image = document.querySelector(".profile-image img");

    if (image) {
        const photo = clean(profileData.photo);

        if (photo) {
            image.src = photo;
        }

        image.alt = "Profile photo of " + name;

        image.onerror = () => {
            console.error("Could not load profile image:", image.src);
        };
    }

    /* WhatsApp */

    const whatsapp =
        profileData.whatsapp ||
        $("whatsapp")?.getAttribute("href");

    let whatsappURL = "";

    if (whatsapp && whatsapp !== "#") {
        const number = normalizeWhatsApp(whatsapp);

        if (number) {
            whatsappURL = "https://wa.me/" + number;
        }
    }

    setLink("whatsapp", whatsappURL);

    /* Phone */

    const phone =
        profileData.phone ||
        $("phone")?.getAttribute("href");

    const phoneNumber = normalizePhone(
        String(phone || "").replace(/^tel:/i, "")
    );

    setLink(
        "phone",
        phoneNumber ? "tel:" + phoneNumber : ""
    );

    /* Email */

    const email =
        profileData.email ||
        $("email")?.getAttribute("href");

    const emailValue = clean(email).replace(/^mailto:/i, "");

    setLink(
        "email",
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)
            ? "mailto:" + emailValue
            : ""
    );

    /* Instagram */

    setLink(
        "instagram",
        socialURL(
            profileData.instagram ||
            $("instagram")?.getAttribute("href"),
            "instagram"
        )
    );

    /* LinkedIn */

    setLink(
        "linkedin",
        socialURL(
            profileData.linkedin ||
            $("linkedin")?.getAttribute("href"),
            "linkedin"
        )
    );

    /* Facebook */

    setLink(
        "facebook",
        socialURL(
            profileData.facebook ||
            $("facebook")?.getAttribute("href"),
            "facebook"
        )
    );

}


/* 5. TOAST */

function showToast(message) {

    const toast = $("toast");

    if (!toast) {
        alert(message);
        return;
    }

    toast.textContent = message;

    toast.classList.add("show");

    clearTimeout(window.toastTimeout);

    window.toastTimeout = setTimeout(() => {
        toast.classList.remove("show");
    }, 2800);

}


/* 6. VCARD */

function escapeVCard(value) {

    return clean(value)
        .replace(/\\/g, "\\\\")
        .replace(/\n/g, "\\n")
        .replace(/,/g, "\\,")
        .replace(/;/g, "\\;");

}

function generateVCard() {

    const name = getValue("name", "name");

    const parts = name.split(/\s+/);

    const firstName = parts.shift() || "";
    const lastName = parts.join(" ");

    const phone = normalizePhone(
        profileData.phone ||
        $("phone")?.getAttribute("href")?.replace(/^tel:/i, "")
    );

    const email = clean(profileData.email).replace(/^mailto:/i, "");

    const lines = [
        "BEGIN:VCARD",
        "VERSION:3.0",
        `N:${escapeVCard(lastName)};${escapeVCard(firstName)};;;`,
        `FN:${escapeVCard(name)}`
    ];

    if (profileData.job) {
        lines.push(`TITLE:${escapeVCard(profileData.job)}`);
    }

    if (profileData.company) {
        lines.push(`ORG:${escapeVCard(profileData.company)}`);
    }

    if (phone) {
        lines.push(`TEL;TYPE=CELL,VOICE:${escapeVCard(phone)}`);
    }

    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        lines.push(`EMAIL;TYPE=INTERNET:${escapeVCard(email)}`);
    }

    if (profileData.address) {
        lines.push(`ADR;TYPE=WORK:;;${escapeVCard(profileData.address)};;;;`);
    }

    if (profileData.bio) {
        lines.push(`NOTE:${escapeVCard(profileData.bio)}`);
    }

    if (profileData.website) {
        const website = socialURL(profileData.website, "website");

        if (website) {
            lines.push(`URL:${escapeVCard(website)}`);
        }
    }

    lines.push("END:VCARD");

    // RFC-style line folding: maximum 75 UTF-8 octets
    const encoder = new TextEncoder();
    const folded = [];

    for (const line of lines) {
        let current = "";
        let length = 0;

        for (const char of line) {
            const size = encoder.encode(char).length;

            if (length + size > 75) {
                folded.push(current);
                current = " " + char;
                length = 1 + size;
            } else {
                current += char;
                length += size;
            }
        }

        folded.push(current);
    }

    return folded.join("\r\n") + "\r\n";
}


/* 7. SAVE CONTACT */

function saveContact() {

    try {

        const name = getValue("name", "name");

        if (!name || name === "Your Name") {
            showToast("Please enter your name first.");
            return;
        }

        const content = generateVCard();

        const blob = new Blob(
            [content],
            { type: "text/vcard;charset=utf-8" }
        );

        const url = URL.createObjectURL(blob);

        const filename = name
            .normalize("NFKD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[^a-zA-Z0-9]+/g, "-")
            .replace(/^-|-$/g, "")
            .toLowerCase() || "contact";

        const link = document.createElement("a");

        link.href = url;
        link.download = filename + ".vcf";

        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => URL.revokeObjectURL(url), 1500);

        showToast("Contact downloaded successfully!");

    } catch (error) {

        console.error("vCard error:", error);
        showToast("Unable to save contact.");

    }
}


/* IMPORTANT: HTML onclick needs a global function */

window.saveContact = saveContact;
window.generateVCard = generateVCard;


/* ==========================================
   8. EIGHT THEMES
   Direct CSS variable updates
========================================== */

const themes = {

    "black-gold": {
        bg: "#090909",
        bg2: "#15120d",
        card: "rgba(25,22,17,.94)",
        text: "#f8f2e5",
        muted: "#b0a38b",
        accent: "#d6b46c",
        accent2: "#f4d99b",
        border: "rgba(214,180,108,.28)",
        soft: "rgba(255,255,255,.09)",
        button: "rgba(255,255,255,.045)",
        hover: "rgba(214,180,108,.13)",
        shadow: "rgba(0,0,0,.55)",
        glow: "rgba(214,180,108,.2)",
        scheme: "dark"
    },

    "beige-bordeaux": {
        bg: "#e8dccb",
        bg2: "#d7c2aa",
        card: "rgba(250,242,229,.96)",
        text: "#442b2d",
        muted: "#896a68",
        accent: "#772e3b",
        accent2: "#a34c5b",
        border: "rgba(119,46,59,.24)",
        soft: "rgba(75,40,45,.12)",
        button: "rgba(119,46,59,.055)",
        hover: "rgba(119,46,59,.12)",
        shadow: "rgba(75,40,45,.18)",
        glow: "rgba(119,46,59,.13)",
        scheme: "light"
    },

    "black-silver": {
        bg: "#090b0e",
        bg2: "#17191d",
        card: "rgba(25,28,33,.96)",
        text: "#f0f1f3",
        muted: "#a9afb8",
        accent: "#bfc8d3",
        accent2: "#f4f6f8",
        border: "rgba(191,200,211,.27)",
        soft: "rgba(255,255,255,.11)",
        button: "rgba(255,255,255,.055)",
        hover: "rgba(191,200,211,.13)",
        shadow: "rgba(0,0,0,.56)",
        glow: "rgba(191,200,211,.19)",
        scheme: "dark"
    },

    "ivory-olive": {
        bg: "#e8e5d6",
        bg2: "#d4d5bd",
        card: "rgba(248,247,235,.96)",
        text: "#353d2c",
        muted: "#777d65",
        accent: "#697849",
        accent2: "#91a36c",
        border: "rgba(105,120,73,.25)",
        soft: "rgba(53,61,44,.12)",
        button: "rgba(105,120,73,.06)",
        hover: "rgba(105,120,73,.14)",
        shadow: "rgba(53,61,44,.17)",
        glow: "rgba(105,120,73,.14)",
        scheme: "light"
    },

    "navy-blue": {
        bg: "#070d1b",
        bg2: "#101c38",
        card: "rgba(13,25,49,.96)",
        text: "#eef4ff",
        muted: "#9aaed1",
        accent: "#398dff",
        accent2: "#78b4ff",
        border: "rgba(57,141,255,.3)",
        soft: "rgba(255,255,255,.1)",
        button: "rgba(57,141,255,.07)",
        hover: "rgba(57,141,255,.16)",
        shadow: "rgba(0,0,0,.55)",
        glow: "rgba(57,141,255,.22)",
        scheme: "dark"
    },

    "white-emerald": {
        bg: "#e7efea",
        bg2: "#d1e3d9",
        card: "rgba(250,255,251,.97)",
        text: "#173b2e",
        muted: "#638174",
        accent: "#14845c",
        accent2: "#40aa7c",
        border: "rgba(20,132,92,.23)",
        soft: "rgba(23,59,46,.1)",
        button: "rgba(20,132,92,.055)",
        hover: "rgba(20,132,92,.13)",
        shadow: "rgba(20,70,50,.15)",
        glow: "rgba(20,132,92,.14)",
        scheme: "light"
    },

    "charcoal-copper": {
        bg: "#11100f",
        bg2: "#29201c",
        card: "rgba(39,32,29,.96)",
        text: "#f6ece3",
        muted: "#bba79a",
        accent: "#c17b52",
        accent2: "#e5aa7f",
        border: "rgba(193,123,82,.29)",
        soft: "rgba(255,255,255,.1)",
        button: "rgba(193,123,82,.06)",
        hover: "rgba(193,123,82,.16)",
        shadow: "rgba(0,0,0,.55)",
        glow: "rgba(193,123,82,.19)",
        scheme: "dark"
    },

    "midnight-lavender": {
        bg: "#100d1c",
        bg2: "#211b37",
        card: "rgba(30,25,49,.96)",
        text: "#f4efff",
        muted: "#b1a6d0",
        accent: "#ab91ed",
        accent2: "#d0bfff",
        border: "rgba(171,145,237,.28)",
        soft: "rgba(255,255,255,.1)",
        button: "rgba(171,145,237,.06)",
        hover: "rgba(171,145,237,.15)",
        shadow: "rgba(0,0,0,.55)",
        glow: "rgba(171,145,237,.19)",
        scheme: "dark"
    }

};


/* 9. APPLY THEME */

function applyTheme(themeName) {

    const theme = themes[themeName];

    if (!theme) {
        console.error("Unknown theme:", themeName);
        return;
    }

    root.dataset.theme = themeName;

    root.style.colorScheme = theme.scheme;

    const variables = {
        "--bg": theme.bg,
        "--bg-secondary": theme.bg2,
        "--card-bg": theme.card,
        "--text": theme.text,
        "--muted": theme.muted,
        "--accent": theme.accent,
        "--accent-2": theme.accent2,
        "--border": theme.border,
        "--soft-border": theme.soft,
        "--button-bg": theme.button,
        "--button-hover": theme.hover,
        "--shadow": theme.shadow,
        "--glow": theme.glow,
        "--page-gradient":
            `radial-gradient(ellipse at 50% 10%, ${theme.glow}, transparent 48%), linear-gradient(145deg, ${theme.bg}, ${theme.bg2})`
    };

    for (const [property, value] of Object.entries(variables)) {
        root.style.setProperty(property, value);
    }

    document.querySelectorAll(".theme-option[data-theme]").forEach(button => {

        const active = button.dataset.theme === themeName;

        button.classList.toggle("is-active", active);

        button.setAttribute("aria-pressed", String(active));

    });

    const meta = document.querySelector('meta[name="theme-color"]');

    if (meta) {
        meta.setAttribute("content", theme.bg);
    }

    try {
        localStorage.setItem("nfc-selected-theme", themeName);
    } catch (error) {
        console.warn("Could not save theme preference.");
    }

    console.log("Theme applied:", themeName);
}


/* 10. THEME BUTTON LISTENERS */

function initThemes() {

    const buttons = document.querySelectorAll(
        ".theme-option[data-theme]"
    );

    if (!buttons.length) {
        console.error("Theme buttons not found. Check HTML data-theme attributes.");
        return;
    }

    buttons.forEach(button => {

        button.addEventListener("click", event => {

            event.preventDefault();

            const theme = button.dataset.theme;

            applyTheme(theme);

            showToast("Theme changed: " + button.textContent.trim());

        });

    });

    let savedTheme = "black-gold";

    try {
        savedTheme =
            localStorage.getItem("nfc-selected-theme") ||
            root.dataset.theme ||
            "black-gold";
    } catch {
        savedTheme = root.dataset.theme || "black-gold";
    }

    applyTheme(savedTheme);
}


/* 11. PARTICLES */

function initParticles() {

    const container = $("particles");

    if (!container) return;

    const reduced = matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduced || innerWidth < 600) return;

    const fragment = document.createDocumentFragment();

    for (let i = 0; i < 22; i++) {

        const particle = document.createElement("span");

        particle.className = "particle";

        particle.style.left = Math.random() * 100 + "%";

        particle.style.top = Math.random() * 100 + "%";

        particle.style.setProperty(
            "--duration",
            9 + Math.random() * 12 + "s"
        );

        particle.style.setProperty(
            "--delay",
            -Math.random() * 15 + "s"
        );

        fragment.appendChild(particle);
    }

    container.appendChild(fragment);
}


/* 12. 3D TILT */

function initTilt() {

    if (!card) return;

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    let frame;

    card.addEventListener("pointermove", event => {

        const rect = card.getBoundingClientRect();

        const x = (event.clientX - rect.left) / rect.width;

        const y = (event.clientY - rect.top) / rect.height;

        cancelAnimationFrame(frame);

        frame = requestAnimationFrame(() => {

            card.style.setProperty("--tilt-x", ((0.5 - y) * 7) + "deg");

            card.style.setProperty("--tilt-y", ((x - 0.5) * 8) + "deg");

        });
    });

    card.addEventListener("pointerleave", () => {

        card.style.setProperty("--tilt-x", "0deg");

        card.style.setProperty("--tilt-y", "0deg");

    });
}


/* 13. MAGNETIC BUTTONS */

function initMagnetic() {

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    document.querySelectorAll(".magnetic").forEach(button => {

        button.addEventListener("pointermove", event => {

            const rect = button.getBoundingClientRect();

            const x = event.clientX - rect.left - rect.width / 2;

            const y = event.clientY - rect.top - rect.height / 2;

            button.style.transform =
                `translate(${x * 0.055}px, ${y * 0.055}px)`;
        });

        button.addEventListener("pointerleave", () => {

            button.style.transform = "";
        });

    });
}


/* 14. ENTRANCE ANIMATION */

function initAnimation() {

    const elements = document.querySelectorAll(
        ".site-header, .intro, .card, .card-caption, .theme-section, .site-footer"
    );

    const reduced = matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduced) {
        body.classList.add("is-ready");
        return;
    }

    if (window.gsap) {

        gsap.fromTo(
            elements,
            {
                opacity: 0,
                y: 22
            },
            {
                opacity: 1,
                y: 0,
                duration: 0.85,
                stagger: 0.11,
                ease: "power3.out",
                onComplete: () => {
                    body.classList.add("is-ready");
                }
            }
        );

    } else {

        elements.forEach(element => {
            element.style.opacity = "1";
            element.style.transform = "none";
        });

        body.classList.add("is-ready");

    }

}


/* 15. INITIALIZE */

function initCard() {

    console.log("NFC Card starting...");

    try {
        renderProfile();
        console.log("Profile: OK");
    } catch (error) {
        console.error("Profile error:", error);
    }

    try {
        initThemes();
    } catch (error) {
        console.error("Theme error:", error);
    }

    try {
        initParticles();
        initTilt();
        initMagnetic();
        initAnimation();
    } catch (error) {
        console.error("Animation error:", error);
        body.classList.add("is-ready");
    }

    console.log("NFC Card initialized.");
}


/* 16. START */

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initCard,
        { once: true }
    );

} else {

    initCard();

}
