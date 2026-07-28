/* ================================================================
   AquaPro Plomberie — JavaScript
   ----------------------------------------------------------------
   Fonctionnalités :
   1.  Menu responsive (hamburger) + overlay
   2.  Fermeture du menu au clic sur un lien / Échap
   3.  En-tête : ombre au défilement
   4.  Lien de navigation actif selon la section visible
   5.  Bouton « Retour en haut »
   6.  Apparition progressive des sections (.reveal)
   7.  Accordéon FAQ accessible
   8.  Validation du formulaire de contact
   9.  Année dynamique dans le footer
   Aucune bibliothèque externe — JavaScript natif (vanilla).
   ================================================================ */

(function () {
  "use strict";

  /* Petit raccourci de sélection */
  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));


  /* ============================================================
     1 & 2. MENU RESPONSIVE (hamburger)
     ============================================================ */
  const burger  = $("#burger");
  const nav      = $("#nav");
  const overlay  = $("#navOverlay");

  /** Ouvre ou ferme le menu mobile */
  function toggleMenu(open) {
    const willOpen = open ?? !nav.classList.contains("is-open");

    nav.classList.toggle("is-open", willOpen);
    burger.classList.toggle("is-open", willOpen);
    burger.setAttribute("aria-expanded", String(willOpen));
    burger.setAttribute("aria-label", willOpen ? "Fermer le menu" : "Ouvrir le menu");

    // Overlay sombre
    if (willOpen) {
      overlay.hidden = false;
      // Force le reflow pour que la transition d'opacité s'applique
      requestAnimationFrame(() => overlay.classList.add("is-visible"));
    } else {
      overlay.classList.remove("is-visible");
      // On masque après la transition
      setTimeout(() => { overlay.hidden = true; }, 250);
    }

    // Empêche le défilement de la page quand le menu est ouvert
    document.body.style.overflow = willOpen ? "hidden" : "";
  }

  if (burger && nav && overlay) {
    burger.addEventListener("click", () => toggleMenu());
    overlay.addEventListener("click", () => toggleMenu(false));

    // Ferme le menu quand on clique sur un lien de navigation
    $$(".nav__link, .nav__item--cta a", nav).forEach((link) => {
      link.addEventListener("click", () => toggleMenu(false));
    });

    // Ferme le menu avec la touche Échap
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && nav.classList.contains("is-open")) toggleMenu(false);
    });

    // Ferme le menu si l'on repasse en affichage bureau
    window.addEventListener("resize", () => {
      if (window.innerWidth > 900 && nav.classList.contains("is-open")) toggleMenu(false);
    });
  }


  /* ============================================================
     3. EN-TÊTE : ombre au défilement
     ============================================================ */
  const header = $("#header");
  const toTop  = $("#toTop");

  /** Mise à jour selon la position de défilement (optimisée) */
  let ticking = false;
  function onScroll() {
    const y = window.scrollY;

    if (header) header.classList.toggle("is-scrolled", y > 10);
    if (toTop)  toTop.classList.toggle("is-visible", y > 500);

    ticking = false;
  }
  window.addEventListener("scroll", () => {
    if (!ticking) {
      window.requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });
  onScroll(); // état initial


  /* ============================================================
     4. LIEN DE NAVIGATION ACTIF (section visible)
     ============================================================ */
  const sections = $$("main section[id]");
  const navLinks = $$(".nav__link");

  if (sections.length && navLinks.length && "IntersectionObserver" in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach((link) =>
            link.classList.toggle("is-active", link.getAttribute("href") === "#" + id)
          );
        }
      });
    }, {
      // La section est « active » quand elle occupe le milieu de l'écran
      rootMargin: "-45% 0px -50% 0px",
      threshold: 0
    });
    sections.forEach((s) => spy.observe(s));
  }


  /* ============================================================
     5. BOUTON « RETOUR EN HAUT »
     ============================================================ */
  if (toTop) {
    toTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }


  /* ============================================================
     6. APPARITION PROGRESSIVE DES SECTIONS (.reveal)
     ============================================================ */
  const revealEls = $$(".reveal");

  if (revealEls.length && "IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target); // une seule fois
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    // Repli : si l'API n'existe pas, on affiche tout
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }


  /* ============================================================
     7. ACCORDÉON FAQ
     ============================================================ */
  const faqButtons = $$(".faq__question");

  faqButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const answer  = document.getElementById(btn.getAttribute("aria-controls"));
      const item     = btn.closest(".faq__item");
      const isOpen  = btn.getAttribute("aria-expanded") === "true";

      // Ferme toutes les autres réponses (comportement accordéon)
      faqButtons.forEach((other) => {
        if (other !== btn) {
          const otherAnswer = document.getElementById(other.getAttribute("aria-controls"));
          other.setAttribute("aria-expanded", "false");
          other.closest(".faq__item").classList.remove("is-open");
          if (otherAnswer) {
            otherAnswer.style.maxHeight = null;
            otherAnswer.hidden = true;
          }
        }
      });

      // Bascule la réponse courante
      if (isOpen) {
        btn.setAttribute("aria-expanded", "false");
        item.classList.remove("is-open");
        answer.style.maxHeight = null;
        // On attend la fin de la transition avant de masquer (accessibilité)
        answer.addEventListener("transitionend", function hide() {
          answer.hidden = true;
          answer.removeEventListener("transitionend", hide);
        });
      } else {
        answer.hidden = false;
        btn.setAttribute("aria-expanded", "true");
        item.classList.add("is-open");
        // Ajuste la hauteur pour l'animation d'ouverture
        answer.style.maxHeight = answer.scrollHeight + "px";
      }
    });
  });


  /* ============================================================
     8. VALIDATION DU FORMULAIRE DE CONTACT
     ============================================================ */
  const form   = $("#contactForm");
  const status = $("#formStatus");

  if (form) {
    /* Règles de validation par champ */
    const validators = {
      name: (v) =>
        v.trim().length >= 2 || "Veuillez indiquer votre nom (2 caractères minimum).",
      phone: (v) =>
        /^(?:\+?\d[\s.-]?){9,}$/.test(v.trim()) ||
        "Numéro de téléphone invalide (au moins 9 chiffres).",
      email: (v) =>
        /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ||
        "Adresse email invalide.",
      message: (v) =>
        v.trim().length >= 10 || "Message trop court (10 caractères minimum)."
    };

    /** Valide un champ et affiche/efface son message d'erreur */
    function validateField(field) {
      const rule = validators[field.name];
      if (!rule) return true;

      const result   = rule(field.value);
      const errorBox = document.getElementById("error-" + field.name);
      const isValid  = result === true;

      field.classList.toggle("is-invalid", !isValid);
      field.setAttribute("aria-invalid", String(!isValid));
      if (errorBox) errorBox.textContent = isValid ? "" : result;

      return isValid;
    }

    // Validation en direct : dès que l'utilisateur corrige un champ
    $$(".form__input", form).forEach((field) => {
      field.addEventListener("blur", () => validateField(field));
      field.addEventListener("input", () => {
        if (field.classList.contains("is-invalid")) validateField(field);
      });
    });

    // Soumission
    form.addEventListener("submit", (e) => {
      e.preventDefault();

      // Valide tous les champs
      const fields   = $$(".form__input", form);
      let allValid  = true;
      let firstBad  = null;

      fields.forEach((field) => {
        if (!validateField(field)) {
          allValid = false;
          if (!firstBad) firstBad = field;
        }
      });

      if (!allValid) {
        status.textContent = "Veuillez corriger les champs en rouge.";
        status.className = "form__status is-error";
        firstBad?.focus();
        return;
      }

      /* --------------------------------------------------------
         ✅ Formulaire valide.
         Site statique (GitHub Pages) = pas de serveur.
         Pour recevoir réellement les messages, deux options :
         A) Ajoutez action="https://formspree.io/f/VOTRE_ID"
            method="POST" sur la balise <form> puis supprimez
            le e.preventDefault() ci-dessus ;
         B) Ouvrez le client mail du visiteur (décommentez ci-dessous).
         -------------------------------------------------------- */

      // --- Option B : ouverture du client email (facultatif) ---
      // const data = new FormData(form);
      // const corps = `Nom : ${data.get("name")}%0D%0A` +
      //               `Téléphone : ${data.get("phone")}%0D%0A` +
      //               `Email : ${data.get("email")}%0D%0A%0D%0A` +
      //               `${data.get("message")}`;
      // window.location.href =
      //   `mailto:contact@aquapro-plomberie.fr?subject=Demande de devis&body=${corps}`;

      // Retour visuel de confirmation (démo)
      status.textContent =
        "✅ Merci ! Votre demande a bien été envoyée. Nous vous recontactons très vite.";
      status.className = "form__status is-success";
      form.reset();

      // Efface le message après quelques secondes
      setTimeout(() => {
        status.textContent = "";
        status.className = "form__status";
      }, 6000);
    });
  }


  /* ============================================================
     9. ANNÉE DYNAMIQUE DANS LE FOOTER
     ============================================================ */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

})();
