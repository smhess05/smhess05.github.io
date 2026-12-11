/*
  Sawyer Hess portfolio scripts
  Each feature checks that its elements exist first, so this one file
  can load on every page without errors.

  1. Mobile menu toggle (every page)
  2. Navigation bar turns solid on scroll (home page)
  3. Project filters (projects page)
  4. Project detail dialog (projects page)
  5. Contact form validation and sending spinner (contact page)
  6. Dark mode toggle (every page)
  7. Fade in on scroll (every page)
  8. FAQ accordion with jQuery (contact page)
  9. Print or save as PDF button (resume page)
*/

"use strict";

/* ---------------------------------------------------------
   1. Mobile menu toggle
   The button flips aria-expanded so screen readers know
   whether the menu is open. The CSS shows the links when the
   header has the menu-open class.
--------------------------------------------------------- */
function setUpMenu() {
  const header = document.getElementById("site-header");
  const toggle = document.querySelector(".nav-toggle");
  if (!header || !toggle) return;
  const label = toggle.querySelector(".nav-toggle-label");

  function setOpen(open) {
    toggle.setAttribute("aria-expanded", String(open));
    header.classList.toggle("menu-open", open);
    if (label) label.textContent = open ? "Close" : "Menu";
  }

  toggle.addEventListener("click", function () {
    setOpen(toggle.getAttribute("aria-expanded") !== "true");
  });

  // Escape closes the menu and puts focus back on the button
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && header.classList.contains("menu-open")) {
      setOpen(false);
      toggle.focus();
    }
  });
}

/* ---------------------------------------------------------
   2. Navigation bar turns solid on scroll
   On the home page the bar sits see-through over the hero
   image. Once the page scrolls a little, it gets a solid
   background so the links stay readable over the content.
--------------------------------------------------------- */
function setUpScrollingNav() {
  const header = document.getElementById("site-header");
  if (!header) return;

  function update() {
    header.classList.toggle("is-scrolled", window.scrollY > 40);
  }

  window.addEventListener("scroll", update, { passive: true });
  update(); // set the right state if the page loads already scrolled
}

/* ---------------------------------------------------------
   3. Project filters
   The filter buttons only appear when JavaScript runs (see the
   .js .filters rule in the CSS), so visitors without it simply
   see every project.
--------------------------------------------------------- */
function setUpFilters() {
  const group = document.querySelector(".filters");
  const count = document.getElementById("filter-count");
  const tiles = document.querySelectorAll(".tile-grid .tile");
  if (!group || tiles.length === 0) return;

  const buttons = group.querySelectorAll(".filter");

  function applyFilter(filter) {
    let shown = 0;

    tiles.forEach(function (tile) {
      const matches = filter === "all" || tile.dataset.category === filter;
      tile.hidden = !matches;
      if (matches) shown += 1;
    });

    buttons.forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.dataset.filter === filter));
    });

    if (count) {
      count.textContent = "Showing " + shown + (shown === 1 ? " project" : " projects");
    }
  }

  buttons.forEach(function (button) {
    button.addEventListener("click", function () {
      applyFilter(button.dataset.filter);
    });
  });

  applyFilter("all");
}

/* ---------------------------------------------------------
   4. Project detail dialog
   Each tile links to a full write up further down the page.
   With JavaScript, clicking a tile copies that write up into
   a <dialog> instead, so visitors never lose their place.
--------------------------------------------------------- */
function setUpProjectDialog() {
  const dialog = document.getElementById("project-modal");
  const body = document.getElementById("modal-body");
  if (!dialog || !body || typeof dialog.showModal !== "function") return;

  const closeButton = dialog.querySelector(".modal-close");
  let lastTrigger = null;

  function openProject(id, trigger) {
    const source = document.getElementById(id);
    if (!source) return;

    // Copy the article, then rename its ids so none are duplicated
    const copy = source.cloneNode(true);
    copy.removeAttribute("id");
    const title = copy.querySelector("h3");
    if (title) title.id = "modal-title";
    copy.setAttribute("aria-labelledby", "modal-title");

    body.replaceChildren(copy);
    dialog.setAttribute("aria-labelledby", "modal-title");
    lastTrigger = trigger || null;

    dialog.showModal();
    dialog.scrollTop = 0;
    dialog.classList.remove("is-opening");
    void dialog.offsetWidth; // restarts the opening animation
    dialog.classList.add("is-opening");
    history.replaceState(null, "", "#" + id);
  }

  function closeProject() {
    dialog.close();
  }

  // Tidy up however the dialog closes (button, Escape, or backdrop)
  dialog.addEventListener("close", function () {
    history.replaceState(null, "", window.location.pathname);
    if (lastTrigger) lastTrigger.focus();
  });

  closeButton.addEventListener("click", closeProject);

  // A click on the dark backdrop lands on the dialog element itself
  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) closeProject();
  });

  document.querySelectorAll("a[data-project]").forEach(function (link) {
    link.addEventListener("click", function (event) {
      event.preventDefault();
      openProject(link.dataset.project, link);
    });
  });

  // Links from the home page (projects.html#wren) open that project
  const hash = window.location.hash.slice(1);
  if (hash && document.querySelector('a[data-project="' + hash + '"]')) {
    openProject(hash, document.querySelector('a[data-project="' + hash + '"]'));
  }
}

/* ---------------------------------------------------------
   5. Contact form validation
   The HTML already has required, type="email", and minlength,
   so the browser validates even without JavaScript. This script
   swaps the browser's popups for clear messages under each field.
--------------------------------------------------------- */
function getErrorMessage(field) {
  const v = field.validity;
  const label = document.querySelector('label[for="' + field.id + '"]').textContent;

  if (v.valueMissing) {
    return field.tagName === "SELECT"
      ? "Please choose an option."
      : label + " is required.";
  }
  if (v.typeMismatch) return "Enter an email address like name@example.com.";
  if (v.tooShort) return label + " needs at least " + field.minLength + " characters. You have " + field.value.length + ".";
  if (v.tooLong) return label + " can be at most " + field.maxLength + " characters.";
  return "";
}

function showFieldState(field) {
  const errorEl = document.getElementById(field.id + "-error");
  const message = field.checkValidity() ? "" : getErrorMessage(field);
  if (errorEl) errorEl.textContent = message;
  field.setAttribute("aria-invalid", message ? "true" : "false");
  return message === "";
}

function setUpContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const status = document.getElementById("form-status");
  const fields = form.querySelectorAll("input, select, textarea");
  const message = document.getElementById("message");
  const counter = document.getElementById("message-count");

  // We show our own messages, so turn off the browser's popups
  form.noValidate = true;

  // Live character count for the message box
  if (message && counter) {
    message.addEventListener("input", function () {
      counter.textContent = message.value.length;
    });
  }

  fields.forEach(function (field) {
    // Check a field when the visitor leaves it...
    field.addEventListener("blur", function () {
      if (field.value !== "") showFieldState(field);
    });
    // ...and clear the error as soon as they fix it
    field.addEventListener("input", function () {
      if (field.getAttribute("aria-invalid") === "true") showFieldState(field);
    });
  });

  function setStatus(text, isError) {
    status.replaceChildren();
    const p = document.createElement("p");
    p.textContent = text;
    if (isError) p.className = "is-error";
    status.appendChild(p);
  }

  form.addEventListener("submit", async function (event) {
    event.preventDefault();

    let firstInvalid = null;
    fields.forEach(function (field) {
      const ok = showFieldState(field);
      if (!ok && !firstInvalid) firstInvalid = field;
    });

    if (firstInvalid) {
      setStatus("Please fix the highlighted fields and try again.", true);
      firstInvalid.focus();
      return;
    }

    const firstName = form.elements.name.value.trim().split(" ")[0];
    const endpoint = form.getAttribute("action");

    // No endpoint yet: confirm the checks passed without pretending it sent
    if (!endpoint) {
      setStatus("Thanks, " + firstName + ". Everything checks out. This form isn't connected to an inbox yet, so nothing was sent.", false);
      return;
    }

    // With an endpoint (such as Formspree), send the message for real.
    // The button shows a spinner and can't be clicked twice while it sends.
    const submitButton = form.querySelector("button[type=submit]");
    const submitLabel = submitButton.querySelector(".btn-label");
    submitButton.disabled = true;
    submitButton.classList.add("is-sending");
    if (submitLabel) submitLabel.textContent = "Sending";
    status.replaceChildren();

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" }
      });
      if (!response.ok) throw new Error("Request failed");
      form.reset();
      if (counter) counter.textContent = "0";
      setStatus("Thanks, " + firstName + ". Your message was sent and I'll reply by email.", false);
    } catch (error) {
      setStatus("Your message didn't send. Check your connection and try again.", true);
    } finally {
      submitButton.disabled = false;
      submitButton.classList.remove("is-sending");
      if (submitLabel) submitLabel.textContent = "Send message";
    }
  });
}

/* ---------------------------------------------------------
   6. Dark mode toggle
   The theme itself is all CSS variables. This only flips the
   data-theme attribute on <html> between "light" and "dark",
   and remembers the choice. A small script in each page's head
   applies the saved choice before anything draws, so there's
   no flash of the wrong theme on load.
--------------------------------------------------------- */
function getSavedTheme() {
  try {
    return localStorage.getItem("theme");
  } catch (error) {
    return null; // storage can be blocked, so fall back to the system setting
  }
}

function setUpThemeToggle() {
  const root = document.documentElement;
  const button = document.querySelector(".theme-toggle");
  if (!button) return;

  function applyTheme(theme, save) {
    root.setAttribute("data-theme", theme);
    button.setAttribute("aria-pressed", String(theme === "dark"));
    if (save) {
      try {
        localStorage.setItem("theme", theme);
      } catch (error) {
        // Not saved, but the switch still works for this page
      }
    }
  }

  // Match the button to whatever the head script already applied
  applyTheme(root.getAttribute("data-theme") === "dark" ? "dark" : "light", false);

  button.addEventListener("click", function () {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next, true);
  });

  // Until the visitor picks a theme, follow their system setting live
  if (window.matchMedia) {
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function (event) {
      if (!getSavedTheme()) applyTheme(event.matches ? "dark" : "light", false);
    });
  }
}

/* ---------------------------------------------------------
   7. Fade in on scroll
   Elements with the "reveal" class start hidden (see the CSS)
   and fade up the first time they scroll into view. Siblings get
   a growing delay so a row of cards arrives one after another.
--------------------------------------------------------- */
function setUpReveal() {
  const items = document.querySelectorAll(".reveal");
  if (items.length === 0) return;

  // Stagger: number each reveal item among its revealing siblings
  items.forEach(function (item) {
    const siblings = Array.from(item.parentElement.children).filter(function (el) {
      return el.classList.contains("reveal");
    });
    item.style.setProperty("--reveal-order", String(Math.min(siblings.indexOf(item), 5)));
  });

  const prefersLessMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Without IntersectionObserver, or when motion is reduced, just show everything
  if (!("IntersectionObserver" in window) || prefersLessMotion) {
    items.forEach(function (item) { item.classList.add("is-visible"); });
    return;
  }

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target); // only animate once
      }
    });
  }, { rootMargin: "0px 0px -8% 0px" });

  items.forEach(function (item) { observer.observe(item); });
}

/* ---------------------------------------------------------
   8. FAQ accordion with jQuery
   jQuery (js/vendor/jquery-4.1.0.min.js) loads only on the
   contact page. Each question is a button. Clicking it slides
   its answer open or closed with jQuery's slideToggle and
   updates aria-expanded so screen readers hear the change.
   Without JavaScript every answer simply stays visible.
--------------------------------------------------------- */
function setUpFaq() {
  if (typeof window.jQuery !== "function") return;
  const $ = window.jQuery;
  const $toggles = $(".faq-toggle");
  if ($toggles.length === 0) return;

  const prefersLessMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const speed = prefersLessMotion ? 0 : 250;

  // Answers start closed (the CSS hides them), so the buttons should say so
  $toggles.attr("aria-expanded", "false");

  $toggles.on("click", function () {
    const $button = $(this);
    const isOpen = $button.attr("aria-expanded") === "true";
    const $answer = $("#" + $button.attr("aria-controls"));

    $button.attr("aria-expanded", String(!isOpen));
    $answer.stop(true, true).slideToggle(speed);
  });
}

/* ---------------------------------------------------------
   9. Print or save as PDF
   Opens the browser's print dialog. The print stylesheet in
   styles.css turns the resume into a clean black and white
   page, and "Save as PDF" in that dialog makes a PDF copy.
--------------------------------------------------------- */
function setUpPrintButton() {
  const button = document.getElementById("print-resume");
  if (!button) return;
  button.addEventListener("click", function () {
    window.print();
  });
}

/* ---------------------------------------------------------
   Start everything once the page has loaded
--------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", function () {
  setUpMenu();
  setUpScrollingNav();
  setUpFilters();
  setUpProjectDialog();
  setUpContactForm();
  setUpThemeToggle();
  setUpReveal();
  setUpFaq();
  setUpPrintButton();
});
