"use strict";

/* My 2027 — static Vision Board planner.
   All personal data stays in this browser via localStorage. */

const STORAGE_KEY = "vision-board-2027:v1";
const THEMES = [
  { id: "blue", label: "Blue" },
  { id: "green", label: "Green" },
  { id: "pink", label: "Pink" },
  { id: "yellow", label: "Yellow" }
];
const NAV = [
  { id: "home", label: "Home", icon: "i-home" },
  { id: "vision", label: "Vision", icon: "i-eye" },
  { id: "goals", label: "Goals", icon: "i-target" },
  { id: "action", label: "Action", icon: "i-check" },
  { id: "habits", label: "Habits", icon: "i-repeat" },
  { id: "dashboard", label: "Dashboard", icon: "i-chart" },
  { id: "settings", label: "Cài đặt", icon: "i-settings" }
];
const AREA_DEFS = [
  ["career", "Sự nghiệp", 6], ["finance", "Tài chính", 5],
  ["physical", "Sức khỏe thể chất", 6], ["mental", "Sức khỏe tinh thần", 7],
  ["relationships", "Mối quan hệ", 7], ["growth", "Phát triển bản thân", 6],
  ["learning", "Học tập", 5], ["lifestyle", "Môi trường & lối sống", 6],
  ["community", "Cộng đồng", 4], ["joy", "Niềm vui", 7]
];
const MOODS = [
  { id: "calm", label: "Bình yên", color: "#7db6dc" },
  { id: "bright", label: "Rạng rỡ", color: "#f2c94c" },
  { id: "grateful", label: "Biết ơn", color: "#8fc7a5" },
  { id: "tired", label: "Mệt một chút", color: "#b7a6d9" },
  { id: "focused", label: "Tập trung", color: "#5b8cc0" },
  { id: "tender", label: "Dịu dàng", color: "#efabc2" }
];
const PRIORITIES = ["Cao", "Trung bình", "Thấp"];
const STATUSES = ["Chưa bắt đầu", "Đang làm", "Hoàn thành"];
const MONTHS = ["Tháng 1","Tháng 2","Tháng 3","Tháng 4","Tháng 5","Tháng 6","Tháng 7","Tháng 8","Tháng 9","Tháng 10","Tháng 11","Tháng 12"];
const WEEKDAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : `id-${Date.now()}-${Math.random().toString(16).slice(2)}`);
const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (ch) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[ch]));
const clamp = (n, min, max) => Math.min(max, Math.max(min, Number(n) || 0));
const pct = (done, total) => total ? Math.round((done / total) * 100) : 0;

function dateKey(date = new Date()) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function parseKey(key) {
  if (!key) return null;
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}
function addDays(date, days) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  d.setDate(d.getDate() + days);
  return d;
}
function startOfWeek(date = new Date()) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const offset = (d.getDay() + 6) % 7; // Monday first
  d.setDate(d.getDate() - offset);
  return d;
}
function fmtDate(key) {
  const d = parseKey(key);
  if (!d) return "Chưa đặt ngày";
  return d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
}
function fmtLongDate(date = new Date()) {
  const text = date.toLocaleDateString("vi-VN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function seedState() {
  const today = new Date();
  const monday = startOfWeek(today);
  const habitChecks = (pattern) => {
    const checks = {};
    const todayIndex = (today.getDay() + 6) % 7; // Monday first; never seed future days
    pattern.forEach((on, i) => { if (on && i <= todayIndex) checks[dateKey(addDays(monday, i))] = true; });
    return checks;
  };
  const areas = AREA_DEFS.map(([id, name, rating], index) => ({
    id, name, rating,
    monthly: Array.from({ length: 12 }, (_, m) => clamp(rating + ((m + index) % 3) - 1, 1, 10))
  }));
  return {
    version: 1,
    theme: "blue",
    profile: {
      themeWord: "Breathe",
      slogan: "Chậm một chút, gần ước mơ hơn.",
      dailyReminder: "Make room for joy — dành một khoảng nhỏ cho niềm vui mỗi ngày.",
      letter: "Gửi mình của cuối năm 2027,\n\nMong là mình đã sống chậm hơn một chút, can đảm hơn một chút, và tự hào về những bước nhỏ mình đã kiên trì đi qua.",
      quarterly: {
        q1: "Đặt nền: thói quen, sức khỏe và kế hoạch tài chính.",
        q2: "Bứt phá: hoàn thành dự án quan trọng nhất.",
        q3: "Mở rộng: học điều mới, đi một chuyến thật đáng nhớ.",
        q4: "Thu hoạch: nhìn lại, biết ơn và chuẩn bị cho năm sau."
      }
    },
    areas,
    visionCards: defaultVisionCards(),
    goals: [
      { id: uid(), title: "Hoàn thiện portfolio cá nhân", areaId: "career", date: "2027-06-30", priority: "Cao", progress: 35, note: "Cột mốc: chọn 6 dự án tốt nhất và viết lại phần giới thiệu." },
      { id: uid(), title: "Chạy 5 km đầu tiên", areaId: "physical", date: "2027-05-16", priority: "Cao", progress: 45, note: "Tập 3 buổi/tuần, tăng quãng đường từ từ." },
      { id: uid(), title: "Để dành quỹ dự phòng 3 tháng", areaId: "finance", date: "2027-12-31", priority: "Cao", progress: 28, note: "Tự động chuyển một khoản nhỏ ngay khi có thu nhập." },
      { id: uid(), title: "Đọc 12 cuốn sách", areaId: "learning", date: "2027-12-20", priority: "Trung bình", progress: 17, note: "Mỗi tháng một cuốn, ghi lại 3 ý hay nhất." },
      { id: uid(), title: "Một chuyến đi biển cùng người thương", areaId: "joy", date: "2027-08-15", priority: "Trung bình", progress: 10, note: "Chọn địa điểm, để dành ngân sách và đặt lịch nghỉ." },
      { id: uid(), title: "Thiết lập góc làm việc mơ ước", areaId: "lifestyle", date: "2027-03-31", priority: "Thấp", progress: 100, note: "Đã có bàn gọn, ánh sáng đẹp và một chậu cây nhỏ." },
      { id: uid(), title: "Viết nhật ký biết ơn 100 ngày", areaId: "mental", date: "2027-10-31", priority: "Trung bình", progress: 100, note: "Ba dòng mỗi tối trước khi ngủ." }
    ],
    tasks: [
      { id: uid(), title: "Chọn 3 mục tiêu quan trọng nhất của quý này", areaId: "growth", goalId: "", deadline: dateKey(today), priority: "Cao", status: "Đang làm", completedAt: "" },
      { id: uid(), title: "Đi bộ 30 phút buổi sáng", areaId: "physical", goalId: "", deadline: dateKey(today), priority: "Trung bình", status: "Chưa bắt đầu", completedAt: "" },
      { id: uid(), title: "Ghi lại chi tiêu tuần này", areaId: "finance", goalId: "", deadline: dateKey(today), priority: "Trung bình", status: "Hoàn thành", completedAt: dateKey(today) },
      { id: uid(), title: "Cập nhật trang giới thiệu portfolio", areaId: "career", goalId: "", deadline: dateKey(addDays(today, 2)), priority: "Cao", status: "Đang làm", completedAt: "" },
      { id: uid(), title: "Đặt lịch khám sức khỏe định kỳ", areaId: "physical", goalId: "", deadline: dateKey(addDays(today, -2)), priority: "Cao", status: "Chưa bắt đầu", completedAt: "" },
      { id: uid(), title: "Học 20 phút tiếng Anh", areaId: "learning", goalId: "", deadline: dateKey(addDays(today, 1)), priority: "Thấp", status: "Chưa bắt đầu", completedAt: "" },
      { id: uid(), title: "Lên danh sách sách muốn đọc năm 2027", areaId: "learning", goalId: "", deadline: dateKey(addDays(today, 12)), priority: "Thấp", status: "Chưa bắt đầu", completedAt: "" },
      { id: uid(), title: "Dọn lại góc làm việc", areaId: "lifestyle", goalId: "", deadline: dateKey(addDays(today, -5)), priority: "Thấp", status: "Hoàn thành", completedAt: dateKey(addDays(today, -5)) }
    ],
    habits: [
      { id: uid(), name: "Uống đủ nước", areaId: "physical", checks: habitChecks([1, 1, 1, 0, 0, 0, 0]) },
      { id: uid(), name: "Đọc sách 15 phút", areaId: "learning", checks: habitChecks([1, 0, 1, 1, 0, 0, 0]) },
      { id: uid(), name: "Vận động / đi bộ", areaId: "physical", checks: habitChecks([0, 1, 1, 0, 0, 0, 0]) },
      { id: uid(), name: "Viết 3 dòng biết ơn", areaId: "mental", checks: habitChecks([1, 1, 0, 1, 0, 0, 0]) },
      { id: uid(), name: "Không điện thoại 30 phút trước ngủ", areaId: "mental", checks: habitChecks([0, 1, 0, 0, 0, 0, 0]) }
    ],
    moodByDate: {},
    focusByDate: {}
  };
}

const CHILL_PHOTOS = {
  sea: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1000&q=80&auto=format&fit=crop",
  music: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=1000&q=80&auto=format&fit=crop",
  sunrise: "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=1000&q=80&auto=format&fit=crop",
  garden: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=1000&q=80&auto=format&fit=crop",
  journey: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1000&q=80&auto=format&fit=crop",
  desk: "https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=1000&q=80&auto=format&fit=crop"
};
function defaultVisionCards() {
  return [
    { id: uid(), title: "Biển xanh, lòng nhẹ", caption: "Một năm nhiều khoảng thở", type: "image", art: "sea", src: CHILL_PHOTOS.sea },
    { id: uid(), title: "Giai điệu của riêng mình", caption: "Nghe nhạc, làm điều mình yêu", type: "image", art: "music", src: CHILL_PHOTOS.music },
    { id: uid(), title: "Ánh sáng buổi sớm", caption: "Bắt đầu ngày mới thật dịu dàng", type: "image", art: "sunrise", src: CHILL_PHOTOS.sunrise },
    { id: uid(), title: "Khu vườn nhỏ", caption: "Nuôi dưỡng những điều đang lớn lên", type: "image", art: "garden", src: CHILL_PHOTOS.garden },
    { id: uid(), title: "Chuyến đi đáng nhớ", caption: "Đi để trở về đầy cảm hứng", type: "image", art: "journey", src: CHILL_PHOTOS.journey },
    { id: uid(), title: "Góc nhỏ bình yên", caption: "Một nơi để đọc, viết và mơ", type: "image", art: "desk", src: CHILL_PHOTOS.desk }
  ];
}

function normalizeState(raw) {
  const base = seedState();
  if (!raw || typeof raw !== "object") return base;
  const state = { ...base, ...raw };
  state.version = 1;
  if (!THEMES.some((t) => t.id === state.theme)) state.theme = "blue";
  state.profile = { ...base.profile, ...(raw.profile || {}) };
  state.profile.quarterly = { ...base.profile.quarterly, ...((raw.profile || {}).quarterly || {}) };
  if (!Array.isArray(state.areas) || !state.areas.length) state.areas = base.areas;
  state.areas = state.areas.map((area, i) => ({
    id: String(area.id || `area-${i}`),
    name: String(area.name || `Mảng ${i + 1}`),
    rating: clamp(area.rating ?? 5, 0, 10),
    monthly: Array.from({ length: 12 }, (_, m) => clamp((area.monthly || [])[m] ?? area.rating ?? 5, 0, 10))
  }));
  for (const key of ["visionCards", "goals", "tasks", "habits"]) {
    if (!Array.isArray(state[key])) state[key] = base[key];
  }
  state.goals = state.goals.map((g) => ({ id: String(g.id || uid()), title: String(g.title || "Mục tiêu"), areaId: g.areaId || "growth", date: g.date || "", priority: PRIORITIES.includes(g.priority) ? g.priority : "Trung bình", progress: clamp(g.progress, 0, 100), note: String(g.note || "") }));
  state.tasks = state.tasks.map((t) => ({ id: String(t.id || uid()), title: String(t.title || "Công việc"), areaId: t.areaId || "growth", goalId: t.goalId || "", deadline: t.deadline || "", priority: PRIORITIES.includes(t.priority) ? t.priority : "Trung bình", status: STATUSES.includes(t.status) ? t.status : "Chưa bắt đầu", completedAt: t.completedAt || "" }));
  state.habits = state.habits.map((h) => ({ id: String(h.id || uid()), name: String(h.name || "Thói quen"), areaId: h.areaId || "growth", checks: h.checks && typeof h.checks === "object" ? Object.fromEntries(Object.entries(h.checks).filter(([key, on]) => on && key <= dateKey())) : {} }));
  state.visionCards = state.visionCards.map((c) => {
    const art = c.art || "sea";
    const src = c.src || CHILL_PHOTOS[art] || "";
    return { id: String(c.id || uid()), title: String(c.title || "Vision"), caption: String(c.caption || ""), type: src ? "image" : "art", art, src };
  });
  if (!state.moodByDate || typeof state.moodByDate !== "object") state.moodByDate = {};
  if (!state.focusByDate || typeof state.focusByDate !== "object") state.focusByDate = {};
  // Logic link: an unlinked task joins the first goal in its life area.
  for (const task of state.tasks) {
    if (!task.goalId) task.goalId = state.goals.find((g) => g.areaId === task.areaId)?.id || "";
  }
  return state;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? normalizeState(JSON.parse(raw)) : seedState();
  } catch {
    return seedState();
  }
}

let state = loadState();
let currentPage = "home";
const filters = { goalArea: "all", taskSearch: "", taskStatus: "all", taskArea: "all", taskRange: "all" };
const dashboard = { radarMonth: "current", monthlyArea: state.areas[0]?.id || "career" };
let modalState = null;
let pendingVisionFile = null;

function saveState(showToast = false) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    if (showToast) toast("Đã lưu vào trình duyệt này.");
    return true;
  } catch {
    toast("Không lưu được: bộ nhớ trình duyệt đã đầy. Hãy xuất dữ liệu sao lưu rồi xoá bớt ảnh lớn.");
    return false;
  }
}
function toast(message) {
  const el = $("#toast");
  el.textContent = message;
  el.hidden = false;
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => { el.hidden = true; }, 3200);
}
const areaName = (id) => state.areas.find((a) => a.id === id)?.name || "Khác";
const goalTitle = (id) => state.goals.find((g) => g.id === id)?.title || "";
const icon = (name) => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;

let artCounter = 0;
function artSVG(kind) {
  const uidSuffix = `-${++artCounter}`;
  const scenes = {
    sea: `<defs><linearGradient id="g-sea${uidSuffix}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe8f7"/><stop offset=".55" stop-color="#7fb8dd"/><stop offset="1" stop-color="#2f7fc4"/></linearGradient></defs>
      <rect width="400" height="300" fill="url(#g-sea${uidSuffix})"/><circle cx="318" cy="62" r="30" fill="#fff3cf"/>
      <path d="M0 190 Q60 165 120 190 T240 190 T400 185 V300 H0Z" fill="#ffffff" opacity=".28"/>
      <path d="M0 225 Q70 200 140 225 T280 225 T400 220 V300 H0Z" fill="#ffffff" opacity=".35"/>
      <path d="M52 150 q28-22 58 0 M96 128 q22-17 46 0" stroke="#ffffff" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M150 205 l34-58 8 58z" fill="#ffffff"/><path d="M138 212h78l-14 20h-48z" fill="#17324d"/>`,
    music: `<defs><linearGradient id="g-music${uidSuffix}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6e7d8"/><stop offset="1" stop-color="#bcdcf2"/></linearGradient></defs>
      <rect width="400" height="300" fill="url(#g-music${uidSuffix})"/>
      <rect x="62" y="78" width="276" height="150" rx="24" fill="#ffffff" opacity=".92"/>
      <circle cx="128" cy="153" r="42" fill="none" stroke="#2f7fc4" stroke-width="10"/><circle cx="272" cy="153" r="42" fill="none" stroke="#2f7fc4" stroke-width="10"/>
      <rect x="158" y="104" width="84" height="34" rx="10" fill="#dcecf8"/>
      <path d="M92 262h216" stroke="#ffffff" stroke-width="8" stroke-linecap="round" opacity=".7"/>`,
    sunrise: `<defs><linearGradient id="g-sun${uidSuffix}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdeeda"/><stop offset=".6" stop-color="#f7cfa5"/><stop offset="1" stop-color="#8fc3e8"/></linearGradient></defs>
      <rect width="400" height="300" fill="url(#g-sun${uidSuffix})"/><circle cx="200" cy="178" r="58" fill="#fff0c9"/>
      <path d="M0 218 Q100 178 200 214 T400 206 V300 H0Z" fill="#5d97bd"/>
      <path d="M0 252 Q110 224 220 250 T400 246 V300 H0Z" fill="#2f6f9f"/>
      <path d="M70 92 q24-18 48 0 M262 76 q20-15 42 0" stroke="#ffffff" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    garden: `<defs><linearGradient id="g-garden${uidSuffix}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6f4e8"/><stop offset="1" stop-color="#a9d3ae"/></linearGradient></defs>
      <rect width="400" height="300" fill="url(#g-garden${uidSuffix})"/><circle cx="330" cy="58" r="28" fill="#fff0c9"/>
      <path d="M0 248 Q120 214 240 244 T400 238 V300 H0Z" fill="#5f9d6d"/>
      <g stroke="#2e7d55" stroke-width="7" stroke-linecap="round"><path d="M110 248V150M200 254V128M292 248V162"/></g>
      <g fill="#ffffff"><circle cx="110" cy="132" r="24"/><circle cx="200" cy="108" r="30"/><circle cx="292" cy="144" r="22"/></g>
      <g fill="#f2c94c"><circle cx="110" cy="132" r="9"/><circle cx="200" cy="108" r="11"/><circle cx="292" cy="144" r="8"/></g>`,
    journey: `<defs><linearGradient id="g-journey${uidSuffix}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9edf9"/><stop offset="1" stop-color="#f6e7d8"/></linearGradient></defs>
      <rect width="400" height="300" fill="url(#g-journey${uidSuffix})"/>
      <path d="M0 230 L110 96 L190 190 L262 82 L400 230 V300 H0Z" fill="#7aa8c7"/>
      <path d="M110 96l24 30-22 8-18-14zM262 82l22 28-20 8-17-13z" fill="#ffffff"/>
      <path d="M168 300 Q196 244 228 300Z" fill="#ffffff" opacity=".85"/>
      <circle cx="68" cy="58" r="24" fill="#fff0c9"/>`,
    desk: `<defs><linearGradient id="g-desk${uidSuffix}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbf1e2"/><stop offset="1" stop-color="#dcecf8"/></linearGradient></defs>
      <rect width="400" height="300" fill="url(#g-desk${uidSuffix})"/>
      <rect x="58" y="54" width="150" height="150" rx="14" fill="#ffffff"/><rect x="74" y="70" width="118" height="92" rx="8" fill="#bcdcf2"/>
      <circle cx="160" cy="96" r="17" fill="#fff0c9"/><path d="M74 162 Q118 128 150 150 T192 146 V162Z" fill="#5d97bd"/>
      <rect x="42" y="218" width="316" height="16" rx="8" fill="#9a6b4f"/>
      <rect x="238" y="176" width="74" height="42" rx="6" fill="#ffffff"/><path d="M250 190h50M250 202h38" stroke="#bcdcf2" stroke-width="6" stroke-linecap="round"/>
      <path d="M322 218v-34M322 184q-24-4-28-28 26 2 28 28zm0 0q24-4 28-28-26 2-28 28z" fill="#67ad83"/>`
  };
  return `<svg viewBox="0 0 400 300" role="img" aria-label="Ảnh minh hoạ Vision Board" preserveAspectRatio="xMidYMid slice">${scenes[kind] || scenes.sea}</svg>`;
}

function visionCardHTML(card, withActions = false) {
  const media = card.type === "image" && card.src
    ? `<img src="${esc(card.src)}" alt="${esc(card.title)}" loading="lazy">`
    : artSVG(card.art);
  return `<article class="vision-card">
    ${withActions ? `<div class="card-actions">
      <button class="icon-btn" type="button" data-action="edit-vision" data-id="${esc(card.id)}" aria-label="Sửa thẻ ${esc(card.title)}">${icon("i-edit")}</button>
      <button class="icon-btn" type="button" data-action="delete-vision" data-id="${esc(card.id)}" aria-label="Xoá thẻ ${esc(card.title)}">${icon("i-trash")}</button>
    </div>` : ""}
    <div class="vision-art">${media}</div>
    <div class="vision-caption"><strong>${esc(card.title)}</strong><span>${esc(card.caption)}</span></div>
  </article>`;
}

function renderShell() {
  document.documentElement.dataset.theme = state.theme;
  $("#sidebarThemeWord").textContent = state.profile.themeWord || "Breathe";
  $("#sidebarSlogan").textContent = state.profile.slogan || "";
  $("#todayLine").textContent = fmtLongDate();
  $("#mainNav").innerHTML = NAV.map((item) => `
    <button type="button" class="nav-btn ${currentPage === item.id ? "is-active" : ""}" data-nav="${item.id}" aria-current="${currentPage === item.id ? "page" : "false"}">
      ${icon(item.icon)}<span>${esc(item.label)}</span>
    </button>`).join("");
  $("#themeDots").innerHTML = THEMES.map((theme) => `
    <button type="button" class="theme-dot" data-action="set-theme" data-theme-value="${theme.id}"
      aria-label="Theme ${theme.label}" aria-pressed="${state.theme === theme.id}" title="${theme.label}"></button>`).join("");
  const active = NAV.find((n) => n.id === currentPage);
  $("#pageTitle").textContent = active ? active.label : "Home";
  $$(".page").forEach((page) => page.classList.toggle("is-active", page.dataset.page === currentPage));
}

function weekStats() {
  const monday = startOfWeek();
  const sunday = addDays(monday, 6);
  const inWeek = (key) => { const d = parseKey(key); return d && d >= monday && d <= sunday; };
  const weekTasks = state.tasks.filter((t) => inWeek(t.deadline));
  const doneTasks = weekTasks.filter((t) => t.status === "Hoàn thành").length;
  const elapsedDays = clamp(Math.floor((parseKey(dateKey()) - monday) / 86400000) + 1, 1, 7);
  const habitPossible = state.habits.length * elapsedDays;
  let habitDone = 0;
  const perDay = Array.from({ length: 7 }, (_, i) => {
    const key = dateKey(addDays(monday, i));
    const tasks = state.tasks.filter((t) => t.deadline === key);
    const done = tasks.filter((t) => t.status === "Hoàn thành").length;
    const habits = state.habits.filter((h) => h.checks[key]).length;
    habitDone += i < elapsedDays ? habits : 0;
    return { key, label: WEEKDAYS[i], total: tasks.length + state.habits.length, done: done + habits, isToday: key === dateKey() };
  });
  const total = weekTasks.length + habitPossible;
  const done = doneTasks + habitDone;
  return { monday, sunday, weekTasks, doneTasks, habitDone, habitPossible, total, done, percent: pct(done, total), perDay };
}

/* ===== Connected logic: tasks -> goals -> areas -> insights ===== */
const goalTasks = (goal) => state.tasks.filter((t) => t.goalId === goal.id);
const goalAutoProgress = (goal) => { const list = goalTasks(goal); return list.length ? pct(list.filter((t) => t.status === "Hoàn thành").length, list.length) : null; };
const goalProgress = (goal) => Math.max(goal.progress, goalAutoProgress(goal) ?? 0);
function habitStreak(habit) {
  let streak = 0; const cursor = new Date();
  if (!habit.checks[dateKey(cursor)]) cursor.setDate(cursor.getDate() - 1);
  while (habit.checks[dateKey(cursor)]) { streak += 1; cursor.setDate(cursor.getDate() - 1); }
  return streak;
}
function areaActivity(area) {
  const goals = state.goals.filter((g) => g.areaId === area.id);
  const tasks = state.tasks.filter((t) => t.areaId === area.id);
  const habits = state.habits.filter((h) => h.areaId === area.id);
  const monday = startOfWeek();
  const elapsed = clamp(Math.floor((parseKey(dateKey()) - monday) / 86400000) + 1, 1, 7);
  const parts = [];
  if (goals.length) parts.push(goals.reduce((sum, g) => sum + goalProgress(g), 0) / goals.length);
  if (tasks.length) parts.push(pct(tasks.filter((t) => t.status === "Hoàn thành").length, tasks.length));
  if (habits.length) {
    let done = 0;
    for (let i = 0; i < elapsed; i += 1) done += habits.filter((h) => h.checks[dateKey(addDays(monday, i))]).length;
    parts.push(pct(done, habits.length * elapsed));
  }
  return parts.length ? Math.round(parts.reduce((a, b) => a + b, 0) / parts.length / 10 * 10) / 10 : null;
}
function insights() {
  const today = dateKey();
  const overdue = state.tasks.filter((t) => t.status !== "Hoàn thành" && t.deadline && t.deadline < today);
  const nextTask = state.tasks.filter((t) => t.status !== "Hoàn thành" && t.deadline >= today)
    .sort((a, b) => (a.priority === "Cao" ? 0 : 1) - (b.priority === "Cao" ? 0 : 1) || (a.deadline < b.deadline ? -1 : 1))[0];
  const scored = state.areas.map((area) => ({ area, score: areaActivity(area) })).filter((x) => x.score !== null);
  const weakest = scored.sort((a, b) => a.score - b.score)[0];
  const bestHabit = state.habits.map((h) => ({ habit: h, streak: habitStreak(h) })).sort((a, b) => b.streak - a.streak)[0];
  const focusToday = state.focusByDate[today] || 0;
  return { overdue, nextTask, weakest, bestHabit, focusToday };
}

function taskRowHTML(task, compact = false) {
  const done = task.status === "Hoàn thành";
  const overdue = !done && task.deadline && task.deadline < dateKey();
  return `<div class="task-row ${done ? "is-done" : ""}">
    <button type="button" class="check" role="checkbox" aria-checked="${done}" data-action="toggle-task" data-id="${esc(task.id)}"
      aria-label="${done ? "Bỏ đánh dấu hoàn thành" : "Đánh dấu hoàn thành"}: ${esc(task.title)}">${icon("i-check")}</button>
    <div class="task-main">
      <div class="task-title">${esc(task.title)}</div>
      <div class="task-meta">${esc(areaName(task.areaId))}${task.goalId ? ` · ${esc(goalTitle(task.goalId))}` : ""} · ${fmtDate(task.deadline)} ·
        <span class="priority-${task.priority === "Cao" ? "high" : task.priority === "Thấp" ? "low" : "medium"}">Ưu tiên ${esc(task.priority.toLowerCase())}</span>
        ${overdue ? ` · <strong class="priority-high">Quá hạn</strong>` : ""}</div>
    </div>
    ${compact ? "" : `<span class="pill ${done ? "ok" : ""}">${esc(task.status)}</span>`}
    <button class="icon-btn" type="button" data-action="edit-task" data-id="${esc(task.id)}" aria-label="Sửa việc ${esc(task.title)}">${icon("i-edit")}</button>
    <button class="icon-btn" type="button" data-action="delete-task" data-id="${esc(task.id)}" aria-label="Xoá việc ${esc(task.title)}">${icon("i-trash")}</button>
  </div>`;
}

const pomodoro = { mode: "focus", total: 25 * 60, remaining: 25 * 60, timer: null, running: false };
function pomoText() {
  const m = String(Math.floor(pomodoro.remaining / 60)).padStart(2, "0");
  const s = String(pomodoro.remaining % 60).padStart(2, "0");
  return `${m}:${s}`;
}
function renderPomodoro() {
  const time = $("#pomoTime"), bar = $("#pomoBar"), btn = $("#pomoToggle");
  if (!time) return;
  time.textContent = pomoText();
  if (bar) bar.style.width = `${pomodoro.total ? ((pomodoro.total - pomodoro.remaining) / pomodoro.total) * 100 : 0}%`;
  if (btn) btn.innerHTML = `${icon(pomodoro.running ? "i-pause" : "i-play")}<span>${pomodoro.running ? "Tạm dừng" : "Bắt đầu"}</span>`;
  $$("[data-pomo-mode]").forEach((chip) => chip.setAttribute("aria-pressed", String(chip.dataset.pomoMode === pomodoro.mode)));
}
function setPomodoroMode(mode) {
  stopPomodoro();
  pomodoro.mode = mode;
  pomodoro.total = pomodoro.remaining = mode === "focus" ? 25 * 60 : 5 * 60;
  renderPomodoro();
}
function stopPomodoro() {
  if (pomodoro.timer) clearInterval(pomodoro.timer);
  pomodoro.timer = null;
  pomodoro.running = false;
}
function togglePomodoro() {
  if (pomodoro.running) { stopPomodoro(); renderPomodoro(); return; }
  if (pomodoro.remaining <= 0) pomodoro.remaining = pomodoro.total;
  pomodoro.running = true;
  pomodoro.timer = setInterval(() => {
    pomodoro.remaining -= 1;
    if (pomodoro.remaining <= 0) {
      pomodoro.remaining = 0;
      stopPomodoro();
      if (pomodoro.mode === "focus") {
        state.focusByDate[dateKey()] = (state.focusByDate[dateKey()] || 0) + 1;
        saveState();
        if (currentPage === "home") renderHome();
      }
      toast(pomodoro.mode === "focus" ? "Hết giờ tập trung. Đã ghi 1 phiên vào hôm nay." : "Hết giờ nghỉ. Quay lại nhẹ nhàng thôi.");
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator(); const gain = ctx.createGain();
        osc.connect(gain); gain.connect(ctx.destination);
        osc.frequency.value = 880; gain.gain.value = 0.08;
        osc.start(); osc.stop(ctx.currentTime + 0.35);
      } catch { /* sound is optional */ }
    }
    renderPomodoro();
  }, 1000);
  renderPomodoro();
}

function renderHome() {
  const stats = weekStats();
  const todayTasks = state.tasks.filter((t) => t.deadline === dateKey());
  const goalsDone = state.goals.filter((g) => goalProgress(g) >= 100).length;
  const ins = insights();
  const mood = state.moodByDate[dateKey()]?.mood || "";
  const circumference = 2 * Math.PI * 48;
  $("#page-home").innerHTML = `
    <div class="hero">
      <div class="hero-waves" aria-hidden="true"><svg class="wave wave-1" viewBox="0 0 1200 120" preserveAspectRatio="none"><path d="M0,64 C150,20 300,108 450,64 C600,20 750,108 900,64 C1050,20 1200,108 1350,64 L1350,120 L0,120 Z"/></svg><svg class="wave wave-2" viewBox="0 0 1200 120" preserveAspectRatio="none"><path d="M0,74 C180,34 320,110 500,74 C680,38 820,110 1000,74 C1120,50 1200,86 1350,70 L1350,120 L0,120 Z"/></svg><svg class="wave wave-3" viewBox="0 0 1200 120" preserveAspectRatio="none"><path d="M0,86 C200,56 360,112 560,86 C760,60 920,112 1120,86 C1210,74 1280,92 1350,84 L1350,120 L0,120 Z"/></svg></div>
      <div class="hero-grid">
        <div>
          <p class="eyebrow">My Vision Board · Vol. 2027</p>
          <h2>My <em>2027</em></h2>
          <p class="hero-slogan">${esc(state.profile.slogan)}</p>
          <div class="hero-meta">
            <span class="pill">Theme: ${esc(state.profile.themeWord)}</span>
            <span class="pill">Mục tiêu đã đạt ${goalsDone}/${state.goals.length}</span>
            <span class="pill">${esc(fmtLongDate())}</span>
          </div>
          <div class="divider"></div>
          <p class="muted"><strong>Daily Reminder:</strong> ${esc(state.profile.dailyReminder)}</p>
        </div>
        <div class="collage" aria-label="Ảnh Vision Board nổi bật">
          ${state.visionCards.slice(0, 3).map((card) => visionCardHTML(card)).join("") || `<div class="empty">Thêm ảnh ở mục Vision để làm collage của bạn.</div>`}
        </div>
      </div>
    </div>

    <article class="card insight-strip">
      <div><p class="eyebrow">Gợi ý hôm nay</p>
      <p class="insight-text">${ins.overdue.length ? `Có <strong>${ins.overdue.length} việc quá hạn</strong> — xử lý việc cũ nhất trước nhé.` : ins.nextTask ? `Việc đáng làm tiếp theo: <strong>${esc(ins.nextTask.title)}</strong>${ins.nextTask.goalId ? ` · phục vụ mục tiêu “${esc(goalTitle(ins.nextTask.goalId))}”` : ""}.` : "Không có việc nào đang chờ. Thêm một bước nhỏ cho mục tiêu của bạn."}
      ${ins.weakest ? ` Mảng đang yếu nhất là <strong>${esc(ins.weakest.area.name)}</strong> (${ins.weakest.score}/10 theo hoạt động thật).` : ""}
      ${ins.bestHabit?.streak ? ` Chuỗi dài nhất: <strong>${esc(ins.bestHabit.habit.name)}</strong> ${ins.bestHabit.streak} ngày.` : ""}
      ${ins.focusToday ? ` Hôm nay đã tập trung <strong>${ins.focusToday} phiên</strong>.` : ""}</p></div>
      <button type="button" class="btn btn-accent" data-nav="action">Mở Action →</button>
    </article>

    <div class="grid home-grid">
      <article class="card">
        <div class="card-head"><div><p class="eyebrow">Today's focus</p><h3>Việc hôm nay</h3></div>
          <span class="pill">${todayTasks.filter((t) => t.status === "Hoàn thành").length}/${todayTasks.length} xong</span></div>
        <div class="task-list">
          ${todayTasks.length ? todayTasks.map((t) => taskRowHTML(t, true)).join("") : `<div class="empty">Hôm nay chưa có việc nào. Thêm một việc nhỏ thôi cũng được.</div>`}
        </div>
        <form class="inline-add" id="quickTaskForm">
          <label class="sr-only" for="quickTaskTitle" style="position:absolute;left:-9999px">Việc mới hôm nay</label>
          <input id="quickTaskTitle" type="text" placeholder="Thêm việc cho hôm nay…" autocomplete="off">
          <button class="btn btn-accent" type="submit">${icon("i-plus")}<span>Thêm</span></button>
        </form>
      </article>

      <article class="card">
        <div class="card-head"><div><p class="eyebrow">This week</p><h3>Tiến độ tuần</h3></div></div>
        <div class="ring-wrap">
          <svg class="ring" viewBox="0 0 120 120" role="img" aria-label="Tiến độ tuần ${stats.percent}%">
            <circle class="track" cx="60" cy="60" r="48" fill="none" stroke-width="11"/>
            <circle class="value" cx="60" cy="60" r="48" fill="none" stroke-width="11" stroke-linecap="round"
              stroke-dasharray="${circumference}" stroke-dashoffset="${circumference * (1 - stats.percent / 100)}" transform="rotate(-90 60 60)"/>
            <text x="60" y="58" text-anchor="middle" font-size="27">${stats.percent}%</text>
            <text x="60" y="78" text-anchor="middle" font-size="11" fill="var(--muted)">${stats.done}/${stats.total}</text>
          </svg>
          <div>
            <p><strong>${stats.doneTasks}/${stats.weekTasks.length}</strong> việc trong tuần</p>
            <p class="muted" style="margin-top:6px"><strong>${stats.habitDone}/${stats.habitPossible}</strong> lượt thói quen tính đến hôm nay</p>
            <button type="button" class="text-btn" data-nav="dashboard">Xem Dashboard →</button>
          </div>
        </div>
        <div class="week-bars" aria-label="Hoạt động theo ngày trong tuần">
          ${stats.perDay.map((day) => `<div class="week-day ${day.isToday ? "is-today" : ""}">
            <div class="week-bar"><span style="height:${day.total ? Math.max(6, pct(day.done, day.total)) : 4}%"></span></div><span>${day.label}</span>
          </div>`).join("")}
        </div>
      </article>

      <article class="card pomodoro">
        <p class="eyebrow">In my flow</p><h3 style="font-size:1.45rem">Đồng hồ tập trung</h3>
        <div class="pomo-modes" role="group" aria-label="Chế độ Pomodoro">
          <button type="button" class="chip" data-pomo-mode="focus" aria-pressed="true">Tập trung 25</button>
          <button type="button" class="chip" data-pomo-mode="break" aria-pressed="false">Nghỉ 5</button>
        </div>
        <div class="pomo-time" id="pomoTime">25:00</div>
        <div class="progress" aria-hidden="true"><span id="pomoBar" style="width:0%"></span></div>
        <div class="pomo-actions">
          <button type="button" class="btn btn-primary" id="pomoToggle" data-action="pomo-toggle">${icon("i-play")}<span>Bắt đầu</span></button>
          <button type="button" class="btn btn-ghost" data-action="pomo-reset">${icon("i-reset")}<span>Đặt lại</span></button>
        </div>
        <p class="muted small" style="margin-top:12px">Một phiên nhỏ, một bước gần hơn.</p>
      </article>

      <article class="card">
        <div class="card-head"><div><p class="eyebrow">Mood palette</p><h3>Cảm xúc hôm nay</h3></div></div>
        <div class="mood-grid">
          ${MOODS.map((m) => `<button type="button" class="mood-btn" data-action="set-mood" data-mood="${m.id}" aria-pressed="${mood === m.id}">
            <span class="mood-dot" style="background:${m.color}"></span><span>${esc(m.label)}</span></button>`).join("")}
        </div>
        <p class="muted small" style="margin-top:13px">${mood ? `Hôm nay bạn đang cảm thấy: <strong>${esc(MOODS.find((m) => m.id === mood)?.label || mood)}</strong>.` : "Chọn một màu cảm xúc cho hôm nay."}</p>
      </article>

      <article class="card">
        <div class="card-head"><div><p class="eyebrow">Quarterly focus</p><h3>Trọng tâm theo quý</h3></div>
          <button type="button" class="text-btn" data-nav="vision">Chỉnh sửa</button></div>
        <div class="quarter-grid">
          ${["q1", "q2", "q3", "q4"].map((q, i) => `<div class="quarter"><b>Q${i + 1}</b><p class="muted" style="margin-top:5px">${esc(state.profile.quarterly[q])}</p></div>`).join("")}
        </div>
      </article>

      <article class="card">
        <div class="card-head"><div><p class="eyebrow">Areas of life</p><h3>Các mảng cuộc sống</h3></div>
          <button type="button" class="text-btn" data-nav="vision">Cập nhật</button></div>
        ${state.areas.slice(0, 6).map((area) => `<div class="bar-row">
          <span>${esc(area.name)}</span><div class="progress"><span style="width:${area.rating * 10}%"></span></div><strong>${area.rating}/10</strong>
          ${areaActivity(area) !== null ? `<span class="pill" title="Tính từ mục tiêu, công việc và thói quen của mảng này">Hoạt động ${areaActivity(area)}/10</span>` : ""}
        </div>`).join("")}
      </article>
    </div>`;
  renderPomodoro();
}

function areaOptions(selected = "", includeAll = false) {
  return `${includeAll ? `<option value="all" ${selected === "all" ? "selected" : ""}>Tất cả mảng</option>` : ""}
    ${state.areas.map((a) => `<option value="${esc(a.id)}" ${selected === a.id ? "selected" : ""}>${esc(a.name)}</option>`).join("")}`;
}

function renderVision() {
  const p = state.profile;
  $("#page-vision").innerHTML = `
    <div class="section-head">
      <div><p class="eyebrow">Vision</p><h2>Bức tranh năm 2027</h2>
      <p>Theme, lời nhắc, thư gửi chính mình và những hình ảnh bạn muốn nhìn thấy mỗi ngày.</p></div>
      <div style="display:flex;gap:9px;flex-wrap:wrap">
        <button type="button" class="btn btn-ghost" data-action="restore-vision">${icon("i-reset")}<span>Khôi phục ảnh mẫu</span></button>
        <button type="button" class="btn btn-primary" data-action="add-vision">${icon("i-image")}<span>Thêm ảnh</span></button>
      </div>
    </div>

    <div class="grid vision-layout">
      <article class="card">
        <div class="card-head"><div><p class="eyebrow">Theme of the year</p><h3>Chỉnh sửa Vision</h3></div></div>
        <form id="visionForm" class="grid" style="gap:15px">
          <div class="form-grid">
            <label class="field"><span>Từ khoá của năm</span><input name="themeWord" type="text" value="${esc(p.themeWord)}" maxlength="40"></label>
            <label class="field"><span>Slogan</span><input name="slogan" type="text" value="${esc(p.slogan)}" maxlength="120"></label>
          </div>
          <label class="field"><span>Daily Reminder</span><textarea name="dailyReminder" maxlength="300">${esc(p.dailyReminder)}</textarea></label>
          <label class="field"><span>A Letter to Myself</span><textarea name="letter" rows="6" maxlength="2000">${esc(p.letter)}</textarea></label>
          <div>
            <p class="eyebrow" style="margin-bottom:10px">Quarterly Focus</p>
            <div class="quarter-grid">
              ${["q1", "q2", "q3", "q4"].map((q, i) => `<label class="field"><span>Quý ${i + 1}</span>
                <textarea name="${q}" rows="3" maxlength="240">${esc(p.quarterly[q])}</textarea></label>`).join("")}
            </div>
          </div>
          <div><button class="btn btn-primary" type="submit">${icon("i-check")}<span>Lưu Vision</span></button></div>
        </form>
      </article>

      <article class="card">
        <div class="card-head"><div><p class="eyebrow">A letter to myself</p><h3>Thư gửi chính mình</h3></div></div>
        <p class="letter">${esc(p.letter)}</p>
        <div class="divider"></div>
        <p class="eyebrow">Daily Reminder</p>
        <p style="margin-top:8px;line-height:1.6">${esc(p.dailyReminder)}</p>
      </article>
    </div>

    <article class="card" style="margin-top:18px">
      <div class="card-head"><div><p class="eyebrow">Vision Board</p><h3>Ảnh truyền cảm hứng</h3></div>
        <span class="pill">${state.visionCards.length} thẻ</span></div>
      <div class="board-grid">
        ${state.visionCards.length ? state.visionCards.map((card) => visionCardHTML(card, true)).join("") : `<div class="empty">Chưa có thẻ nào. Thêm ảnh từ link hoặc tải ảnh từ máy của bạn.</div>`}
      </div>
      <p class="muted small" style="margin-top:14px">Ảnh tải lên được thu nhỏ và lưu trong trình duyệt này. Nếu đưa web lên GitHub public, ảnh cá nhân chỉ nên thêm sau khi mở trang, đừng đưa ảnh riêng tư vào repo.</p>
    </article>

    <article class="card" style="margin-top:18px">
      <div class="card-head"><div><p class="eyebrow">Areas of life</p><h3>Chấm điểm các mảng cuộc sống</h3></div>
        <span class="pill">Thang 0–10</span></div>
      <div id="areaSliders">
        ${state.areas.map((area) => `<div class="area-row">
          <label for="area-${esc(area.id)}"><strong>${esc(area.name)}</strong></label>
          <input id="area-${esc(area.id)}" type="range" min="0" max="10" step="1" value="${area.rating}" data-area-rating="${esc(area.id)}" aria-label="Điểm ${esc(area.name)}">
          <span class="area-score" id="area-score-${esc(area.id)}">${area.rating}/10</span>
        </div>`).join("")}
      </div>
    </article>`;
}

function renderGoals() {
  const done = state.goals.filter((g) => goalProgress(g) >= 100).length;
  const avg = state.goals.length ? Math.round(state.goals.reduce((sum, g) => sum + goalProgress(g), 0) / state.goals.length) : 0;
  const goals = filters.goalArea === "all" ? state.goals : state.goals.filter((g) => g.areaId === filters.goalArea);
  $("#page-goals").innerHTML = `
    <div class="section-head">
      <div><p class="eyebrow">Goals</p><h2>Mục tiêu 2027</h2>
      <p>Ít mục tiêu nhưng rõ ràng: mỗi mục tiêu có mảng cuộc sống, hạn, ưu tiên và cột mốc tiếp theo.</p></div>
      <button type="button" class="btn btn-primary" data-action="add-goal">${icon("i-plus")}<span>Thêm mục tiêu</span></button>
    </div>
    <div class="stat-grid">
      <article class="card stat"><strong>${done}/${state.goals.length}</strong><span>Goals achieved</span></article>
      <article class="card stat"><strong>${avg}%</strong><span>Tiến độ trung bình</span></article>
      <article class="card stat"><strong>${state.goals.filter((g) => g.priority === "Cao" && goalProgress(g) < 100).length}</strong><span>Mục tiêu ưu tiên cao</span></article>
      <article class="card stat"><strong>${state.areas.length}</strong><span>Mảng cuộc sống</span></article>
    </div>
    <div class="toolbar">
      <label class="sr-only" for="goalAreaFilter" style="position:absolute;left:-9999px">Lọc mục tiêu theo mảng</label>
      <select id="goalAreaFilter">${areaOptions(filters.goalArea, true)}</select>
      <span class="muted small">Đang hiện ${goals.length} mục tiêu</span>
    </div>
    <div class="goal-grid">
      ${goals.length ? goals.map((goal) => `<article class="card goal-card">
        <div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start">
          <span class="pill ${goalProgress(goal) >= 100 ? "ok" : ""}">${esc(areaName(goal.areaId))}</span>
          <div style="display:flex;gap:6px">
            <button class="icon-btn" type="button" data-action="edit-goal" data-id="${esc(goal.id)}" aria-label="Sửa mục tiêu ${esc(goal.title)}">${icon("i-edit")}</button>
            <button class="icon-btn" type="button" data-action="delete-goal" data-id="${esc(goal.id)}" aria-label="Xoá mục tiêu ${esc(goal.title)}">${icon("i-trash")}</button>
          </div>
        </div>
        <h3>${esc(goal.title)}</h3>
        <p class="note">${esc(goal.note || "Chưa ghi cột mốc tiếp theo.")}</p>
        <div>
          <div style="display:flex;justify-content:space-between;margin-bottom:7px"><span class="muted small">Tiến độ${goalAutoProgress(goal) !== null ? ` · tự tính từ ${goalTasks(goal).filter((t) => t.status === "Hoàn thành").length}/${goalTasks(goal).length} việc liên kết` : ""}</span><strong>${goalProgress(goal)}%</strong></div>
          <div class="progress"><span style="width:${goalProgress(goal)}%"></span></div>
          <input type="range" min="0" max="100" step="1" value="${goal.progress}" data-goal-progress="${esc(goal.id)}" aria-label="Tiến độ ${esc(goal.title)}" style="margin-top:10px">
        </div>
        <div class="goal-foot">
          <span class="muted small">Hạn: ${fmtDate(goal.date)}</span>
          <span class="pill">Ưu tiên ${esc(goal.priority.toLowerCase())}</span>
        </div>
      </article>`).join("") : `<div class="empty" style="grid-column:1/-1">Chưa có mục tiêu trong mảng này.</div>`}
    </div>`;
}

function filteredTasks() {
  const today = dateKey();
  const monday = startOfWeek();
  const sunday = addDays(monday, 6);
  const monthPrefix = today.slice(0, 7);
  return state.tasks.filter((task) => {
    if (filters.taskArea !== "all" && task.areaId !== filters.taskArea) return false;
    if (filters.taskStatus !== "all" && task.status !== filters.taskStatus) return false;
    if (filters.taskSearch) {
      const haystack = `${task.title} ${areaName(task.areaId)} ${goalTitle(task.goalId)}`.toLocaleLowerCase("vi");
      if (!haystack.includes(filters.taskSearch.toLocaleLowerCase("vi"))) return false;
    }
    if (filters.taskRange === "today" && task.deadline !== today) return false;
    if (filters.taskRange === "week") {
      const d = parseKey(task.deadline);
      if (!d || d < monday || d > sunday) return false;
    }
    if (filters.taskRange === "month" && !(task.deadline || "").startsWith(monthPrefix)) return false;
    return true;
  }).sort((a, b) => (a.deadline || "9999") < (b.deadline || "9999") ? -1 : 1);
}

function renderAction() {
  const today = dateKey();
  const overdue = state.tasks.filter((t) => t.status !== "Hoàn thành" && t.deadline && t.deadline < today).length;
  const dueToday = state.tasks.filter((t) => t.deadline === today && t.status !== "Hoàn thành").length;
  const completed = state.tasks.filter((t) => t.status === "Hoàn thành").length;
  const tasks = filteredTasks();
  const ranges = [["all", "Tất cả"], ["today", "Hôm nay"], ["week", "Tuần này"], ["month", "Tháng này"]];
  $("#page-action").innerHTML = `
    <div class="section-head">
      <div><p class="eyebrow">Action</p><h2>Kế hoạch hành động</h2>
      <p>Biến mục tiêu thành việc cụ thể có hạn và trạng thái rõ ràng.</p></div>
      <button type="button" class="btn btn-primary" data-action="add-task">${icon("i-plus")}<span>Thêm công việc</span></button>
    </div>
    <div class="stat-grid">
      <article class="card stat"><strong>${state.tasks.length}</strong><span>Tổng công việc</span></article>
      <article class="card stat"><strong>${dueToday}</strong><span>Đến hạn hôm nay</span></article>
      <article class="card stat"><strong>${overdue}</strong><span>Đang quá hạn</span></article>
      <article class="card stat"><strong>${completed}</strong><span>Đã hoàn thành</span></article>
    </div>
    <div class="toolbar">
      <div class="grow" style="position:relative">
        <span style="position:absolute;left:12px;top:50%;transform:translateY(-50%);color:var(--muted)">${icon("i-search")}</span>
        <input id="taskSearch" type="search" placeholder="Tìm công việc, mảng hoặc mục tiêu…" value="${esc(filters.taskSearch)}" style="padding-left:42px" aria-label="Tìm công việc">
      </div>
      <select id="taskStatusFilter" aria-label="Lọc theo trạng thái">
        <option value="all" ${filters.taskStatus === "all" ? "selected" : ""}>Mọi trạng thái</option>
        ${STATUSES.map((s) => `<option ${filters.taskStatus === s ? "selected" : ""}>${s}</option>`).join("")}
      </select>
      <select id="taskAreaFilter" aria-label="Lọc theo mảng">${areaOptions(filters.taskArea, true)}</select>
    </div>
    <div class="toolbar filter-chips" role="group" aria-label="Lọc theo thời gian">
      ${ranges.map(([id, label]) => `<button type="button" class="chip" data-action="task-range" data-range="${id}" aria-pressed="${filters.taskRange === id}">${label}</button>`).join("")}
      <span class="muted small">Đang hiện ${tasks.length} việc</span>
    </div>
    <div class="action-list">
      ${tasks.length ? tasks.map((task) => taskRowHTML(task)).join("") : `<div class="empty">Không có công việc nào khớp bộ lọc.</div>`}
    </div>`;
}

function habitStats(habit) {
  const monday = startOfWeek();
  const elapsed = clamp(Math.floor((parseKey(dateKey()) - monday) / 86400000) + 1, 1, 7);
  const weekKeys = Array.from({ length: 7 }, (_, i) => dateKey(addDays(monday, i)));
  const weekDone = weekKeys.slice(0, elapsed).filter((key) => habit.checks[key]).length;
  const total = Object.values(habit.checks).filter(Boolean).length;
  let streak = 0;
  let cursor = parseKey(dateKey());
  if (!habit.checks[dateKey(cursor)]) cursor = addDays(cursor, -1);
  while (habit.checks[dateKey(cursor)]) { streak += 1; cursor = addDays(cursor, -1); }
  return { weekKeys, elapsed, weekDone, percent: pct(weekDone, elapsed), total, streak };
}

function renderHabits() {
  const monday = startOfWeek();
  const stats = state.habits.map(habitStats);
  const possible = stats.reduce((sum, s) => sum + s.elapsed, 0);
  const done = stats.reduce((sum, s) => sum + s.weekDone, 0);
  $("#page-habits").innerHTML = `
    <div class="section-head">
      <div><p class="eyebrow">Habits</p><h2>Thói quen tuần này</h2>
      <p>Tuần từ ${fmtDate(dateKey(monday))} đến ${fmtDate(dateKey(addDays(monday, 6)))}. Tick từng ngày, nhỏ mà đều.</p></div>
      <button type="button" class="btn btn-primary" data-action="add-habit">${icon("i-plus")}<span>Thêm thói quen</span></button>
    </div>
    <div class="stat-grid">
      <article class="card stat"><strong>${pct(done, possible)}%</strong><span>Hoàn thành tuần này</span></article>
      <article class="card stat"><strong>${done}/${possible}</strong><span>Lượt tick tính đến hôm nay</span></article>
      <article class="card stat"><strong>${state.habits.length}</strong><span>Thói quen đang theo dõi</span></article>
      <article class="card stat"><strong>${stats.reduce((sum, s) => sum + s.total, 0)}</strong><span>Tổng lượt đã tick</span></article>
    </div>
    <article class="card habit-wrap">
      ${state.habits.length ? `<table class="habit-table">
        <thead><tr><th>Thói quen</th>${WEEKDAYS.map((day, i) => `<th>${day}<br><span style="font-weight:600;text-transform:none">${addDays(monday, i).getDate()}/${addDays(monday, i).getMonth() + 1}</span></th>`).join("")}<th>Tuần</th><th>Chuỗi</th><th><span class="sr-only">Thao tác</span></th></tr></thead>
        <tbody>
        ${state.habits.map((habit, index) => {
          const s = stats[index];
          return `<tr>
            <td><strong>${esc(habit.name)}</strong><div class="muted small">${esc(areaName(habit.areaId))} · tổng ${s.total} lượt</div></td>
            ${s.weekKeys.map((key, dayIndex) => {
              const checked = Boolean(habit.checks[key]);
              const future = dayIndex >= s.elapsed;
              return `<td><button type="button" class="habit-check ${future ? "is-future" : ""}" role="checkbox" aria-checked="${checked}"
                data-action="toggle-habit" data-id="${esc(habit.id)}" data-date="${key}"
                aria-label="${esc(habit.name)} ngày ${fmtDate(key)}">${icon("i-check")}</button></td>`;
            }).join("")}
            <td><strong>${s.percent}%</strong><div class="progress" style="margin-top:6px;min-width:64px"><span style="width:${s.percent}%"></span></div></td>
            <td><strong>${s.streak}</strong> ngày</td>
            <td><div style="display:flex;gap:6px;justify-content:center">
              <button class="icon-btn" type="button" data-action="edit-habit" data-id="${esc(habit.id)}" aria-label="Sửa thói quen ${esc(habit.name)}">${icon("i-edit")}</button>
              <button class="icon-btn" type="button" data-action="delete-habit" data-id="${esc(habit.id)}" aria-label="Xoá thói quen ${esc(habit.name)}">${icon("i-trash")}</button>
            </div></td>
          </tr>`;
        }).join("")}
        </tbody></table>` : `<div class="empty">Chưa có thói quen nào. Bắt đầu với một thói quen thật nhỏ.</div>`}
    </article>`;
}

function radarSVG() {
  const cx = 300, cy = 235, radius = 148;
  const values = state.areas.map((area) => dashboard.radarMonth === "current"
    ? area.rating : area.monthly[Number(dashboard.radarMonth)] ?? area.rating);
  const point = (i, value) => {
    const angle = (Math.PI * 2 * i) / state.areas.length - Math.PI / 2;
    const r = radius * (clamp(value, 0, 10) / 10);
    return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r];
  };
  const polygon = (vals) => vals.map((v, i) => point(i, v).map((n) => n.toFixed(1)).join(",")).join(" ");
  const grid = [2, 4, 6, 8, 10].map((level) => `<polygon class="radar-grid" points="${polygon(state.areas.map(() => level))}"/>`).join("");
  const spokes = state.areas.map((area, i) => {
    const [x, y] = point(i, 10);
    const [lx, ly] = point(i, 12.15);
    const anchor = lx < cx - 25 ? "end" : lx > cx + 25 ? "start" : "middle";
    const words = area.name.split(" ");
    const lines = area.name.length > 16 && words.length > 2
      ? [words.slice(0, Math.ceil(words.length / 2)).join(" "), words.slice(Math.ceil(words.length / 2)).join(" ")]
      : [area.name];
    const label = lines.map((line, li) => `<tspan x="${lx}" dy="${li === 0 ? (lines.length > 1 ? -6 : 0) : 13}">${esc(line)}</tspan>`).join("");
    return `<line class="radar-spoke" x1="${cx}" y1="${cy}" x2="${x}" y2="${y}"/>
      <text x="${lx}" y="${ly}" text-anchor="${anchor}" dominant-baseline="middle">${label}</text>`;
  }).join("");
  return `<svg class="radar" viewBox="0 0 600 470" role="img" aria-label="Biểu đồ Wheel of Life">
    ${grid}${spokes}
    <polygon class="radar-value" points="${polygon(values)}"/>
    ${values.map((v, i) => { const [x, y] = point(i, v); return `<circle class="radar-dot" cx="${x}" cy="${y}" r="4.5"><title>${esc(state.areas[i].name)}: ${v}/10</title></circle>`; }).join("")}
  </svg>`;
}

function weeklyReviewHTML() {
  const stats = weekStats();
  const monday = stats.monday, sunday = stats.sunday;
  const inWeek = (key) => { const d = parseKey(key); return d && d >= monday && d <= sunday; };
  const doneThisWeek = state.tasks.filter((t) => t.status === "Hoàn thành" && inWeek(t.completedAt || t.deadline));
  const overdue = state.tasks.filter((t) => t.status !== "Hoàn thành" && t.deadline && t.deadline < dateKey());
  const focusWeek = Array.from({ length: 7 }, (_, i) => state.focusByDate[dateKey(addDays(monday, i))] || 0).reduce((a, b) => a + b, 0);
  const moodCounts = {};
  for (let i = 0; i < 7; i += 1) {
    const mood = state.moodByDate[dateKey(addDays(monday, i))]?.mood;
    if (mood) moodCounts[mood] = (moodCounts[mood] || 0) + 1;
  }
  const topMood = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0];
  const scored = state.areas.map((area) => ({ area, score: areaActivity(area) })).filter((x) => x.score !== null).sort((a, b) => b.score - a.score);
  const strongest = scored[0], weakest = scored[scored.length - 1];
  const goalsTouched = [...new Set(doneThisWeek.map((t) => t.goalId).filter(Boolean))]
    .map((id) => state.goals.find((g) => g.id === id)).filter(Boolean);
  const grade = stats.percent >= 80 ? "Một tuần rất đáng tự hào" : stats.percent >= 55 ? "Một tuần ổn, đang đi đúng hướng" : stats.percent >= 30 ? "Một tuần chậm mà chắc" : "Tuần này hơi lặng, tuần sau bắt đầu lại nhẹ nhàng";
  const nextFocus = weakest ? `Tuần tới, dành một bước nhỏ cho mảng ${weakest.area.name} (${weakest.score}/10).` : "Tuần tới, chọn một việc nhỏ cho mục tiêu quan trọng nhất.";
  return `<article class="card weekly-review">
    <div class="card-head"><div><p class="eyebrow">Weekly review · tự động</p><h3>Tổng kết tuần ${fmtDate(dateKey(monday))} – ${fmtDate(dateKey(sunday))}</h3></div>
      <span class="pill ok">${stats.percent}% tuần này</span></div>
    <p class="review-grade">${grade}.</p>
    <div class="review-grid">
      <div><strong>${doneThisWeek.length}</strong><span>việc đã hoàn thành</span></div>
      <div><strong>${stats.habitDone}/${stats.habitPossible}</strong><span>lượt thói quen</span></div>
      <div><strong>${focusWeek}</strong><span>phiên tập trung</span></div>
      <div><strong>${topMood ? esc(MOODS.find((m) => m.id === topMood[0])?.label || topMood[0]) : "—"}</strong><span>cảm xúc nổi bật${topMood ? ` (${topMood[1]} ngày)` : ""}</span></div>
    </div>
    ${doneThisWeek.length ? `<p class="review-line"><strong>Đã làm được:</strong> ${doneThisWeek.slice(0, 5).map((t) => esc(t.title)).join(" · ")}${doneThisWeek.length > 5 ? ` · và ${doneThisWeek.length - 5} việc nữa` : ""}.</p>` : `<p class="review-line">Tuần này chưa ghi nhận việc hoàn thành nào. Một việc thật nhỏ hôm nay cũng tính.</p>`}
    ${goalsTouched.length ? `<p class="review-line"><strong>Mục tiêu được đẩy tới:</strong> ${goalsTouched.map((g) => `${esc(g.title)} (${goalProgress(g)}%)`).join(" · ")}.</p>` : ""}
    ${strongest && weakest && strongest.area.id !== weakest.area.id ? `<p class="review-line"><strong>Mảng sáng nhất:</strong> ${esc(strongest.area.name)} ${strongest.score}/10 · <strong>cần chăm thêm:</strong> ${esc(weakest.area.name)} ${weakest.score}/10.</p>` : ""}
    ${overdue.length ? `<p class="review-line"><strong>Còn đọng:</strong> ${overdue.length} việc quá hạn — ${overdue.slice(0, 3).map((t) => esc(t.title)).join(" · ")}.</p>` : `<p class="review-line">Không có việc quá hạn. Sạch sẽ!</p>`}
    <p class="review-next">${esc(nextFocus)}</p>
  </article>`;
}

function renderDashboard() {
  const goalsDone = state.goals.filter((g) => goalProgress(g) >= 100);
  const tasksDone = state.tasks.filter((t) => t.status === "Hoàn thành");
  const goalAvg = state.goals.length ? state.goals.reduce((s, g) => s + goalProgress(g), 0) / state.goals.length : 0;
  const taskPct = pct(tasksDone.length, state.tasks.length);
  const habitWeek = weekStats();
  const overall = Math.round((goalAvg + taskPct + habitWeek.percent) / 3);
  const monthlyArea = state.areas.find((a) => a.id === dashboard.monthlyArea) || state.areas[0];
  const accomplishments = [
    ...goalsDone.map((g) => ({ title: g.title, meta: `Mục tiêu hoàn thành · ${areaName(g.areaId)}`, date: g.date })),
    ...tasksDone.map((t) => ({ title: t.title, meta: `Công việc hoàn thành · ${areaName(t.areaId)}`, date: t.completedAt || t.deadline }))
  ].sort((a, b) => (b.date || "") < (a.date || "") ? -1 : 1).slice(0, 8);

  $("#page-dashboard").innerHTML = `
    <div class="section-head">
      <div><p class="eyebrow">Dashboard</p><h2>Nhìn lại tiến độ</h2>
      <p>Tổng quan từ mục tiêu, công việc và thói quen — để điều chỉnh nhẹ nhàng, không tự trách.</p></div>
      <span class="pill">Tiến độ tổng ${overall}%</span>
    </div>
    <div class="stat-grid">
      <article class="card stat"><strong>${overall}%</strong><span>Tiến độ tổng hợp</span></article>
      <article class="card stat"><strong>${goalsDone.length}/${state.goals.length}</strong><span>Mục tiêu đã đạt</span></article>
      <article class="card stat"><strong>${tasksDone.length}/${state.tasks.length}</strong><span>Công việc hoàn thành</span></article>
      <article class="card stat"><strong>${habitWeek.percent}%</strong><span>Thói quen tuần này</span></article>
      <article class="card stat"><strong>${Object.values(state.focusByDate).reduce((a, b) => a + b, 0)}</strong><span>Phiên tập trung đã ghi</span></article>
      <article class="card stat"><strong>${Array.from({length:7},(_,i)=>state.moodByDate[dateKey(addDays(new Date(),i-6))]).filter(Boolean).length}/7</strong><span>Ngày có ghi cảm xúc (tuần qua)</span></article>
    </div>

    ${weeklyReviewHTML()}

    <div class="grid dashboard-grid">
      <article class="card">
        <div class="card-head"><div><p class="eyebrow">Wheel of Life</p><h3>Cân bằng cuộc sống</h3></div>
          <select id="radarMonth" aria-label="Chọn dữ liệu Wheel of Life" style="width:auto">
            <option value="current" ${dashboard.radarMonth === "current" ? "selected" : ""}>Hiện tại</option>
            ${MONTHS.map((m, i) => `<option value="${i}" ${String(dashboard.radarMonth) === String(i) ? "selected" : ""}>${m}</option>`).join("")}
          </select></div>
        ${radarSVG()}
      </article>

      <article class="card">
        <div class="card-head"><div><p class="eyebrow">By area</p><h3>Công việc theo mảng</h3></div></div>
        ${state.areas.map((area) => {
          const tasks = state.tasks.filter((t) => t.areaId === area.id);
          const done = tasks.filter((t) => t.status === "Hoàn thành").length;
          return `<div class="bar-row"><span>${esc(area.name)}</span>
            <div class="progress"><span style="width:${pct(done, tasks.length)}%"></span></div>
            <strong>${done}/${tasks.length}</strong></div>`;
        }).join("")}
        <div class="divider"></div>
        <p class="eyebrow">Goal progress</p>
        ${state.goals.slice(0, 5).map((goal) => `<div class="bar-row"><span>${esc(goal.title)}</span>
          <div class="progress"><span style="width:${goalProgress(goal)}%"></span></div><strong>${goalProgress(goal)}%</strong></div>`).join("") || `<p class="muted" style="margin-top:10px">Chưa có mục tiêu.</p>`}
      </article>
    </div>

    <article class="card" style="margin-top:18px">
      <div class="card-head"><div><p class="eyebrow">Monthly ratings</p><h3>Chấm điểm theo tháng</h3></div>
        <select id="monthlyArea" aria-label="Chọn mảng để chấm điểm theo tháng" style="width:auto">${areaOptions(monthlyArea?.id)}</select></div>
      <p class="muted" style="margin-bottom:16px">Kéo thanh cho từng tháng của mảng <strong>${esc(monthlyArea?.name || "")}</strong>. Dữ liệu này dùng cho Wheel of Life khi chọn tháng tương ứng.</p>
      <div class="month-grid">
        ${MONTHS.map((month, i) => `<div class="month-cell">
          <label for="month-${i}"><span>${month}</span><output id="month-out-${i}">${monthlyArea?.monthly[i] ?? 5}/10</output></label>
          <input id="month-${i}" type="range" min="0" max="10" step="1" value="${monthlyArea?.monthly[i] ?? 5}" data-monthly-rating="${i}" aria-label="${month} — ${esc(monthlyArea?.name || "")}">
        </div>`).join("")}
      </div>
    </article>

    <article class="card" style="margin-top:18px">
      <div class="card-head"><div><p class="eyebrow">Accomplishments</p><h3>Những điều đã làm được</h3></div>
        <span class="pill">${accomplishments.length} mục gần đây</span></div>
      <div class="accomplish">
        ${accomplishments.length ? accomplishments.map((item) => `<div class="accomplish-item">
          <span class="badge">${icon("i-check")}</span>
          <div><strong>${esc(item.title)}</strong><div class="muted small">${esc(item.meta)}${item.date ? ` · ${fmtDate(item.date)}` : ""}</div></div>
        </div>`).join("") : `<div class="empty">Hoàn thành một việc nhỏ hôm nay để bắt đầu danh sách này.</div>`}
      </div>
    </article>`;
}

function renderSettings() {
  $("#page-settings").innerHTML = `
    <div class="section-head">
      <div><p class="eyebrow">Settings</p><h2>Cài đặt & dữ liệu</h2>
      <p>Web app này không có máy chủ riêng. Mọi dữ liệu nằm trong trình duyệt bạn đang dùng.</p></div>
    </div>
    <div class="grid settings-grid">
      <article class="card">
        <div class="card-head"><div><p class="eyebrow">Appearance</p><h3>Màu giao diện</h3></div></div>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          ${THEMES.map((theme) => `<button type="button" class="chip" data-action="set-theme" data-theme-value="${theme.id}" aria-pressed="${state.theme === theme.id}">${theme.label}</button>`).join("")}
        </div>
        <p class="muted" style="margin-top:14px;line-height:1.6">Theme được lưu cùng dữ liệu và giữ nguyên khi bạn mở lại trang trên cùng trình duyệt.</p>
      </article>

      <article class="card">
        <div class="card-head"><div><p class="eyebrow">Backup</p><h3>Sao lưu dữ liệu</h3></div></div>
        <p class="muted" style="line-height:1.65;margin-bottom:16px">Xuất file JSON để sao lưu hoặc chuyển sang máy/trình duyệt khác. Nhập file sẽ thay thế dữ liệu hiện tại bằng dữ liệu trong file.</p>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <button type="button" class="btn btn-primary" data-action="export-data">${icon("i-download")}<span>Xuất JSON</span></button>
          <button type="button" class="btn btn-ghost" data-action="import-data">${icon("i-upload")}<span>Nhập JSON</span></button>
        </div>
      </article>

      <article class="card">
        <div class="card-head"><div><p class="eyebrow">Privacy</p><h3>Lưu ý riêng tư</h3></div></div>
        <ul class="muted" style="line-height:1.75;margin:0;padding-left:20px">
          <li>Dữ liệu tick việc, thói quen và ảnh tải lên chỉ lưu trong trình duyệt này.</li>
          <li>Đổi máy hoặc xoá dữ liệu trình duyệt có thể làm mất dữ liệu nếu chưa xuất sao lưu.</li>
          <li>Nếu repo GitHub là public, đừng đưa ảnh/mục tiêu riêng tư vào code; hãy thêm sau khi mở trang.</li>
        </ul>
      </article>

      <article class="card danger-zone">
        <div class="card-head"><div><p class="eyebrow" style="color:var(--danger)">Reset</p><h3>Đặt lại dữ liệu mẫu</h3></div></div>
        <p class="muted" style="line-height:1.65;margin-bottom:16px">Xoá toàn bộ dữ liệu hiện tại trong trình duyệt và quay về nội dung mẫu ban đầu.</p>
        <button type="button" class="btn btn-danger" data-action="reset-data">${icon("i-reset")}<span>Đặt lại dữ liệu mẫu</span></button>
      </article>
    </div>`;
}

function renderAll() {
  renderShell();
  renderHome();
  renderVision();
  renderGoals();
  renderAction();
  renderHabits();
  renderDashboard();
  renderSettings();
}
function navigate(page) {
  if (!NAV.some((n) => n.id === page)) page = "home";
  currentPage = page;
  renderShell();
  $("#mainContent").focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function fieldHTML(field, values) {
  const value = values[field.name] ?? "";
  const wrapClass = field.full ? "field full" : "field";
  if (field.type === "select") {
    return `<label class="${wrapClass}"><span>${esc(field.label)}</span>
      <select name="${field.name}">${field.options.map((opt) => {
        const v = typeof opt === "string" ? opt : opt.value;
        const label = typeof opt === "string" ? opt : opt.label;
        return `<option value="${esc(v)}" ${String(value) === String(v) ? "selected" : ""}>${esc(label)}</option>`;
      }).join("")}</select></label>`;
  }
  if (field.type === "textarea") {
    return `<label class="${wrapClass}"><span>${esc(field.label)}</span>
      <textarea name="${field.name}" rows="${field.rows || 4}" maxlength="${field.maxlength || 1000}" placeholder="${esc(field.placeholder || "")}">${esc(value)}</textarea></label>`;
  }
  if (field.type === "range") {
    return `<label class="${wrapClass}"><span>${esc(field.label)}: <output data-range-output="${field.name}">${esc(value)}${field.suffix || ""}</output></span>
      <input name="${field.name}" type="range" min="${field.min}" max="${field.max}" step="${field.step || 1}" value="${esc(value)}"></label>`;
  }
  if (field.type === "file") {
    return `<div class="${wrapClass}"><span style="color:var(--muted);font-weight:700;font-size:.88rem">${esc(field.label)}</span>
      <button type="button" class="btn btn-ghost" data-action="choose-vision-file">${icon("i-upload")}<span>Chọn ảnh từ máy</span></button>
      <span class="muted small" id="visionFileName">Chưa chọn ảnh. Ảnh sẽ được thu nhỏ trước khi lưu.</span></div>`;
  }
  return `<label class="${wrapClass}"><span>${esc(field.label)}</span>
    <input name="${field.name}" type="${field.type || "text"}" value="${esc(value)}" maxlength="${field.maxlength || 200}"
      placeholder="${esc(field.placeholder || "")}" ${field.required ? "required" : ""}></label>`;
}

function openModal(config) {
  modalState = config;
  $("#modalEyebrow").textContent = config.eyebrow || "My 2027";
  $("#modalTitle").textContent = config.title;
  $("#modalSubmit").textContent = config.submit || "Lưu";
  $("#modalError").hidden = true;
  $("#modalFields").innerHTML = `<div class="form-grid">${config.fields.map((f) => fieldHTML(f, config.values || {})).join("")}</div>`;
  $("#modalBackdrop").hidden = false;
  const first = $("#modalForm input, #modalForm select, #modalForm textarea");
  if (first) setTimeout(() => first.focus(), 30);
}
function closeModal() {
  $("#modalBackdrop").hidden = true;
  modalState = null;
  pendingVisionFile = null;
}
function modalError(message) {
  const el = $("#modalError");
  el.textContent = message;
  el.hidden = false;
}

function openGoalModal(goal = null) {
  openModal({
    title: goal ? "Sửa mục tiêu" : "Thêm mục tiêu",
    eyebrow: "Goals",
    values: goal || { title: "", areaId: "career", date: "2027-12-31", priority: "Trung bình", progress: 0, note: "" },
    fields: [
      { name: "title", label: "Tên mục tiêu", full: true, required: true, maxlength: 140, placeholder: "Ví dụ: Hoàn thiện portfolio" },
      { name: "areaId", label: "Mảng cuộc sống", type: "select", options: state.areas.map((a) => ({ value: a.id, label: a.name })) },
      { name: "date", label: "Ngày mục tiêu", type: "date" },
      { name: "priority", label: "Ưu tiên", type: "select", options: PRIORITIES },
      { name: "progress", label: "Tiến độ", type: "range", min: 0, max: 100, step: 5, suffix: "%" },
      { name: "note", label: "Cột mốc / ghi chú", type: "textarea", full: true, maxlength: 600, placeholder: "Bước tiếp theo cụ thể nhất là gì?" }
    ],
    onSubmit(values) {
      if (!values.title.trim()) return "Hãy nhập tên mục tiêu.";
      const data = { title: values.title.trim(), areaId: values.areaId, date: values.date, priority: values.priority, progress: clamp(values.progress, 0, 100), note: values.note.trim() };
      if (goal) Object.assign(goal, data); else state.goals.unshift({ id: uid(), ...data });
      saveState(); renderAll(); toast(goal ? "Đã cập nhật mục tiêu." : "Đã thêm mục tiêu.");
    }
  });
}

function openTaskModal(task = null) {
  openModal({
    title: task ? "Sửa công việc" : "Thêm công việc",
    eyebrow: "Action",
    values: task || { title: "", areaId: "growth", goalId: "", deadline: dateKey(), priority: "Trung bình", status: "Chưa bắt đầu" },
    fields: [
      { name: "title", label: "Tên công việc", full: true, required: true, maxlength: 160, placeholder: "Việc cụ thể cần làm" },
      { name: "areaId", label: "Mảng cuộc sống", type: "select", options: state.areas.map((a) => ({ value: a.id, label: a.name })) },
      { name: "goalId", label: "Thuộc mục tiêu (không bắt buộc)", type: "select", options: [{ value: "", label: "Không gắn mục tiêu" }, ...state.goals.map((g) => ({ value: g.id, label: g.title }))] },
      { name: "deadline", label: "Hạn hoàn thành", type: "date" },
      { name: "priority", label: "Ưu tiên", type: "select", options: PRIORITIES },
      { name: "status", label: "Trạng thái", type: "select", options: STATUSES }
    ],
    onSubmit(values) {
      if (!values.title.trim()) return "Hãy nhập tên công việc.";
      const wasDone = task?.status === "Hoàn thành";
      const data = { title: values.title.trim(), areaId: values.areaId, goalId: values.goalId, deadline: values.deadline, priority: values.priority, status: values.status,
        completedAt: values.status === "Hoàn thành" ? (wasDone && task.completedAt ? task.completedAt : dateKey()) : "" };
      if (task) Object.assign(task, data); else state.tasks.unshift({ id: uid(), ...data });
      saveState(); renderAll(); toast(task ? "Đã cập nhật công việc." : "Đã thêm công việc.");
    }
  });
}

function openHabitModal(habit = null) {
  openModal({
    title: habit ? "Sửa thói quen" : "Thêm thói quen",
    eyebrow: "Habits",
    values: habit || { name: "", areaId: "physical" },
    fields: [
      { name: "name", label: "Tên thói quen", full: true, required: true, maxlength: 120, placeholder: "Ví dụ: Đọc sách 15 phút" },
      { name: "areaId", label: "Mảng cuộc sống", type: "select", options: state.areas.map((a) => ({ value: a.id, label: a.name })) }
    ],
    onSubmit(values) {
      if (!values.name.trim()) return "Hãy nhập tên thói quen.";
      if (habit) Object.assign(habit, { name: values.name.trim(), areaId: values.areaId });
      else state.habits.push({ id: uid(), name: values.name.trim(), areaId: values.areaId, checks: {} });
      saveState(); renderAll(); toast(habit ? "Đã cập nhật thói quen." : "Đã thêm thói quen.");
    }
  });
}

function openVisionModal(card = null) {
  pendingVisionFile = null;
  openModal({
    title: card ? "Sửa thẻ Vision" : "Thêm ảnh Vision",
    eyebrow: "Vision Board",
    values: card ? { ...card, src: card.src && card.src.startsWith("data:") ? "" : card.src } : { title: "", caption: "", src: "", art: "sea" },
    fields: [
      { name: "title", label: "Tiêu đề", full: true, required: true, maxlength: 100, placeholder: "Ví dụ: Biển xanh, lòng nhẹ" },
      { name: "caption", label: "Dòng mô tả ngắn", full: true, maxlength: 140, placeholder: "Điều bạn muốn nhớ khi nhìn ảnh này" },
      { name: "src", label: "Link ảnh (nếu không tải ảnh từ máy)", type: "url", full: true, maxlength: 1000, placeholder: "https://…" },
      { name: "upload", label: "Hoặc tải ảnh từ máy", type: "file", full: true },
      { name: "art", label: "Ảnh minh hoạ dự phòng", type: "select", options: [
        { value: "sea", label: "Biển & thuyền" }, { value: "music", label: "Âm nhạc" },
        { value: "sunrise", label: "Bình minh" }, { value: "garden", label: "Khu vườn" },
        { value: "journey", label: "Chuyến đi" }, { value: "desk", label: "Góc bình yên" }
      ] }
    ],
    async onSubmit(values) {
      if (!values.title.trim()) return "Hãy nhập tiêu đề thẻ.";
      let src = values.src.trim();
      if (!src && !pendingVisionFile && card && card.type === "image" && card.src && card.src.startsWith("data:")) src = card.src;
      if (pendingVisionFile) {
        try { src = await fileToResizedDataURL(pendingVisionFile); }
        catch { return "Không đọc được ảnh đã chọn. Hãy thử ảnh khác."; }
      }
      if (src && !/^(https?:\/\/|data:image\/)/i.test(src)) return "Link ảnh cần bắt đầu bằng http:// hoặc https://.";
      const data = { title: values.title.trim(), caption: values.caption.trim(), art: values.art,
        type: src ? "image" : "art", src };
      if (card) Object.assign(card, data); else state.visionCards.unshift({ id: uid(), ...data });
      if (!saveState()) return "Ảnh quá lớn cho bộ nhớ trình duyệt. Hãy chọn ảnh nhỏ hơn.";
      renderAll(); toast(card ? "Đã cập nhật thẻ Vision." : "Đã thêm ảnh vào Vision Board.");
    }
  });
}

function fileToResizedDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const max = 900;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function exportData() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `my-2027-backup-${dateKey()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast("Đã xuất file sao lưu JSON.");
}

async function importData(file) {
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    if (!parsed || typeof parsed !== "object" || !("profile" in parsed)) throw new Error("invalid");
    if (!confirm("Nhập dữ liệu sẽ thay thế toàn bộ dữ liệu hiện tại trong trình duyệt. Tiếp tục?")) return;
    state = normalizeState(parsed);
    dashboard.monthlyArea = state.areas[0]?.id || "career";
    saveState();
    renderAll();
    toast("Đã nhập dữ liệu sao lưu.");
  } catch {
    toast("File không hợp lệ. Hãy chọn file JSON đã xuất từ My 2027.");
  }
}

function confirmDelete(label, action) {
  if (confirm(`Xoá ${label}? Thao tác này không thể hoàn tác.`)) action();
}

document.addEventListener("click", (event) => {
  const nav = event.target.closest("[data-nav]");
  if (nav) { navigate(nav.dataset.nav); return; }
  const pomoMode = event.target.closest("[data-pomo-mode]");
  if (pomoMode) { setPomodoroMode(pomoMode.dataset.pomoMode); return; }
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const { action, id } = button.dataset;

  if (action === "set-theme") {
    state.theme = button.dataset.themeValue;
    saveState(); renderAll();
  } else if (action === "quick-add-task" || action === "add-task") {
    openTaskModal();
  } else if (action === "edit-task") {
    openTaskModal(state.tasks.find((t) => t.id === id));
  } else if (action === "delete-task") {
    const task = state.tasks.find((t) => t.id === id);
    confirmDelete(`công việc “${task?.title || ""}”`, () => {
      state.tasks = state.tasks.filter((t) => t.id !== id);
      saveState(); renderAll(); toast("Đã xoá công việc.");
    });
  } else if (action === "toggle-task") {
    const task = state.tasks.find((t) => t.id === id);
    if (!task) return;
    const done = task.status === "Hoàn thành";
    task.status = done ? "Chưa bắt đầu" : "Hoàn thành";
    task.completedAt = done ? "" : dateKey();
    saveState(); renderAll();
    const linkedGoal = state.goals.find((g) => g.id === task.goalId);
    if (linkedGoal) {
      const list = goalTasks(linkedGoal);
      toast(`“${linkedGoal.title}”: ${list.filter((t) => t.status === "Hoàn thành").length}/${list.length} việc · tiến độ ${goalProgress(linkedGoal)}%`);
    }
  } else if (action === "task-range") {
    filters.taskRange = button.dataset.range;
    renderAction();
  } else if (action === "add-goal") {
    openGoalModal();
  } else if (action === "edit-goal") {
    openGoalModal(state.goals.find((g) => g.id === id));
  } else if (action === "delete-goal") {
    const goal = state.goals.find((g) => g.id === id);
    confirmDelete(`mục tiêu “${goal?.title || ""}”`, () => {
      state.goals = state.goals.filter((g) => g.id !== id);
      state.tasks.forEach((t) => { if (t.goalId === id) t.goalId = ""; });
      saveState(); renderAll(); toast("Đã xoá mục tiêu.");
    });
  } else if (action === "add-habit") {
    openHabitModal();
  } else if (action === "edit-habit") {
    openHabitModal(state.habits.find((h) => h.id === id));
  } else if (action === "delete-habit") {
    const habit = state.habits.find((h) => h.id === id);
    confirmDelete(`thói quen “${habit?.name || ""}”`, () => {
      state.habits = state.habits.filter((h) => h.id !== id);
      saveState(); renderAll(); toast("Đã xoá thói quen.");
    });
  } else if (action === "toggle-habit") {
    const habit = state.habits.find((h) => h.id === id);
    if (!habit) return;
    const key = button.dataset.date;
    if (habit.checks[key]) delete habit.checks[key]; else habit.checks[key] = true;
    saveState(); renderAll();
  } else if (action === "add-vision") {
    openVisionModal();
  } else if (action === "edit-vision") {
    openVisionModal(state.visionCards.find((c) => c.id === id));
  } else if (action === "delete-vision") {
    const card = state.visionCards.find((c) => c.id === id);
    confirmDelete(`thẻ “${card?.title || ""}”`, () => {
      state.visionCards = state.visionCards.filter((c) => c.id !== id);
      saveState(); renderAll(); toast("Đã xoá thẻ Vision.");
    });
  } else if (action === "restore-vision") {
    if (confirm("Khôi phục 6 thẻ Vision mẫu? Các thẻ hiện tại sẽ bị thay thế.")) {
      state.visionCards = defaultVisionCards();
      saveState(); renderAll(); toast("Đã khôi phục ảnh Vision mẫu.");
    }
  } else if (action === "choose-vision-file") {
    $("#visionUpload").click();
  } else if (action === "set-mood") {
    const key = dateKey();
    if (state.moodByDate[key]?.mood === button.dataset.mood) delete state.moodByDate[key];
    else state.moodByDate[key] = { mood: button.dataset.mood };
    saveState(); renderHome();
  } else if (action === "pomo-toggle") {
    togglePomodoro();
  } else if (action === "pomo-reset") {
    setPomodoroMode(pomodoro.mode);
  } else if (action === "export-data") {
    exportData();
  } else if (action === "import-data") {
    $("#importFile").click();
  } else if (action === "reset-data") {
    if (confirm("Đặt lại toàn bộ dữ liệu mẫu? Dữ liệu hiện tại trong trình duyệt sẽ bị xoá.")) {
      const theme = state.theme;
      state = seedState();
      state.theme = theme;
      dashboard.monthlyArea = state.areas[0].id;
      dashboard.radarMonth = "current";
      saveState(); renderAll(); toast("Đã đặt lại dữ liệu mẫu.");
    }
  } else if (action === "close-modal") {
    closeModal();
  }
});

document.addEventListener("submit", async (event) => {
  if (event.target.id === "quickTaskForm") {
    event.preventDefault();
    const input = $("#quickTaskTitle");
    const title = input.value.trim();
    if (!title) { input.focus(); return; }
    state.tasks.unshift({ id: uid(), title, areaId: "growth", goalId: "", deadline: dateKey(), priority: "Trung bình", status: "Chưa bắt đầu", completedAt: "" });
    saveState(); renderAll(); toast("Đã thêm việc cho hôm nay.");
    return;
  }
  if (event.target.id === "visionForm") {
    event.preventDefault();
    const data = new FormData(event.target);
    state.profile.themeWord = String(data.get("themeWord") || "Breathe").trim() || "Breathe";
    state.profile.slogan = String(data.get("slogan") || "").trim();
    state.profile.dailyReminder = String(data.get("dailyReminder") || "").trim();
    state.profile.letter = String(data.get("letter") || "").trim();
    for (const q of ["q1", "q2", "q3", "q4"]) state.profile.quarterly[q] = String(data.get(q) || "").trim();
    saveState(); renderAll(); toast("Đã lưu Vision của bạn.");
    return;
  }
  if (event.target.id === "modalForm") {
    event.preventDefault();
    if (!modalState) return;
    const values = Object.fromEntries(new FormData(event.target).entries());
    const result = await modalState.onSubmit(values);
    if (typeof result === "string") modalError(result);
    else closeModal();
  }
});

document.addEventListener("input", (event) => {
  const el = event.target;
  if (el.id === "taskSearch") {
    filters.taskSearch = el.value;
    const pos = el.selectionStart;
    renderAction();
    const next = $("#taskSearch");
    next.focus();
    next.setSelectionRange(pos, pos);
  } else if (el.matches("[data-area-rating]")) {
    const area = state.areas.find((a) => a.id === el.dataset.areaRating);
    if (!area) return;
    area.rating = clamp(el.value, 0, 10);
    const score = $(`#area-score-${CSS.escape(area.id)}`);
    if (score) score.textContent = `${area.rating}/10`;
    saveState();
    renderHome(); renderDashboard();
  } else if (el.matches("[data-goal-progress]")) {
    const goal = state.goals.find((g) => g.id === el.dataset.goalProgress);
    if (!goal) return;
    goal.progress = clamp(el.value, 0, 100);
    saveState();
    renderHome(); renderDashboard();
    const card = el.closest(".goal-card");
    const bar = card?.querySelector(".progress > span");
    const label = card?.querySelector(".progress")?.previousElementSibling?.querySelector("strong");
    if (bar) bar.style.width = `${goal.progress}%`;
    if (label) label.textContent = `${goal.progress}%`;
  } else if (el.matches("[data-monthly-rating]")) {
    const area = state.areas.find((a) => a.id === dashboard.monthlyArea);
    if (!area) return;
    const month = Number(el.dataset.monthlyRating);
    area.monthly[month] = clamp(el.value, 0, 10);
    const output = $(`#month-out-${month}`);
    if (output) output.textContent = `${area.monthly[month]}/10`;
    saveState();
  } else if (el.name && modalState) {
    const output = $(`[data-range-output="${CSS.escape(el.name)}"]`);
    if (output) output.textContent = `${el.value}%`;
  }
});

document.addEventListener("change", (event) => {
  const el = event.target;
  if (el.id === "goalAreaFilter") { filters.goalArea = el.value; renderGoals(); }
  else if (el.id === "taskStatusFilter") { filters.taskStatus = el.value; renderAction(); }
  else if (el.id === "taskAreaFilter") { filters.taskArea = el.value; renderAction(); }
  else if (el.id === "radarMonth") { dashboard.radarMonth = el.value; renderDashboard(); }
  else if (el.id === "monthlyArea") { dashboard.monthlyArea = el.value; renderDashboard(); }
  else if (el.matches("[data-monthly-rating]")) { renderDashboard(); }
  else if (el.id === "importFile" && el.files[0]) { importData(el.files[0]); el.value = ""; }
  else if (el.id === "visionUpload" && el.files[0]) {
    pendingVisionFile = el.files[0];
    const label = $("#visionFileName");
    if (label) label.textContent = `Đã chọn: ${pendingVisionFile.name}`;
    el.value = "";
  }
});

$("#modalBackdrop").addEventListener("click", (event) => {
  if (event.target.id === "modalBackdrop") closeModal();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !$("#modalBackdrop").hidden) closeModal();
});

/* Gentle parallax on the hero collage */
document.addEventListener("pointermove", (event) => {
  const hero = event.target.closest?.(".hero");
  const collage = hero?.querySelector(".collage");
  if (!collage || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const rect = hero.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width - 0.5;
  const y = (event.clientY - rect.top) / rect.height - 0.5;
  collage.style.setProperty("--px", `${(x * 14).toFixed(1)}px`);
  collage.style.setProperty("--py", `${(y * 10).toFixed(1)}px`);
}, { passive: true });

saveState();
renderAll();
