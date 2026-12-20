(function () {
  "use strict";

  // 資料來源尚未接上資料庫，沒有資料時各清單為空，頁面仍可開啟
  const COLORS = window.TINT_COLORS || [];
  const MATERIALS = window.TINT_MATERIALS || [];
  const BRANDS = window.CAR_CATALOG || [];
  const CUSTOM = "__custom__";

  const state = {
    brand: 0,
    model: 0,
    family: "全部",
    color: COLORS[0] ? COLORS[0].id : null,
    material: MATERIALS[0] ? MATERIALS[0].id : null
  };

  const $ = (id) => document.getElementById(id);

  // ---------- 色彩工具 ----------
  function hexToRgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function rgbToHex(rgb) {
    return "#" + rgb.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
  }
  function mix(hex, target, t) {
    const a = hexToRgb(hex), b = hexToRgb(target);
    return rgbToHex(a.map((v, i) => v + (b[i] - v) * t));
  }
  function rgbToHsl([r, g, b]) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
    }
    return [h, s, l];
  }
  function hslToRgb([h, s, l]) {
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = l - c / 2;
    let rgb;
    if (h < 60) rgb = [c, x, 0];
    else if (h < 120) rgb = [x, c, 0];
    else if (h < 180) rgb = [0, c, x];
    else if (h < 240) rgb = [0, x, c];
    else if (h < 300) rgb = [x, 0, c];
    else rgb = [c, 0, x];
    return rgb.map((v) => (v + m) * 255);
  }
  function hueShift(hex, deg) {
    const [h, s, l] = rgbToHsl(hexToRgb(hex));
    return rgbToHex(hslToRgb([(h + deg + 360) % 360, s, l]));
  }

  // 依材質產生車身漸層色階
  function finishStops(finish, base) {
    switch (finish) {
      case "gloss":
        return [[0, mix(base, "#ffffff", 0.7)], [0.28, mix(base, "#ffffff", 0.35)], [0.5, base], [1, mix(base, "#000000", 0.45)]];
      case "matte":
        return [[0, mix(base, "#ffffff", 0.06)], [1, mix(base, "#000000", 0.14)]];
      case "satin":
        return [[0, mix(base, "#ffffff", 0.3)], [0.4, base], [1, mix(base, "#000000", 0.3)]];
      case "metallic":
        return [[0, mix(base, "#ffffff", 0.55)], [0.2, base], [0.5, mix(base, "#ffffff", 0.25)], [0.8, base], [1, mix(base, "#000000", 0.35)]];
      case "chrome":
        return [[0, "#f5f7fa"], [0.3, "#8e949c"], [0.5, "#e9edf2"], [0.75, "#6b717a"], [1, "#d7dbe1"]];
      case "brushed":
        return [[0, mix(base, "#ffffff", 0.3)], [0.5, base], [1, mix(base, "#000000", 0.25)]];
      case "carbon":
        return [[0, "#2a2a2a"], [1, "#0d0d0d"]];
      case "color-shift":
        return [[0, base], [0.5, hueShift(base, 140)], [1, hueShift(base, -140)]];
      default:
        return [[0, base], [1, base]];
    }
  }

  // ---------- 車型 ----------
  function currentCar() {
    const brand = BRANDS[state.brand];
    if (state.model === CUSTOM || !brand) return null;
    return brand.models[state.model] || null;
  }

  function carLabel() {
    const brand = BRANDS[state.brand];
    if (state.model === CUSTOM) {
      const custom = $("customModel").value.trim();
      return custom || "（未填寫自訂車型）";
    }
    const car = currentCar();
    if (!brand || !car) return "—";
    return `${brand.brandZh} ${brand.brand} ${car.name}`;
  }

  function initCarSelects() {
    const brandSel = $("brand");
    BRANDS.forEach((b, i) => {
      const o = document.createElement("option");
      o.value = i;
      o.textContent = `${b.brandZh} ${b.brand}`;
      brandSel.appendChild(o);
    });
    brandSel.addEventListener("change", () => {
      state.brand = Number(brandSel.value);
      state.model = 0;
      fillModels();
      update();
    });
    $("model").addEventListener("change", () => {
      const v = $("model").value;
      state.model = v === CUSTOM ? CUSTOM : Number(v);
      $("customWrap").classList.toggle("hidden", state.model !== CUSTOM);
      update();
    });
    $("customModel").addEventListener("input", update);
    fillModels();
  }

  function fillModels() {
    const sel = $("model");
    sel.innerHTML = "";
    const brandItem = BRANDS[state.brand];
    (brandItem ? brandItem.models : []).forEach((m, i) => {
      const o = document.createElement("option");
      o.value = i;
      o.textContent = `${m.name}（${m.body}）`;
      sel.appendChild(o);
    });
    const c = document.createElement("option");
    c.value = CUSTOM;
    c.textContent = "＋ 自訂車型";
    sel.appendChild(c);
    sel.value = String(state.model === CUSTOM ? CUSTOM : state.model);
    $("customWrap").classList.toggle("hidden", state.model !== CUSTOM);
  }

  // ---------- 顏色 ----------
  function initColors() {
    const families = ["全部"].concat([...new Set(COLORS.map((c) => c.family))]);
    const tabs = $("familyTabs");
    families.forEach((f) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = f;
      b.dataset.family = f;
      b.addEventListener("click", () => {
        state.family = f;
        renderFamilyTabs();
        renderSwatches();
      });
      tabs.appendChild(b);
    });
    renderFamilyTabs();
    renderSwatches();
  }

  function renderFamilyTabs() {
    document.querySelectorAll("#familyTabs button").forEach((b) => {
      b.classList.toggle("on", b.dataset.family === state.family);
    });
  }

  function renderSwatches() {
    const grid = $("colorGrid");
    grid.innerHTML = "";
    COLORS.filter((c) => state.family === "全部" || c.family === state.family).forEach((c) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "swatch" + (c.id === state.color ? " on" : "");
      b.title = c.name;
      const dot = document.createElement("span");
      dot.className = "dot";
      dot.style.background = c.hex;
      const nm = document.createElement("span");
      nm.className = "nm";
      nm.textContent = c.name;
      b.append(dot, nm);
      b.addEventListener("click", () => {
        state.color = c.id;
        renderSwatches();
        update();
      });
      grid.appendChild(b);
    });
  }

  // ---------- 材質 ----------
  function initMaterials() {
    const list = $("materialList");
    MATERIALS.forEach((m) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "mat";
      b.dataset.id = m.id;
      const head = document.createElement("div");
      head.className = "head";
      const title = document.createElement("span");
      const t = document.createElement("span");
      t.className = "title";
      t.textContent = m.name;
      const en = document.createElement("span");
      en.className = "en";
      en.textContent = m.en;
      title.append(t, en);
      const diff = document.createElement("span");
      diff.className = "diff";
      diff.textContent = "施工難度 " + "★".repeat(m.difficulty) + "☆".repeat(5 - m.difficulty);
      head.append(title, diff);
      const desc = document.createElement("div");
      desc.className = "desc";
      desc.textContent = m.desc;
      b.append(head, desc);
      b.addEventListener("click", () => {
        state.material = m.id;
        renderMaterials();
        update();
      });
      list.appendChild(b);
    });
    renderMaterials();
  }

  function renderMaterials() {
    document.querySelectorAll(".mat").forEach((el) => {
      el.classList.toggle("on", el.dataset.id === state.material);
    });
  }

  // ---------- 車身預覽 ----------
  const BODY_PATH =
    "M 22 128 L 22 104 Q 24 90 58 84 L 108 64 Q 128 48 168 45 L 252 45 " +
    "Q 286 48 306 70 L 352 82 Q 382 90 382 112 L 382 128 Z";
  const WINDOW_PATH = "M 122 74 L 168 55 L 250 55 L 288 74 Z";

  function renderCar() {
    const svg = $("carSvg");
    const col = COLORS.find((c) => c.id === state.color) || COLORS[0];
    const mat = MATERIALS.find((m) => m.id === state.material) || MATERIALS[0];
    if (!col || !mat) {
      svg.innerHTML = "";
      return;
    }
    const stops = finishStops(mat.id, col.hex)
      .map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`)
      .join("");

    const overlay =
      mat.id === "carbon"
        ? `<path d="${BODY_PATH}" fill="url(#carbonPat)"/>`
        : mat.id === "brushed"
        ? `<path d="${BODY_PATH}" fill="url(#brushPat)"/>`
        : "";

    const gloss = mat.id === "gloss" || mat.id === "metallic"
      ? `<path d="M 60 88 Q 130 70 240 62" stroke="#fff" stroke-opacity=".45" stroke-width="5" fill="none" stroke-linecap="round"/>`
      : "";

    svg.innerHTML = `
      <defs>
        <linearGradient id="bodyGrad" x1="0" y1="0" x2="0" y2="1">${stops}</linearGradient>
        <pattern id="carbonPat" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="4" height="8" fill="#ffffff" fill-opacity=".10"/>
        </pattern>
        <pattern id="brushPat" width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="4" height="1" fill="#ffffff" fill-opacity=".14"/>
        </pattern>
      </defs>
      <ellipse cx="200" cy="168" rx="170" ry="10" fill="#000" fill-opacity=".12"/>
      <path d="${BODY_PATH}" fill="url(#bodyGrad)" stroke="#2b2f38" stroke-opacity=".35" stroke-width="1.5"/>
      ${overlay}
      ${gloss}
      <path d="${WINDOW_PATH}" fill="#2f3b4c" fill-opacity=".85" stroke="#1b2330" stroke-width="1"/>
      <path d="M 150 60 L 166 58 L 166 74 L 136 74 Z" fill="#fff" fill-opacity=".12"/>
      <circle cx="98" cy="130" r="22" fill="#15171c"/>
      <circle cx="98" cy="130" r="10" fill="#8b9099"/>
      <circle cx="306" cy="130" r="22" fill="#15171c"/>
      <circle cx="306" cy="130" r="10" fill="#8b9099"/>
      <rect x="370" y="98" width="10" height="8" rx="2" fill="#ffd66b"/>
    `;
  }

  // ---------- 摘要 ----------
  function summaryData() {
    const col = COLORS.find((c) => c.id === state.color) || COLORS[0];
    const mat = MATERIALS.find((m) => m.id === state.material) || MATERIALS[0];
    return { car: carLabel(), color: col, material: mat };
  }

  function renderSummary() {
    const { car, color, material } = summaryData();
    const box = $("summary");
    box.innerHTML = "";
    if (!color || !material) {
      const p = document.createElement("p");
      p.className = "hint";
      p.textContent = "尚未載入顏色或材質資料。";
      box.appendChild(p);
      return;
    }
    const rows = [
      ["車型", car],
      ["顏色", `${color.name}（${color.family}）`],
      ["材質", `${material.name} / ${material.en}`]
    ];
    rows.forEach(([k, v]) => {
      const dt = document.createElement("dt");
      dt.textContent = k;
      const dd = document.createElement("dd");
      dd.textContent = v;
      box.append(dt, dd);
    });
    const note = document.createElement("div");
    note.className = "note";
    note.textContent = "注意：" + material.note;
    box.appendChild(note);
  }

  function summaryText() {
    const { car, color, material } = summaryData();
    return [
      "【汽車挑膜規格】",
      `車型：${car}`,
      `顏色：${color.name}（${color.family}）`,
      `材質：${material.name} / ${material.en}`,
      `施工難度：${material.difficulty}/5`,
      `注意事項：${material.note}`
    ].join("\n");
  }

  function update() {
    renderCar();
    renderSummary();
    $("copyMsg").textContent = "";
  }

  function initCopy() {
    $("copyBtn").addEventListener("click", async () => {
      const msg = $("copyMsg");
      try {
        await navigator.clipboard.writeText(summaryText());
        msg.textContent = "已複製到剪貼簿。";
      } catch (e) {
        msg.textContent = "無法自動複製，請手動選取摘要文字。";
      }
    });
  }

  // ---------- 啟動 ----------
  initCarSelects();
  initColors();
  initMaterials();
  initCopy();
  update();
})();
