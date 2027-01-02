(() => {
  const localPreview = ["localhost", "127.0.0.1"].includes(location.hostname);
  if (localPreview) {
    document.querySelectorAll("[data-growthos-demo]").forEach((link) => {
      link.href = "http://127.0.0.1:43173/beauty-salon/dashboard?lang=bs&utm_source=digital-x-marketing.com&utm_medium=growthos_showcase";
      link.target = "_blank";
      link.rel = "noopener";
    });
  }

  const captionsByLanguage = {
    bs: {
      dashboard: "Jedan pregled prihoda, pipelinea, termina i aktivnosti.",
      crm: "Leadovi, vrijednost i naredni koraci kroz jasan prodajni pipeline.",
      "second-brain": "Znanje, izvori i poslovni kontekst dostupni timu na jednom mjestu.",
    },
    en: {
      dashboard: "Revenue, pipeline, appointments and activity in one view.",
      crm: "Track leads, deal values and next steps through the sales pipeline.",
      "second-brain": "Team knowledge, sources and business context in one place.",
    },
    de: {
      dashboard: "Umsatz, Vertriebspipeline, Termine und Aktivitäten im Überblick.",
      crm: "Leads, Auftragswerte und nächste Schritte in der Vertriebspipeline.",
      "second-brain": "Teamwissen, Quellen und Geschäftskontext an einem Ort.",
    },
  };
  const captions = captionsByLanguage[document.documentElement.lang] || captionsByLanguage.bs;

  const image = document.querySelector("[data-growthos-preview]");
  const caption = document.querySelector("[data-growthos-caption]");
  const frame = image?.closest(".growthos-product-frame");

  document.querySelectorAll("[data-preview-target]").forEach((button) => {
    button.addEventListener("click", () => {
      const view = button.dataset.previewTarget;
      if (!Object.hasOwn(captions, view) || !image) return;

      document.querySelectorAll("[data-preview-target]").forEach((control) => {
        const active = control === button;
        control.classList.toggle("is-active", active);
        control.setAttribute("aria-pressed", String(active));
      });

      frame?.classList.add("is-changing");
      const show = () => {
        image.src = new URL(`growthos-${view}.webp`, image.src).href;
        image.alt = button.textContent.trim();
        if (caption) caption.textContent = captions[view];
        frame?.classList.remove("is-changing");
      };
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) show();
      else setTimeout(show, 120);
    });
  });
})();

