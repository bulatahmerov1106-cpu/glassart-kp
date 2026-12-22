const GLASS = {
  clear: {
    id: "clear",
    short: "Прозрачное стекло 8 мм",
    specName: "Стекло закалённое прозрачное 8 мм, полировка, вырезы под фурнитуру",
    specArt: "Прозрачное · обработка полировка с вырезами под фурнитуру",
    total: 4187490,
    vat: 199404,
  },
  matelux: {
    id: "matelux",
    short: "Матовое сатинированное стекло Matelux 8 мм",
    specName: "Стекло закалённое матовое сатинированное Matelux 8 мм, полировка, вырезы под фурнитуру",
    specArt: "Matelux · обработка полировка с вырезами под фурнитуру",
    total: 4887210,
    vat: 232724,
  },
};

const HYDRO = {
  extra: 420000,
  vat: 20000,
};

const PHONE_DISPLAY = "+7 (843) 245-30-15";

const state = {
  glass: "clear",
  hydro: false,
};

function formatMoney(kopecks) {
  const sign = kopecks < 0 ? "−" : "";
  const abs = Math.abs(kopecks);
  const rub = Math.floor(abs / 100);
  const kop = String(abs % 100).padStart(2, "0");
  return `${sign}${rub.toLocaleString("ru-RU")},${kop} ₽`;
}

function currentTotals() {
  const glass = GLASS[state.glass];
  const extra = state.hydro ? HYDRO.extra : 0;
  const extraVat = state.hydro ? HYDRO.vat : 0;
  return {
    glass,
    total: glass.total + extra,
    vat: glass.vat + extraVat,
  };
}

function configLabel() {
  const glass = GLASS[state.glass];
  return state.hydro
    ? `${glass.short} + гидрофобное покрытие · Prado PC`
    : `${glass.short} · Prado PC`;
}

function briefLabel() {
  const { glass, total } = currentTotals();
  const coating = state.hydro ? " + гидрофобное покрытие" : "";
  return `КП № 3663 · ${glass.short}${coating} · ${formatMoney(total)}`;
}

function render() {
  const { glass, total, vat } = currentTotals();
  const totalText = formatMoney(total);
  const vatText = formatMoney(vat);

  document.querySelectorAll("[data-total]").forEach((el) => {
    el.textContent = totalText;
  });
  document.querySelectorAll("[data-vat]").forEach((el) => {
    el.textContent = vatText;
  });
  document.querySelectorAll("[data-config]").forEach((el) => {
    el.textContent = configLabel();
  });

  const specName = document.querySelector("[data-spec-name]");
  const specArt = document.querySelector("[data-spec-art]");
  if (specName) specName.textContent = glass.specName;
  if (specArt) specArt.textContent = glass.specArt;

  const hydroRow = document.querySelector("[data-hydro-row]");
  if (hydroRow) hydroRow.hidden = !state.hydro;

  document.querySelectorAll("[data-glass]").forEach((card) => {
    const selected = card.dataset.glass === state.glass;
    card.classList.toggle("is-selected", selected);
    card.setAttribute("aria-checked", selected ? "true" : "false");
    const mark = card.querySelector(".select-mark");
    if (mark) {
      mark.textContent = selected
        ? "Выбрано"
        : card.dataset.glass === "matelux"
          ? "Выбрать Matelux"
          : "Выбрать прозрачное";
    }
  });

  const brief = document.querySelector("[data-call-brief]");
  if (brief) brief.textContent = briefLabel();
}

function setGlass(id) {
  if (!GLASS[id]) return;
  state.glass = id;
  render();
}

function openOverlay(el) {
  el.hidden = false;
  el.classList.add("is-open");
  document.body.style.overflow = "hidden";
}

function closeOverlay(el) {
  el.classList.remove("is-open");
  el.hidden = true;
  if (![...document.querySelectorAll(".overlay")].some((node) => node.classList.contains("is-open"))) {
    document.body.style.overflow = "";
  }
}

const callModal = document.getElementById("call-modal");
const lightbox = document.getElementById("lightbox");
const lightboxImg = lightbox.querySelector("img");
const hydroInput = document.getElementById("hydro");

document.querySelectorAll("[data-glass]").forEach((card) => {
  card.addEventListener("click", () => setGlass(card.dataset.glass));
});

hydroInput.addEventListener("change", () => {
  state.hydro = hydroInput.checked;
  render();
});

document.querySelectorAll("[data-open-call]").forEach((btn) => {
  btn.addEventListener("click", () => {
    render();
    openOverlay(callModal);
    callModal.querySelector(".call-btn").focus();
  });
});

document.querySelectorAll("[data-close-call]").forEach((btn) => {
  btn.addEventListener("click", () => closeOverlay(callModal));
});

callModal.addEventListener("click", (event) => {
  if (event.target === callModal) closeOverlay(callModal);
});

document.querySelector("[data-copy-phone]").addEventListener("click", async (event) => {
  const btn = event.currentTarget;
  try {
    await navigator.clipboard.writeText(PHONE_DISPLAY);
  } catch {
    const area = document.createElement("textarea");
    area.value = PHONE_DISPLAY;
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    area.remove();
  }
  btn.textContent = "Скопировано";
  window.setTimeout(() => {
    btn.textContent = "Скопировать номер";
  }, 1800);
});

document.querySelectorAll("[data-print]").forEach((btn) => {
  btn.addEventListener("click", () => window.print());
});

document.querySelectorAll("[data-lightbox]").forEach((img) => {
  img.addEventListener("click", (event) => {
    event.preventDefault();
    lightboxImg.src = img.currentSrc || img.src;
    lightboxImg.alt = img.alt || "";
    openOverlay(lightbox);
  });
});

document.querySelector("[data-close-lightbox]").addEventListener("click", () => closeOverlay(lightbox));
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) closeOverlay(lightbox);
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (lightbox.classList.contains("is-open")) closeOverlay(lightbox);
  if (callModal.classList.contains("is-open")) closeOverlay(callModal);
});

render();
