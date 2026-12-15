// BEKADEX main script

// ---------- Mobile menu ----------
const navToggle = document.querySelector(".nav-toggle");
const navMenu = document.getElementById("nav-menu");

function setMenu(open) {
  navMenu.classList.toggle("is-open", open);
  navToggle.setAttribute("aria-expanded", String(open));
  navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

if (navToggle && navMenu) {
  navToggle.addEventListener("click", () => {
    setMenu(!navMenu.classList.contains("is-open"));
  });

  // Close the menu when a link is clicked
  navMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenu(false));
  });

  // Close the menu with the Escape key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setMenu(false);
  });
}

// ---------- Footer year ----------
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

// ---------- Contact form: email (Web3Forms) + Google Sheet ----------
const SHEET_URL = "https://script.google.com/macros/s/AKfycby0Py58yMmK7LZ7isRUiQQeC-dQw1gnrAeT84az5g0zc1z9sIKB1KkVJ4zYhhc8FKL9/exec";
const contactForm = document.getElementById("contact-form");

if (contactForm) {
  const statusBox = document.getElementById("form-status");
  const submitBtn = contactForm.querySelector('button[type="submit"]');
  const submitLabel = submitBtn.textContent;

  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    statusBox.className = "form-status";
    statusBox.textContent = "";
    submitBtn.disabled = true;
    submitBtn.textContent = "Sending...";

    const formData = new FormData(contactForm);

    // Combine the service checkboxes into one line
    const services = formData.getAll("services");
    formData.delete("services");
    formData.set("Services Interested In", services.length ? services.join(", ") : "Not specified");

    // Copy of the data for the Google Sheet (without the Web3Forms key)
    const sheetData = new URLSearchParams();
    for (const [key, value] of formData.entries()) {
      if (key !== "access_key") sheetData.append(key, value);
    }

    // 1. Email notification through Web3Forms
    const emailRequest = fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { Accept: "application/json" },
      body: formData,
    }).then(async (response) => {
      const result = await response.json();
      return response.ok && result.success === true;
    });

    // 2. Save the lead in the Google Sheet
    const sheetEnabled = SHEET_URL.startsWith("https://");
    const sheetRequest = sheetEnabled
      ? fetch(SHEET_URL, { method: "POST", mode: "no-cors", body: sheetData }).then(() => true)
      : Promise.resolve(false);

    const [emailResult, sheetResult] = await Promise.allSettled([emailRequest, sheetRequest]);
    const emailOk = emailResult.status === "fulfilled" && emailResult.value === true;
    const sheetOk = sheetResult.status === "fulfilled" && sheetResult.value === true;

    // Success if the lead was captured in at least one place
        if (emailOk || sheetOk) {
      window.location.href = "thank-you.html";
      return;
    } else {
      statusBox.className = "form-status is-error";
      statusBox.textContent = "Something went wrong and your message was not sent. Please try again, or contact us on WhatsApp or by email.";
    }

    submitBtn.disabled = false;
    submitBtn.textContent = submitLabel;
  });
}


// ---------- Floating chat buttons (WhatsApp + Telegram) ----------
(function () {
  if (document.querySelector(".float-contact")) return;

  const message = "Hello BEKADEX! I'm interested in your digital marketing services. I'd like to learn how you can help my business grow.";
  const whatsappUrl = "https://wa.me/251984839329?text=" + encodeURIComponent(message);
  const telegramUrl = "https://t.me/Bekadex";

  const box = document.createElement("div");
  box.className = "float-contact";
  box.innerHTML =
    '<a class="float-btn float-btn--telegram" href="' + telegramUrl + '" target="_blank" rel="noopener" aria-label="Message BEKADEX on Telegram" title="Telegram">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>' +
    '</a>' +
    '<a class="float-btn float-btn--whatsapp" href="' + whatsappUrl + '" target="_blank" rel="noopener" aria-label="Chat with BEKADEX on WhatsApp" title="WhatsApp">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>' +
    '</a>';

  document.body.appendChild(box);
})();


// ---------- Cookie consent ----------
(function () {
  const KEY = "bekadex_cookie_consent"; // "accepted" or "declined"

  function readChoice() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function saveChoice(value) {
    try { localStorage.setItem(KEY, value); } catch (e) { /* storage blocked: ignore */ }
  }

  // Other scripts (analytics, ads) can check this and listen for changes
  window.bekadexConsent = { status: readChoice };

  function announce(choice) {
    document.dispatchEvent(new CustomEvent("bekadex:consent", { detail: { choice: choice } }));
  }

  let banner = null;

  function closeBanner() {
    if (banner) banner.remove();
    banner = null;
    document.documentElement.style.removeProperty("--banner-h");
  }

  function openBanner() {
    if (banner) return;

    banner = document.createElement("div");
    banner.className = "cookie-banner";
    banner.setAttribute("role", "dialog");
    banner.setAttribute("aria-labelledby", "cookie-title");
    banner.setAttribute("aria-describedby", "cookie-text");
    banner.innerHTML =
      '<h2 id="cookie-title">Cookies on BEKADEX</h2>' +
      '<p id="cookie-text">We use essential cookies to run this website. With your permission, we also use analytics and marketing cookies to understand visits and measure our advertising. Read our <a href="cookies.html">Cookie Policy</a>.</p>' +
      '<div class="cookie-actions">' +
        '<button type="button" class="btn btn--primary" data-choice="accepted">Accept all</button>' +
        '<button type="button" class="btn btn--outline" data-choice="declined">Decline</button>' +
      '</div>';

    banner.addEventListener("click", function (event) {
      const button = event.target.closest("[data-choice]");
      if (!button) return;
      const choice = button.getAttribute("data-choice");
      saveChoice(choice);
      closeBanner();
      announce(choice);
    });

    document.body.appendChild(banner);
    document.documentElement.style.setProperty("--banner-h", banner.offsetHeight + "px");
  }

  // Show the banner only if the visitor has not chosen yet
  if (!readChoice()) openBanner();

  // Add a "Cookie Settings" link to the footer legal links
  const legalList = document.querySelector(".legal-links");
  if (legalList) {
    const item = document.createElement("li");
    item.innerHTML = '<button type="button" class="link-btn">Cookie Settings</button>';
    item.firstChild.addEventListener("click", openBanner);
    legalList.appendChild(item);
  }
})();


// ---------- Tracking: Google Analytics + Meta Pixel (only after cookie consent) ----------
(function () {
  // Fill these two in once you have created your accounts (see Part B).
  // While a value is empty, that tool is simply not loaded.
  const GA_ID = "";     // looks like: G-XXXXXXXXXX
  const PIXEL_ID = "";  // a number with about 15 digits

  let loaded = false;

  function loadGoogleAnalytics() {
    if (!GA_ID) return;
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA_ID);
    document.head.appendChild(script);

    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", GA_ID);
  }

  function loadMetaPixel() {
    if (!PIXEL_ID) return;
    /* Standard Meta Pixel loader */
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n;
      n.push = n; n.loaded = true; n.version = "2.0"; n.queue = [];
      t = b.createElement(e); t.async = true; t.src = v;
      s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", PIXEL_ID);
    window.fbq("track", "PageView");
  }

  function loadTracking() {
    if (loaded) return;
    loaded = true;
    loadGoogleAnalytics();
    loadMetaPixel();

    // Count a real lead when someone reaches the thank-you page
    if (window.location.pathname.endsWith("thank-you.html")) {
      if (window.gtag) window.gtag("event", "generate_lead");
      if (window.fbq) window.fbq("track", "Lead");
    }
  }

  // Visitor already accepted on an earlier visit
  if (window.bekadexConsent && window.bekadexConsent.status() === "accepted") loadTracking();

  // Visitor just clicked a button on the banner
  document.addEventListener("bekadex:consent", function (event) {
    const choice = event.detail.choice;
    if (choice === "accepted") loadTracking();
    // If they decline after tracking had started, reload so it stops
    if (choice === "declined" && loaded) window.location.reload();
  });
})();


// ---------- Footer social icons ----------
(function () {
  const brand = document.querySelector(".footer-brand");
  if (!brand || brand.querySelector(".social-links")) return;

  const waLink = "https://wa.me/251984839329?text=" + encodeURIComponent("Hello BEKADEX! I'm interested in your digital marketing services.");

  const socials = [
    {
      name: "Instagram",
      url: "https://www.instagram.com/bekadex",
      icon: '<rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>'
    },
    {
      name: "Facebook",
      url: "https://www.facebook.com/share/1MzwZiqX9F/",
      icon: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>'
    },
    {
      name: "Telegram",
      url: "https://t.me/Bekadex",
      icon: '<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>'
    },
    {
      name: "WhatsApp",
      url: waLink,
      icon: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>'
    }
  ];

  const title = document.createElement("p");
  title.className = "footer-follow";
  title.textContent = "Follow us";

  const list = document.createElement("ul");
  list.className = "social-links";
  list.setAttribute("aria-label", "BEKADEX on social media");

  socials.forEach(function (s) {
    const li = document.createElement("li");
    li.innerHTML =
      '<a href="' + s.url + '" target="_blank" rel="noopener" aria-label="BEKADEX on ' + s.name + '" title="' + s.name + '">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true">' + s.icon + '</svg></a>';
    list.appendChild(li);
  });

  brand.appendChild(title);
  brand.appendChild(list);
})();


