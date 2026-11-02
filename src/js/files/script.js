import { _slideUp, _slideToggle, scrollToAnchor } from "./functions.js";
import { flsModules } from "./modules.js";

// Корень сайта относительно app.min.js — чтобы пути работали и из языковых подпапок (/uk/, /de/ ...)
const siteRoot = new URL("../", document.currentScript?.src || window.location.href);

window.addEventListener("scroll", () => {
  const bottomHeaderHeight =
    document.querySelector(".bottom-header").clientHeight;
  // console.log(bottomHeaderHeight);
  if (window.scrollY >= 300) {
    document.body.classList.add("show-menu");
    if (window.innerWidth < 992) {
      document.body.style.paddingTop = `${bottomHeaderHeight}px`;
    }
  } else {
    document.body.classList.remove("show-menu");
    if (window.innerWidth < 992) {
      document.body.style.paddingTop = `0px`;
    }
  }
});

if (document.querySelector(".menu__link") && window.innerWidth < 992) {
  const menuLinks = document.querySelectorAll(".menu__link");
  menuLinks.forEach((menuLink) => {
    menuLink.addEventListener("click", () => {
      document
        .querySelector(".bottom-header__icon")
        .classList.remove("_spoller-active");
      _slideUp(document.querySelector(".bottom-header__menu"), 500);
    });
  });
}

if (document.querySelector(".form-offer")) {
  const sendForm = document.querySelector(".form-offer");
  sendForm.addEventListener("submit", async function sendFormFunc(e) {
    e.preventDefault();
    const formData = new FormData(sendForm);
    let response = await fetch(new URL("files/sendmail.php", siteRoot), {
      method: "POST",
      body: formData,
    });
    if (response.ok) {
      sendForm.reset();

      try {
        gtag("event", "form", { form_name: "contactForm" });
      } catch (e) {
        console.log("Google tag error", e);
      }

      setTimeout(() => flsModules.popup.open("#thanks"), 100);
    } else {
      setTimeout(() => flsModules.popup.open("#error"), 100);
    }
  });
}

if (document.querySelector(".menu_button")) {
  const spollerLinks = document.querySelectorAll(".menu_button");
  spollerLinks.forEach((spollerLink) => {
    spollerLink.addEventListener("click", (e) => {
      const link = spollerLink.getAttribute("data-href");
      const absoluteLink = window.location.href;

      if (absoluteLink.includes(link)) {
        e.preventDefault();
        return;
      }

      setTimeout(() => window.location.replace(link), 300);
    });
  });
}

// setSpollerAction(document.querySelector('.right-help-spollers__title'))
if (document.querySelector(".left-help-spollers__body button")) {
  const leftHelpBtns = document.querySelectorAll(
    ".left-help-spollers__body button",
  );
  leftHelpBtns.forEach((leftHelpBtn) => {
    leftHelpBtn.addEventListener("click", () => {
      const spollerTargetName = leftHelpBtn.dataset.targetSpoller;
      const spollerTarget = document?.querySelector(spollerTargetName);
      if (spollerTarget) {
        spollerTarget.classList.toggle("_spoller-active");
        _slideToggle(spollerTarget.nextElementSibling);
        history.pushState(null, null, spollerTargetName);
        scrollToAnchor(window.location.hash);
      }
    });
  });
}

if (document.querySelector(".fullYear")) {
  document.querySelectorAll(".fullYear").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });
}

if (document.querySelector(".plan")) {
  const plans = document.querySelectorAll(".plan");

  plans.forEach((plan) => {
    const toggleBtn = plan.querySelector(".plan__toggle");
    const hiddenItems = plan.querySelectorAll(".plan__hidden");

    if (!toggleBtn || hiddenItems.length === 0) return;

    toggleBtn.addEventListener("click", () => {
      const isHidden =
        hiddenItems[0].style.display === "none" ||
        hiddenItems[0].style.display === "";

      hiddenItems.forEach((item) => {
        item.style.display = isHidden ? "flex" : "none";
      });

      // Тексты кнопки берутся из data-атрибутов (переводятся в словарях)
      toggleBtn.textContent = isHidden
        ? toggleBtn.dataset.textLess || "Less about the plan"
        : toggleBtn.dataset.textMore || "More about the plan";
    });
  });
}

(function preserveQueryParamsForLinks(selectors) {
  const currentParams = new URLSearchParams(window.location.search);

  if (![...currentParams.keys()].length) return;

  const selector = selectors.join(", ");
  const links = document.querySelectorAll(selector);

  if (!links.length) return;

  links.forEach((link) => {
    if (!link.hasAttribute("href")) return;

    const href = link.getAttribute("href");

    if (
      !href ||
      href.startsWith("#") ||
      href.startsWith("javascript:") ||
      href.startsWith("mailto:") ||
      href.startsWith("tel:")
    ) {
      return;
    }

    try {
      const url = new URL(link.href, window.location.origin);

      currentParams.forEach((value, key) => {
        if (!url.searchParams.has(key)) {
          url.searchParams.set(key, value);
        }
      });

      link.href = url.toString();
    } catch (e) {
      console.error("Error preserving query params for", link, e);
    }
  });
})([
  ".menu__link",
  ".btn_login_link",
  ".lang-switcher__link",
]);
