const GITHUB_USERNAME = "jjerygirl-tech";
const THEME_STORAGE_KEY = "jihye-portfolio-theme";
const SYSTEM_THEME_QUERY = "(prefers-color-scheme: dark)";
const TYPEWRITER_CHARACTER_DELAY = 34;

const state = {
  theme: "light",
  themeMode: "system",
  menuOpen: false,
  scrollY: 0,
  projectsStatus: "idle",
  projects: [],
  projectLanguageFilter: "all",
  projectsErrorMessage: "",
  formErrors: { name: "", email: "", message: "" },
};

const selectors = {
  header: document.querySelector(".site-header"),
  menuButton: document.querySelector(".menu-toggle"),
  menu: document.querySelector(".nav-links"),
  themeButton: document.querySelector(".theme-toggle"),
  projectFilters: document.querySelector("#project-filters"),
  projectsStatus: document.querySelector("#projects-status"),
  projectGrid: document.querySelector("#project-grid"),
  form: document.querySelector(".contact-form"),
  formSuccess: document.querySelector("#form-success"),
  backToTop: document.querySelector(".back-to-top"),
};

function renderTheme() {
  document.documentElement.dataset.theme = state.theme;
  document.querySelector('meta[name="theme-color"]').content = state.theme === "dark" ? "#171915" : "#ffffff";
  selectors.themeButton.setAttribute("aria-pressed", String(state.theme === "dark"));
  selectors.themeButton.setAttribute(
    "aria-label",
    state.theme === "dark" ? "라이트 모드로 전환" : "다크 모드로 전환",
  );

  if (state.themeMode === "manual") {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, state.theme);
    } catch {
      // 저장이 제한된 브라우저에서는 현재 페이지의 테마만 바꿉니다.
    }
  }
}

function initTheme() {
  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    savedTheme = null;
  }

  if (savedTheme === "light" || savedTheme === "dark") {
    state.theme = savedTheme;
    state.themeMode = "manual";
  } else {
    const systemTheme = window.matchMedia(SYSTEM_THEME_QUERY);
    state.themeMode = "system";
    state.theme = systemTheme.matches ? "dark" : "light";
    systemTheme.addEventListener("change", (event) => {
      if (state.themeMode !== "system") return;
      state.theme = event.matches ? "dark" : "light";
      renderTheme();
    });
  }

  renderTheme();
}

function renderMenu() {
  selectors.menu.classList.toggle("is-open", state.menuOpen);
  selectors.menuButton.setAttribute("aria-expanded", String(state.menuOpen));
  selectors.menuButton.setAttribute("aria-label", state.menuOpen ? "메뉴 닫기" : "메뉴 열기");
}

function renderScrollUI() {
  selectors.header.classList.toggle("is-scrolled", state.scrollY >= 60);
  selectors.backToTop.hidden = state.scrollY < 300;
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return entities[character];
  });
}

async function typewriterLine(element, text) {
  for (const character of Array.from(text)) {
    element.textContent += character;
    await new Promise((resolve) => window.setTimeout(resolve, TYPEWRITER_CHARACTER_DELAY));
  }
}

function initTypewriter() {
  const lines = [...document.querySelectorAll("[data-typewriter]")];
  if (lines.length === 0 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const text = lines.map((line) => line.textContent.trim());
  lines.forEach((line) => { line.textContent = ""; });

  (async () => {
    await new Promise((resolve) => window.setTimeout(resolve, 420));
    for (let index = 0; index < lines.length; index += 1) {
      await typewriterLine(lines[index], text[index]);
    }
  })();
}

function hideProjectFilters() {
  selectors.projectFilters.hidden = true;
  selectors.projectFilters.innerHTML = "";
}

function renderProjectFilters() {
  const languages = [...new Set(state.projects.map((project) => project.language || "Learning"))]
    .sort((first, second) => first.localeCompare(second));

  if (state.projectLanguageFilter !== "all" && !languages.includes(state.projectLanguageFilter)) {
    state.projectLanguageFilter = "all";
  }

  const filters = [
    { value: "all", label: "전체" },
    ...languages.map((language) => ({ value: language, label: language })),
  ];

  selectors.projectFilters.innerHTML = filters.map(({ value, label }) => `
    <button class="project-filter" type="button" data-project-filter="${escapeHTML(value)}"
      aria-pressed="${String(state.projectLanguageFilter === value)}">${escapeHTML(label)}</button>`).join("");
  selectors.projectFilters.hidden = false;
}

function renderProjects() {
  selectors.projectsStatus.setAttribute("aria-busy", String(state.projectsStatus === "loading"));
  selectors.projectGrid.innerHTML = "";

  if (state.projectsStatus === "loading") {
    hideProjectFilters();
    selectors.projectsStatus.innerHTML = `
      <div class="loading-state"><span class="loader" aria-hidden="true"></span><p>프로젝트를 불러오는 중이에요</p></div>`;
    return;
  }

  if (state.projectsStatus === "error") {
    hideProjectFilters();
    selectors.projectsStatus.innerHTML = `
      <div class="status-message">
        <p>${escapeHTML(state.projectsErrorMessage)}</p>
        <button class="button button-secondary" id="retry-projects" type="button">다시 불러오기</button>
      </div>`;
    return;
  }

  if (state.projectsStatus === "empty") {
    hideProjectFilters();
    selectors.projectsStatus.innerHTML = '<div class="status-message"><p>아직 공개된 프로젝트가 없어요.</p></div>';
    return;
  }

  selectors.projectsStatus.innerHTML = "";
  renderProjectFilters();
  const visibleProjects = state.projects.filter((project) => {
    const language = project.language || "Learning";
    return state.projectLanguageFilter === "all" || language === state.projectLanguageFilter;
  });

  selectors.projectGrid.innerHTML = visibleProjects.map((project) => {
    const name = escapeHTML(project.name);
    const description = escapeHTML(project.description || "프로젝트 설명을 준비 중이에요.");
    const language = escapeHTML(project.language || "Learning");
    const createdAt = new Date(project.created_at).toLocaleDateString("ko-KR", { year: "numeric", month: "short" });
    const url = escapeHTML(project.html_url);

    return `
      <a class="project-card reveal is-visible" href="${url}" target="_blank" rel="noreferrer" aria-label="${name} GitHub 저장소 열기">
        <div class="project-card-top">
          <span class="project-language"><i class="language-dot" aria-hidden="true"></i>${language}</span>
          <span class="project-stars" aria-label="별 ${project.stargazers_count}개">☆ ${project.stargazers_count}</span>
        </div>
        <h3>${name}</h3>
        <p>${description}</p>
        <div class="project-card-bottom"><span>Started ${createdAt}</span><span>저장소 보기 ↗</span></div>
      </a>`;
  }).join("");
}

async function loadProjects() {
  state.projectsStatus = "loading";
  state.projectsErrorMessage = "";
  renderProjects();

  try {
    const response = await fetch(
      `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=created&direction=asc&per_page=100`,
      { headers: { Accept: "application/vnd.github+json" } },
    );
    if (!response.ok) {
      if (response.status === 403 || response.status === 429) {
        state.projectsErrorMessage = "GitHub API 요청 한도에 도달했거나 접근이 제한됐어요. 잠시 후 다시 시도해 주세요.";
      } else if (response.status >= 500) {
        state.projectsErrorMessage = "GitHub API 서버에 문제가 있어요. 잠시 후 다시 시도해 주세요.";
      } else {
        state.projectsErrorMessage = "GitHub에서 저장소 정보를 가져오지 못했어요. 계정과 공개 저장소를 확인해 주세요.";
      }
      throw new Error(`GitHub API returned ${response.status}`);
    }

    const repositories = await response.json();
    state.projects = repositories
      .filter((repository) => !repository.fork)
      .sort((first, second) => new Date(first.created_at) - new Date(second.created_at));
    state.projectsStatus = state.projects.length ? "success" : "empty";
  } catch (error) {
    if (!state.projectsErrorMessage) {
      state.projectsErrorMessage = error instanceof TypeError
        ? "네트워크 연결을 확인한 뒤 다시 시도해 주세요."
        : "GitHub 응답을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.";
    }
    state.projectsStatus = "error";
  }

  renderProjects();
}

function validateField(field) {
  const value = field.value.trim();
  if (!value) return "필수 입력 항목이에요.";
  if (field.type === "email" && !field.validity.valid) return "이메일 형식을 확인해 주세요.";
  return "";
}

function renderFormErrors() {
  Object.entries(state.formErrors).forEach(([name, message]) => {
    const field = selectors.form.elements.namedItem(name);
    const error = document.querySelector(`#${name}-error`);
    error.textContent = message;
    field.setAttribute("aria-invalid", String(Boolean(message)));
  });
}

function handleFormInput(event) {
  const field = event.target;
  if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement)) return;
  if (!Object.hasOwn(state.formErrors, field.name)) return;

  state.formErrors[field.name] = validateField(field);
  renderFormErrors();
  selectors.formSuccess.hidden = true;
  selectors.formSuccess.classList.remove("is-error");
}

function emailJsConfig() {
  const config = {
    serviceId: selectors.form.dataset.emailjsServiceId?.trim() ?? "",
    templateId: selectors.form.dataset.emailjsTemplateId?.trim() ?? "",
    publicKey: selectors.form.dataset.emailjsPublicKey?.trim() ?? "",
  };
  const isConfigured = Object.values(config).every(Boolean);
  return isConfigured
    ? { config, error: "" }
    : { config: null, error: "EmailJS 설정이 아직 연결되지 않았어요. Service ID, Template ID, Public Key를 설정한 뒤 다시 보내주세요." };
}

function showFormStatus(message, isError = false) {
  selectors.formSuccess.textContent = message;
  selectors.formSuccess.classList.toggle("is-error", isError);
  selectors.formSuccess.hidden = false;
}

async function handleFormSubmit(event) {
  event.preventDefault();
  selectors.formSuccess.hidden = true;
  selectors.formSuccess.classList.remove("is-error");
  Object.keys(state.formErrors).forEach((name) => {
    state.formErrors[name] = validateField(selectors.form.elements.namedItem(name));
  });
  renderFormErrors();

  if (Object.values(state.formErrors).some(Boolean)) {
    selectors.form.querySelector('[aria-invalid="true"]')?.focus();
    return;
  }

  const { config, error } = emailJsConfig();
  if (error) {
    showFormStatus(error, true);
    return;
  }

  const submitButton = selectors.form.querySelector(".form-submit");
  submitButton.disabled = true;
  selectors.form.setAttribute("aria-busy", "true");
  showFormStatus("메시지를 보내는 중이에요.");

  try {
    const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        service_id: config.serviceId,
        template_id: config.templateId,
        user_id: config.publicKey,
        template_params: {
          name: selectors.form.elements.namedItem("name").value.trim(),
          email: selectors.form.elements.namedItem("email").value.trim(),
          subject: "홈페이지에 새 문의가 도착했습니다",
          message: selectors.form.elements.namedItem("message").value.trim(),
        },
      }),
    });
    const responseText = (await response.text()).trim();

    if (!response.ok) {
      throw new Error(responseText || `전송에 실패했어요. (${response.status})`);
    }

    selectors.form.reset();
    Object.keys(state.formErrors).forEach((name) => { state.formErrors[name] = ""; });
    renderFormErrors();
    showFormStatus("메시지를 보냈어요. 연락 주셔서 감사합니다.");
  } catch (sendError) {
    const message = sendError instanceof TypeError
      ? "네트워크 연결을 확인한 뒤 다시 시도해 주세요."
      : sendError.message || "메시지를 보내지 못했어요. 잠시 후 다시 시도해 주세요.";
    showFormStatus(message, true);
  } finally {
    submitButton.disabled = false;
    selectors.form.removeAttribute("aria-busy");
  }
}

function initReveal() {
  const revealItems = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });

  revealItems.forEach((item) => observer.observe(item));
}

function init() {
  initTheme();
  renderMenu();
  renderScrollUI();
  document.querySelector("#current-year").textContent = new Date().getFullYear();

  selectors.themeButton.addEventListener("click", () => {
    state.theme = state.theme === "light" ? "dark" : "light";
    state.themeMode = "manual";
    renderTheme();
  });

  selectors.menuButton.addEventListener("click", () => {
    state.menuOpen = !state.menuOpen;
    renderMenu();
  });

  selectors.menu.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      state.menuOpen = false;
      renderMenu();
    }
  });

  window.addEventListener("scroll", () => {
    state.scrollY = window.scrollY;
    renderScrollUI();
  }, { passive: true });

  selectors.backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  selectors.projectsStatus.addEventListener("click", (event) => {
    if (event.target.closest("#retry-projects")) loadProjects();
  });

  selectors.projectFilters.addEventListener("click", (event) => {
    const filterButton = event.target.closest("[data-project-filter]");
    if (!filterButton) return;

    state.projectLanguageFilter = filterButton.dataset.projectFilter;
    renderProjects();
  });

  selectors.form.addEventListener("input", handleFormInput);
  selectors.form.addEventListener("submit", handleFormSubmit);

  initReveal();
  initTypewriter();
  loadProjects();
}

init();
