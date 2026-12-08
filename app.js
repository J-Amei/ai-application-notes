(() => {
  "use strict";

  const STORAGE_KEY = "ai-notes-platform-v1";
  const DRAFT_KEY = "ai-notes-platform-draft-v3";
  const APP_VERSION = 3;
  const STATUS_LABELS = {
    learning: "继续补充",
    review: "需要验证",
    mastered: "已经完整"
  };

  const MODULES = {
    ai: {
      label: "AI 工具教程",
      short: "AI 教程",
      icon: "ai",
      color: "#6d8dff",
      soft: "rgba(109, 141, 255, 0.14)",
      description: "从基础知识、入门操作，到进阶工作流与自动化。",
      skeleton: `
        <h2>工具与基础知识</h2>
        <p>记录工具名称、底层模型、主要用途、能力边界，以及使用前需要理解的基础概念。</p>
        <ul>
          <li>适合做什么：</li>
          <li>不适合做什么：</li>
          <li>关键概念：Token、上下文、提示词、工具调用</li>
        </ul>
        <h2>入门使用</h2>
        <ol>
          <li>如何访问或注册：</li>
          <li>第一次使用时选择哪个入口：</li>
          <li>完成第一个任务的具体步骤：</li>
          <li>如何判断结果是否可用：</li>
        </ol>
        <h2>进阶使用</h2>
        <p>记录稳定的提示词结构、上下文组织方式、参数设置和可复用工作流。</p>
        <blockquote>写下工具从“能用”到“好用”的关键设置，以及哪些任务值得交给它。</blockquote>
        <h2>常见问题与避坑</h2>
        <p>记录错误、限制、失败案例和解决办法，方便下一次直接复用。</p>
      `
    },
    github: {
      label: "GitHub 指南",
      short: "GitHub",
      icon: "github",
      color: "#43efcf",
      soft: "rgba(67, 239, 207, 0.1)",
      description: "理解 GitHub 核心知识，掌握仓库操作和团队协作流程。",
      skeleton: `
        <h2>基础知识</h2>
        <ul>
          <li><strong>Repository：</strong>保存项目文件、历史和协作信息。</li>
          <li><strong>Commit：</strong>一次带说明的文件版本记录。</li>
          <li><strong>Branch：</strong>从主线分出的独立开发空间。</li>
          <li><strong>Pull Request：</strong>请求把分支修改合并进目标分支。</li>
        </ul>
        <h2>入门操作</h2>
        <ol>
          <li>创建账号并配置个人信息。</li>
          <li>新建仓库并选择是否需要 README。</li>
          <li>在网页端创建文件并提交第一个 Commit。</li>
        </ol>
        <h2>本地与远程仓库</h2>
        <pre><code>git clone https://github.com/user/repo.git
cd repo
git status
git log --oneline</code></pre>
        <h2>团队协作流程</h2>
        <pre><code>git switch -c feature/change
git add .
git commit -m "feat: describe change"
git push -u origin feature/change</code></pre>
        <p>随后在 GitHub 创建 Pull Request，说明修改内容、测试结果和需要审核的地方。</p>
        <h2>进阶使用</h2>
        <p>记录 Issue、Projects、Actions、Pages、Release、冲突解决和代码审查等实践。</p>
        <h2>操作检查清单</h2>
        <ul><li>提交前检查 git status</li><li>提交信息说明原因</li><li>合并前处理冲突与审查</li></ul>
      `
    },
    case: {
      label: "实战案例",
      short: "案例",
      icon: "briefcase",
      color: "#ff8563",
      soft: "rgba(255, 133, 99, 0.11)",
      description: "记录项目背景、方案过程、真实结果和复盘结论。",
      skeleton: `
        <h2>项目背景</h2>
        <p>说明业务场景、目标用户、已有资源，以及为什么需要使用 AI 或自动化。</p>
        <h2>问题与目标</h2>
        <ul><li>核心问题：</li><li>期望结果：</li><li>衡量指标：</li></ul>
        <h2>解决方案</h2>
        <p>描述整体方案、使用的工具、关键流程，以及选择这个方案的原因。</p>
        <h2>实施过程</h2>
        <ol><li>准备数据与上下文：</li><li>搭建提示词或工作流：</li><li>测试、发现问题并迭代：</li></ol>
        <h2>结果与数据</h2>
        <p>记录实际产出、效率变化、成本和质量，并注明数据来源。</p>
        <h2>复盘总结</h2>
        <blockquote>哪些方法有效？哪里失败？如果重做一次，会改变什么？</blockquote>
      `
    }
  };

  const LEGACY_DEMO_IDS = new Set([
    "note-transformer",
    "note-prompt",
    "note-rag",
    "note-learning",
    "note-agent",
    "note-multimodal",
    "note-evaluation"
  ]);

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const now = () => new Date().toISOString();
  const uid = (prefix = "note") => window.crypto?.randomUUID
    ? `${prefix}-${window.crypto.randomUUID()}`
    : `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;

  function makeDate(daysAgo = 0, hoursAgo = 0) {
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);
    date.setHours(date.getHours() - hoursAgo);
    return date.toISOString();
  }

  function createDefaultState() {
    return {
      version: APP_VERSION,
      profile: { name: "学习者" },
      preferences: { theme: "dark", currentView: "dashboard" },
      notes: [
        {
          id: "ai-first-workflow",
          module: "ai",
          title: "AI 工具入门：从第一个任务到稳定工作流",
          tags: ["入门", "Prompt", "上下文"],
          status: "mastered",
          favorite: true,
          pinned: true,
          createdAt: makeDate(8),
          updatedAt: makeDate(0, 2),
          content: `
            <h2>工具与基础知识</h2>
            <p>开始使用一款 AI 工具前，先理解它擅长处理什么、结果可能在哪里出错，以及哪些内容不能直接交给它处理。</p>
            <ul>
              <li><strong>上下文：</strong>模型在当前对话中能够参考的信息。</li>
              <li><strong>提示词：</strong>你对任务、背景、约束和输出格式的说明。</li>
              <li><strong>能力边界：</strong>事实核验、长文档、实时信息与隐私仍需人工判断。</li>
            </ul>
            <h2>入门使用</h2>
            <ol>
              <li>先选择一个具体、低风险的真实任务，例如整理会议记录。</li>
              <li>把目标、背景和输出格式一次说清楚。</li>
              <li>检查结果，指出错误，再让模型局部修改。</li>
              <li>把有效的提示词和上下文结构保存下来。</li>
            </ol>
            <h2>进阶使用</h2>
            <p>稳定的工作流通常不是一句“万能提示词”，而是<strong>输入规范 → 上下文整理 → 任务拆分 → 结果校验</strong>的组合。</p>
            <pre><code>目标：把课程录音整理成复习笔记
输入：章节结构、原始转写、重点关注内容
约束：保留例子，删除口语重复，标记不确定信息
输出：知识清单、术语表、待验证问题</code></pre>
            <blockquote>真正值得复用的是一个可解释的流程，而不是偶然得到的一次好结果。</blockquote>
          `
        },
        {
          id: "ai-foundation",
          module: "ai",
          title: "大模型基础知识：Token、上下文与工具调用",
          tags: ["基础知识", "Token", "工具调用"],
          status: "review",
          favorite: false,
          pinned: false,
          createdAt: makeDate(5),
          updatedAt: makeDate(1),
          content: `
            <h2>Token 与上下文</h2>
            <p>模型读取的不是完整句子，而是被切分后的 Token。上下文窗口决定一次任务中最多能携带多少文本、对话和工具结果。</p>
            <h2>为什么上下文质量重要</h2>
            <ul><li>信息越相关，模型越容易抓住重点。</li><li>无关内容过多会稀释任务要求。</li><li>复杂任务适合拆分成多个可控步骤。</li></ul>
            <h2>工具调用是什么</h2>
            <p>当模型需要搜索、读取文件或执行计算时，它可以请求调用外部工具，再根据工具结果继续完成任务。</p>
            <h2>入门学习顺序</h2>
            <ol><li>先学会清楚描述任务。</li><li>再学习提供和组织上下文。</li><li>最后理解知识库、工具调用与自动化。</li></ol>
          `
        },
        {
          id: "github-start",
          module: "github",
          title: "GitHub 入门：仓库、提交与分支",
          tags: ["GitHub", "Git", "入门"],
          status: "learning",
          favorite: true,
          pinned: true,
          createdAt: makeDate(10),
          updatedAt: makeDate(0, 6),
          content: `
            <h2>基础知识</h2>
            <p>GitHub 是托管 Git 仓库、管理版本和协作的工具。学习时先分清 Git 与 GitHub：Git 负责版本记录，GitHub 提供远程托管与协作界面。</p>
            <ul>
              <li><strong>Repository：</strong>一个项目仓库。</li>
              <li><strong>Commit：</strong>一次文件修改记录。</li>
              <li><strong>Branch：</strong>独立开发分支。</li>
              <li><strong>Pull Request：</strong>请求审查并合并修改。</li>
            </ul>
            <h2>入门操作</h2>
            <ol>
              <li>创建 GitHub 账号并设置用户名。</li>
              <li>新建仓库，添加 README。</li>
              <li>在网页端编辑 README，填写提交信息并 Commit。</li>
            </ol>
            <h2>本地连接远程仓库</h2>
            <pre><code>git clone https://github.com/username/repository.git
cd repository
git status</code></pre>
            <blockquote>在执行命令前先确认当前目录和分支；git status 是最安全的检查入口。</blockquote>
          `
        },
        {
          id: "github-pr",
          module: "github",
          title: "Pull Request 完整协作流程",
          tags: ["GitHub", "Pull Request", "团队协作"],
          status: "mastered",
          favorite: false,
          pinned: false,
          createdAt: makeDate(7),
          updatedAt: makeDate(2),
          content: `
            <h2>标准流程</h2>
            <pre><code>git pull --rebase
git switch -c feature/update-notes
git add .
git commit -m "docs: add AI workflow notes"
git push -u origin feature/update-notes</code></pre>
            <h2>在 GitHub 创建 Pull Request</h2>
            <ol>
              <li>选择源分支和目标分支。</li>
              <li>写清修改目的、主要变化和测试方式。</li>
              <li>根据评论继续提交修改。</li>
              <li>审核通过后合并。</li>
            </ol>
            <h2>进阶建议</h2>
            <p>保持 Pull Request 小而聚焦；提交信息说明“为什么改”；冲突解决后重新检查测试和最终差异。</p>
          `
        },
        {
          id: "case-course-assistant",
          module: "case",
          title: "实战案例：用 AI 整理 200 页课程资料",
          tags: ["案例", "课程笔记", "RAG"],
          status: "mastered",
          favorite: true,
          pinned: false,
          createdAt: makeDate(12),
          updatedAt: makeDate(3),
          content: `
            <h2>项目背景</h2>
            <p>课程资料包含 PDF、课堂录音转写和几十个零散网页。需要把它们整理成可检索、可复习的知识库。</p>
            <h2>问题与目标</h2>
            <ul><li>资料分散，查找成本高。</li><li>需要保留章节关系和引用来源。</li><li>目标是把复习准备时间缩短一半。</li></ul>
            <h2>解决方案</h2>
            <p>先用统一目录结构整理文档，再按章节切分文本，生成摘要与关键词。对关键问题保留来源链接，最后人工校对高频主题。</p>
            <h2>实施过程</h2>
            <ol><li>统一文件命名和章节编号。</li><li>用 AI 提取术语、结论和待验证问题。</li><li>按模块建立索引，并人工修正错误。</li></ol>
            <h2>结果与数据</h2>
            <p>资料检索从平均数分钟缩短到几十秒；高频概念可以在一页索引中定位。数据来自个人使用记录，仍需继续验证。</p>
            <h2>复盘</h2>
            <blockquote>最有效的不是一次性总结，而是稳定的文件结构、可追溯来源和人工校对。</blockquote>
          `
        },
        {
          id: "case-github-docs",
          module: "case",
          title: "实战案例：搭建 GitHub 文档协作流程",
          tags: ["案例", "GitHub", "文档协作"],
          status: "review",
          favorite: false,
          pinned: false,
          createdAt: makeDate(4),
          updatedAt: makeDate(4),
          content: `
            <h2>项目背景</h2>
            <p>小团队需要在同一个知识库中维护学习资料，希望每次修改都可追踪、可回退，并能互相评审。</p>
            <h2>问题与目标</h2>
            <ul><li>多人修改容易覆盖内容。</li><li>需要明确审核与发布流程。</li><li>目标是一周内完成协作规范并投入使用。</li></ul>
            <h2>解决方案</h2>
            <p>用 GitHub 仓库管理 Markdown 文档，采用主分支保护、功能分支和 Pull Request 审核。Issue 用来记录缺漏和修改建议。</p>
            <h2>实施过程</h2>
            <ol><li>建立目录与提交信息规范。</li><li>设置 Pull Request 模板。</li><li>完成一次真实文档修改演练。</li></ol>
            <h2>结果与数据</h2>
            <p>所有修改都有记录，出现问题时可以回退到历史版本。审核过程中也统一了术语和文档格式。</p>
            <h2>复盘</h2>
            <blockquote>工具本身不会自动带来协作，真正起作用的是清晰的目录、提交规范和审核责任。</blockquote>
          `
        }
      ],
      createdAt: now()
    };
  }

  function inferModule(note) {
    if (MODULES[note?.module]) return note.module;
    if (note?.templateType === "github") return "github";
    if (note?.templateType === "case") return "case";
    const text = `${note?.title || ""} ${(note?.tags || []).join(" ")}`;
    if (/GitHub|Git|仓库|提交|分支|Pull Request|PR/i.test(text)) return "github";
    if (/案例|实战|项目|复盘|落地/i.test(text)) return "case";
    return "ai";
  }

  function isLegacyDemoData(data) {
    if (!data || Number(data.version) >= 3 || !Array.isArray(data.notes)) return false;
    return data.notes.length === 7 && data.notes.every((note) => LEGACY_DEMO_IDS.has(note.id));
  }

  function normalizeState(data) {
    if (!data || !Array.isArray(data.notes)) throw new Error("备份文件格式不正确");
    const notes = data.notes
      .filter((note) => note && note.title)
      .map((note) => ({
        id: note.id || uid(),
        module: inferModule(note),
        title: String(note.title),
        tags: Array.isArray(note.tags) ? note.tags.map(String).slice(0, 8) : [],
        status: ["learning", "review", "mastered"].includes(note.status) ? note.status : "learning",
        favorite: Boolean(note.favorite),
        pinned: Boolean(note.pinned),
        createdAt: note.createdAt || now(),
        updatedAt: note.updatedAt || note.createdAt || now(),
        content: sanitizeHtml(note.content || "<p></p>")
      }));
    return {
      version: APP_VERSION,
      profile: { name: String(data.profile?.name || "学习者").slice(0, 20) },
      preferences: {
        theme: data.preferences?.theme === "light" ? "light" : "dark",
        currentView: ["dashboard", "notes", "favorites"].includes(data.preferences?.currentView)
          ? data.preferences.currentView
          : "dashboard"
      },
      notes,
      createdAt: data.createdAt || now()
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const initial = createDefaultState();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
        return initial;
      }
      const parsed = JSON.parse(raw);
      let next;
      if (isLegacyDemoData(parsed)) {
        next = createDefaultState();
        next.profile.name = parsed.profile?.name || next.profile.name;
        next.preferences.theme = parsed.preferences?.theme === "light" ? "light" : "dark";
      } else {
        next = normalizeState(parsed);
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    } catch (error) {
      console.warn("无法加载笔记，已恢复初始内容。", error);
      return createDefaultState();
    }
  }

  let state = loadState();
  const initialParams = new URLSearchParams(location.search);
  const requestedView = initialParams.get("view");
  const requestedModule = initialParams.get("module");
  let currentView = ["dashboard", "notes", "favorites"].includes(requestedView)
    ? requestedView
    : state.preferences.currentView || "dashboard";
  let noteFilter = {
    query: "",
    module: ["ai", "github", "case"].includes(requestedModule) ? requestedModule : "all",
    status: "all",
    sort: "updated",
    layout: "grid"
  };
  let activeReaderId = null;
  let editingId = null;
  let currentEditorModule = "ai";
  let editorHasUserContent = false;
  let draftTimer = null;
  let pendingConfirm = null;
  let pendingImport = null;
  let commandEntries = [];
  let commandSelection = 0;

  function saveState() {
    state.preferences.currentView = currentView;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      updateStorageIndicator();
      return true;
    } catch (error) {
      showToast("保存失败，请先导出备份");
      console.error(error);
      return false;
    }
  }

  function escapeHtml(value = "") {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function sanitizeHtml(html = "") {
    const template = document.createElement("template");
    template.innerHTML = String(html);
    template.content.querySelectorAll("script,style,iframe,object,embed,link,meta,form,input,button").forEach((node) => node.remove());
    template.content.querySelectorAll("*").forEach((node) => {
      Array.from(node.attributes).forEach((attr) => {
        const name = attr.name.toLowerCase();
        const value = attr.value.trim().toLowerCase();
        if (name.startsWith("on") || ((name === "href" || name === "src") && value.startsWith("javascript:"))) {
          node.removeAttribute(attr.name);
        }
      });
    });
    return template.innerHTML;
  }

  function stripHtml(html = "") {
    const template = document.createElement("template");
    template.innerHTML = String(html)
      .replace(/<\/(p|h[1-6]|li|blockquote|pre|div|tr)>/gi, "$& ")
      .replace(/<br\s*\/?>/gi, " ");
    return (template.content.textContent || "").replace(/\s+/g, " ").trim();
  }

  function truncate(text = "", max = 110) {
    return text.length > max ? `${text.slice(0, max).trim()}…` : text;
  }

  function formatRelative(dateString) {
    const date = new Date(dateString);
    const diff = Date.now() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (minutes < 1) return "刚刚";
    if (minutes < 60) return `${minutes} 分钟前`;
    if (hours < 24) return `${hours} 小时前`;
    if (days < 7) return `${days} 天前`;
    return date.toLocaleDateString("zh-CN", { month: "short", day: "numeric" });
  }

  function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString("zh-CN", {
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  }

  function getModule(type) {
    return MODULES[type] || MODULES.ai;
  }

  function getNote(id) {
    return state.notes.find((note) => note.id === id) || null;
  }

  function noteReadTime(note) {
    return Math.max(1, Math.ceil(stripHtml(note.content).length / 350));
  }

  function svgIcon(name) {
    return `<svg class="icon" aria-hidden="true"><use href="#i-${name}"></use></svg>`;
  }

  function moduleBadge(type) {
    const module = getModule(type);
    return `<span class="module-badge" style="--note-color:${module.color};--note-soft:${module.soft}">${svgIcon(module.icon)}${module.label}</span>`;
  }

  function showToast(message) {
    const region = $("#toastRegion");
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = `<span class="toast-icon">${svgIcon("check")}</span><span>${escapeHtml(message)}</span>`;
    region.appendChild(toast);
    window.setTimeout(() => {
      toast.classList.add("is-leaving");
      window.setTimeout(() => toast.remove(), 240);
    }, 2600);
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch (error) {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      textarea.remove();
    }
    showToast("命令已复制");
  }

  function applyTheme() {
    document.documentElement.dataset.theme = state.preferences.theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = state.preferences.theme === "light" ? "#edf1f7" : "#060912";
  }

  function toggleTheme() {
    state.preferences.theme = state.preferences.theme === "dark" ? "light" : "dark";
    applyTheme();
    saveState();
  }

  function updateProfileUI() {
    const name = state.profile.name || "学习者";
    const initial = name.slice(0, 1);
    $("#profileName").textContent = name;
    $("#profileAvatar").textContent = initial;
    $("#topAvatar").textContent = initial;
  }

  function updateStorageIndicator() {
    const bytes = new Blob([JSON.stringify(state)]).size;
    const percent = Math.max(3, Math.min(100, (bytes / (4.5 * 1024 * 1024)) * 100));
    const fill = $("#storageFill");
    if (fill) fill.style.width = `${percent}%`;
  }

  function renderShell() {
    $("#allNotesCount").textContent = state.notes.length;
    $("#favoriteCount").textContent = state.notes.filter((note) => note.favorite).length;
    updateProfileUI();
    updateStorageIndicator();
    updateViewUI();
  }

  function greeting() {
    const hour = new Date().getHours();
    if (hour < 6) return "夜深了";
    if (hour < 11) return "早上好";
    if (hour < 14) return "中午好";
    if (hour < 18) return "下午好";
    return "晚上好";
  }

  function renderDashboard() {
    const recent = [...state.notes].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    $("#greeting").textContent = greeting();
    $("#todayLabel").textContent = new Date().toLocaleDateString("zh-CN", {
      month: "2-digit",
      day: "2-digit",
      weekday: "short"
    });
    Object.keys(MODULES).forEach((type) => {
      const count = moduleNoteCount(type);
      $$(`[data-module-count="${type}"]`).forEach((element) => {
        element.textContent = count;
      });
    });
    $("#recentNotes").innerHTML = recent.slice(0, 5).map((note) => {
      const module = getModule(note.module);
      return `
        <div class="recent-item" data-note-id="${escapeHtml(note.id)}" tabindex="0" role="button">
          <span class="recent-icon" style="--item-color:${module.color}">${svgIcon(module.icon)}</span>
          <span class="recent-copy">
            <strong>${escapeHtml(note.title)}</strong>
            <span>${module.label} · ${truncate(stripHtml(note.content), 55)}</span>
          </span>
          <span class="recent-side">${svgIcon("clock")}${formatRelative(note.updatedAt)}</span>
        </div>
      `;
    }).join("");
  }

  function noteCardHtml(note) {
    const module = getModule(note.module);
    return `
      <article class="note-card ${note.pinned ? "is-pinned" : ""}" data-note-id="${escapeHtml(note.id)}" tabindex="0" role="button" style="--note-color:${module.color};--note-soft:${module.soft}">
        <div class="note-card-top">
          ${moduleBadge(note.module)}
          ${note.pinned ? `<span class="pin-badge">${svgIcon("pin")}置顶</span>` : ""}
          <button class="card-star ${note.favorite ? "is-favorite" : ""}" data-star-note="${escapeHtml(note.id)}" aria-label="${note.favorite ? "取消收藏" : "收藏笔记"}">${svgIcon("star")}</button>
        </div>
        <h3>${escapeHtml(note.title)}</h3>
        <p class="note-excerpt">${escapeHtml(truncate(stripHtml(note.content) || "这是一篇尚未填写正文的笔记。", 130))}</p>
        <div class="note-tags">${note.tags.slice(0, 4).map((tag) => `<span class="note-tag">#${escapeHtml(tag)}</span>`).join("")}</div>
        <footer class="note-card-footer">
          <span>${svgIcon("clock")}${noteReadTime(note)} 分钟</span>
          <span>${formatRelative(note.updatedAt)}</span>
          <span class="status-badge ${note.status}">${STATUS_LABELS[note.status]}</span>
        </footer>
      </article>
    `;
  }

  function moduleNoteCount(type) {
    return state.notes.filter((note) => note.module === type).length + (type === "case" ? 1 : 0);
  }

  function playableCaseCardHtml() {
    return `
      <article class="note-card playable-case-note" style="--note-color:#ff8563;--note-soft:rgba(255,133,99,.13)">
        <div class="note-card-top">
          ${moduleBadge("case")}
          <span class="playable-pill"><i></i> 可玩案例</span>
        </div>
        <div class="playable-case-thumb" aria-hidden="true">
          <span class="thumb-grid"></span>
          <span class="thumb-tag">LIVE / 01</span>
          <svg viewBox="0 0 96 120">
            <path d="M44 2h8l4 12 7 7v31l20 12v11L63 67v18l13 9v7L48 95 20 101v-7l13-9V67L14 75V64l20-12V21l7-7L44 2Z" fill="#d9ff70" stroke="#17283a" stroke-width="4" stroke-linejoin="round"/>
            <path d="M37 28h22v25H37z" fill="#ff7146" stroke="#17283a" stroke-width="4"/>
            <path d="M37 39h22M48 5v19M34 77h8M54 77h8M39 86h18" fill="none" stroke="#17283a" stroke-width="4"/>
          </svg>
        </div>
        <h3>像素航线：打开浏览器就能玩的飞机游戏</h3>
        <p class="note-excerpt">移动、射击、计分与本机最高分都已接入。支持键盘和手机触屏，无需安装或登录。</p>
        <div class="note-tags"><span class="note-tag">#Canvas</span><span class="note-tag">#JavaScript</span><span class="note-tag">#可玩作品</span></div>
        <footer class="note-card-footer playable-case-footer">
          <span>${svgIcon("bolt")}打开即玩</span>
          <span>电脑 / 手机</span>
          <a class="playable-card-action" href="./pixel-plane.html" target="_blank" rel="noopener">开始游戏 ${svgIcon("arrow")}</a>
        </footer>
      </article>
    `;
  }

  function sortNotes(notes) {
    return [...notes].sort((a, b) => {
      if (a.pinned !== b.pinned) return Number(b.pinned) - Number(a.pinned);
      if (noteFilter.sort === "title") return a.title.localeCompare(b.title, "zh-CN");
      if (noteFilter.sort === "created") return new Date(b.createdAt) - new Date(a.createdAt);
      return new Date(b.updatedAt) - new Date(a.updatedAt);
    });
  }

  function renderNotes() {
    const query = noteFilter.query.trim().toLowerCase();
    const filtered = state.notes.filter((note) => {
      const module = getModule(note.module);
      const searchable = [note.title, module.label, ...note.tags, stripHtml(note.content)].join(" ").toLowerCase();
      return (!query || searchable.includes(query))
        && (noteFilter.module === "all" || note.module === noteFilter.module)
        && (noteFilter.status === "all" || note.status === noteFilter.status);
    });
    const sorted = sortNotes(filtered);
    const playableSearchText = "像素航线 飞机游戏 canvas javascript 可玩案例 实战案例 网页游戏";
    const showPlayableCase = (noteFilter.module === "all" || noteFilter.module === "case")
      && (noteFilter.status === "all" || noteFilter.status === "mastered")
      && (!query || playableSearchText.includes(query));
    const resultCount = sorted.length + (showPlayableCase ? 1 : 0);
    const grid = $("#noteGrid");
    grid.classList.toggle("list-layout", noteFilter.layout === "list");
    grid.innerHTML = `${showPlayableCase ? playableCaseCardHtml() : ""}${sorted.map(noteCardHtml).join("")}`;
    $("#notesEmpty").hidden = resultCount > 0;
    $("#notesResultText").textContent = `共 ${resultCount} 篇笔记`;
    $("#clearFilters").hidden = !query && noteFilter.module === "all" && noteFilter.status === "all";
    $("#moduleCountAll").textContent = state.notes.length + 1;
    $$("[data-module-count]").forEach((element) => {
      const filterButton = element.closest("[data-module-filter]");
      if (filterButton) element.textContent = moduleNoteCount(filterButton.dataset.moduleFilter);
    });
    $$("[data-module-filter]").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.moduleFilter === noteFilter.module);
    });
  }

  function renderFavorites() {
    const favorites = sortNotes(state.notes.filter((note) => note.favorite));
    $("#favoriteGrid").innerHTML = favorites.map(noteCardHtml).join("");
    $("#favoritesEmpty").hidden = favorites.length > 0;
    $("#favoriteTotal").textContent = favorites.length;
  }

  function renderAll() {
    applyTheme();
    renderShell();
    renderDashboard();
    renderNotes();
    renderFavorites();
  }

  function updateViewUI() {
    $$("[data-view-panel]").forEach((panel) => {
      panel.classList.toggle("is-active", panel.dataset.viewPanel === currentView);
    });
    $$(".nav-item[data-view]").forEach((item) => {
      item.classList.toggle("is-active", item.dataset.view === currentView);
    });
    const titles = {
      dashboard: ["工作台", "人工智能应用笔记"],
      notes: ["内容档案", "人工智能应用笔记"],
      favorites: ["重点收藏", "人工智能应用笔记"]
    };
    document.title = `${titles[currentView][0]} · ${titles[currentView][1]}`;
  }

  function navigate(view) {
    if (!["dashboard", "notes", "favorites"].includes(view)) return;
    currentView = view;
    state.preferences.currentView = view;
    updateViewUI();
    closeSidebar();
    saveState();
    if (view === "dashboard") renderDashboard();
    if (view === "notes") renderNotes();
    if (view === "favorites") renderFavorites();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openModal(modal) {
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
  }

  function closeModal(modal) {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    if (!$$(".modal-layer.is-open").length) document.body.classList.remove("modal-open");
  }

  function openReader(id) {
    const note = getNote(id);
    if (!note) return;
    activeReaderId = id;
    const module = getModule(note.module);
    $("#readerMeta").innerHTML = `${moduleBadge(note.module)}<span>${noteReadTime(note)} 分钟阅读</span>`;
    $("#readerTitle").textContent = note.title;
    $("#readerTags").innerHTML = note.tags.map((tag) => `<span class="note-tag">#${escapeHtml(tag)}</span>`).join("");
    $("#readerContent").innerHTML = sanitizeHtml(note.content);
    $("#readerUpdated").textContent = formatDate(note.updatedAt);
    const favorite = $("#readerFavorite");
    favorite.classList.toggle("is-favorite", note.favorite);
    favorite.setAttribute("aria-label", note.favorite ? "取消收藏" : "收藏笔记");
    openModal($("#readerModal"));
    $("#readerModal .reader-scroll").scrollTop = 0;
    $("#readerModal .reader-modal").style.setProperty("--module-color", module.color);
  }

  function closeReader() {
    closeModal($("#readerModal"));
    activeReaderId = null;
  }

  function updateEditorModuleUI() {
    const module = getModule(currentEditorModule);
    $$("[data-module-type]").forEach((button) => {
      const item = getModule(button.dataset.moduleType);
      button.classList.toggle("is-active", button.dataset.moduleType === currentEditorModule);
      button.style.setProperty("--module-color", item.color);
      button.style.setProperty("--module-soft", item.soft);
    });
    const hint = $("#moduleHint");
    hint.style.setProperty("--module-color", module.color);
    hint.style.setProperty("--module-soft", module.soft);
    hint.innerHTML = `<strong>${escapeHtml(module.label)}</strong><p>${escapeHtml(module.description)}</p>`;
  }

  function switchEditorModule(type) {
    if (!MODULES[type] || type === currentEditorModule) return;
    currentEditorModule = type;
    updateEditorModuleUI();
    if (!editorHasUserContent) {
      $("#editorContent").innerHTML = getModule(type).skeleton;
      $("#editorTitle").placeholder = `给这篇${getModule(type).short}笔记一个标题…`;
      updateEditorCount();
      window.clearTimeout(draftTimer);
      draftTimer = window.setTimeout(saveDraft, 500);
    } else {
      showToast(`已切换为${getModule(type).label}，正文保持不变`);
    }
  }

  function openEditor(id = null, requestedModule = "ai") {
    editingId = id;
    const note = id ? getNote(id) : null;
    const draft = !id ? readDraft() : null;
    currentEditorModule = note?.module || draft?.module || (MODULES[requestedModule] ? requestedModule : "ai");
    editorHasUserContent = Boolean(note || draft);
    $("#editorModalTitle").textContent = note ? "编辑笔记" : "新建笔记";
    $("#editorTitle").value = note?.title || draft?.title || "";
    $("#editorTitle").placeholder = `给这篇${getModule(currentEditorModule).short}笔记一个标题…`;
    $("#editorContent").innerHTML = sanitizeHtml(note?.content || draft?.content || getModule(currentEditorModule).skeleton);
    $("#editorTags").value = note?.tags?.join(", ") || draft?.tags || "";
    $("#editorStatus").value = note?.status || "learning";
    $("#editorFavorite").checked = Boolean(note?.favorite);
    $("#editorPinned").checked = Boolean(note?.pinned);
    $("#saveStatus").innerHTML = `<i></i>${draft ? "已恢复上次草稿" : "编辑中自动保存草稿"}`;
    updateEditorModuleUI();
    updateEditorCount();
    openModal($("#editorModal"));
    window.setTimeout(() => $("#editorTitle").focus(), 100);
    if (draft) showToast("已恢复上次未保存的草稿");
  }

  function closeEditor() {
    closeModal($("#editorModal"));
    editingId = null;
    window.clearTimeout(draftTimer);
  }

  function updateEditorCount() {
    const length = $("#editorContent").innerText.trim().length;
    $("#editorWordCount").textContent = `${length} 字`;
    $("#editorReadTime").textContent = `约 ${Math.max(1, Math.ceil(length / 350))} 分钟阅读`;
  }

  function saveDraft() {
    if (!$("#editorModal").classList.contains("is-open")) return;
    const draft = {
      title: $("#editorTitle").value.trim(),
      content: sanitizeHtml($("#editorContent").innerHTML),
      tags: $("#editorTags").value.trim(),
      module: currentEditorModule
    };
    if (!draft.title && !stripHtml(draft.content)) return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
      $("#saveStatus").innerHTML = "<i></i>草稿已暂存";
    } catch (error) {
      console.warn("草稿暂存失败", error);
    }
  }

  function readDraft() {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      return null;
    }
  }

  function clearDraft() {
    localStorage.removeItem(DRAFT_KEY);
  }

  function saveNote() {
    const title = $("#editorTitle").value.trim();
    if (!title) {
      showToast("请先填写笔记标题");
      $("#editorTitle").focus();
      return;
    }
    const tags = $("#editorTags").value
      .split(/[,，;；]+/)
      .map((tag) => tag.trim().replace(/^#/, ""))
      .filter(Boolean)
      .slice(0, 8);
    const existing = editingId ? getNote(editingId) : null;
    const data = {
      title,
      content: sanitizeHtml($("#editorContent").innerHTML),
      module: currentEditorModule,
      tags,
      status: $("#editorStatus").value,
      favorite: $("#editorFavorite").checked,
      pinned: $("#editorPinned").checked,
      updatedAt: now()
    };
    if (existing) {
      Object.assign(existing, data);
    } else {
      state.notes.unshift({
        id: uid(),
        ...data,
        createdAt: now()
      });
    }
    saveState();
    clearDraft();
    closeEditor();
    renderAll();
    showToast(existing ? "笔记已更新" : "新笔记已保存");
  }

  function toggleFavorite(id) {
    const note = getNote(id);
    if (!note) return;
    note.favorite = !note.favorite;
    note.updatedAt = now();
    saveState();
    renderShell();
    renderDashboard();
    renderNotes();
    renderFavorites();
    if (activeReaderId === id) $("#readerFavorite").classList.toggle("is-favorite", note.favorite);
    showToast(note.favorite ? "已加入重点收藏" : "已取消收藏");
  }

  function requestDeleteNote() {
    const note = getNote(activeReaderId);
    if (!note) return;
    pendingConfirm = { type: "note", id: note.id };
    $("#confirmTitle").textContent = "删除这篇笔记？";
    $("#confirmMessage").textContent = `“${note.title}”删除后无法恢复。`;
    $("[data-action='confirm-delete']").textContent = "确认删除";
    openModal($("#confirmModal"));
  }

  function deleteConfirmed() {
    if (!pendingConfirm) return;
    closeModal($("#confirmModal"));
    if (pendingConfirm.type === "note") {
      state.notes = state.notes.filter((note) => note.id !== pendingConfirm.id);
      closeReader();
      saveState();
      renderAll();
      showToast("笔记已删除");
    } else if (pendingConfirm.type === "reset") {
      state = createDefaultState();
      currentView = "dashboard";
      noteFilter = { query: "", module: "all", status: "all", sort: "updated", layout: "grid" };
      saveState();
      renderAll();
      closeSettings();
      showToast("已恢复三模块示例内容");
    } else if (pendingConfirm.type === "import" && pendingImport) {
      state = pendingImport;
      pendingImport = null;
      currentView = "notes";
      saveState();
      renderAll();
      closeSettings();
      showToast("备份导入成功");
    }
    pendingConfirm = null;
  }

  function openSettings() {
    $("#settingsName").value = state.profile.name;
    openModal($("#settingsModal"));
  }

  function closeSettings() {
    closeModal($("#settingsModal"));
  }

  function saveSettings() {
    state.profile.name = ($("#settingsName").value.trim() || "学习者").slice(0, 20);
    saveState();
    updateProfileUI();
    closeSettings();
    showToast("设置已保存");
  }

  function requestReset() {
    pendingConfirm = { type: "reset" };
    $("#confirmTitle").textContent = "恢复三个模块的示例内容？";
    $("#confirmMessage").textContent = "当前全部笔记都会被替换，建议先导出备份。";
    $("[data-action='confirm-delete']").textContent = "确认恢复";
    openModal($("#confirmModal"));
  }

  function exportData() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `人工智能应用笔记-备份-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast("备份文件已导出");
  }

  function requestImport() {
    $("#importInput").value = "";
    $("#importInput").click();
  }

  function handleImport(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        if (/\.json$/i.test(file.name)) {
          const imported = normalizeState(JSON.parse(String(reader.result)));
          pendingImport = imported;
          pendingConfirm = { type: "import" };
          $("#confirmTitle").textContent = "导入这份备份？";
          $("#confirmMessage").textContent = `备份包含 ${imported.notes.length} 篇笔记，导入会替换当前数据。`;
          $("[data-action='confirm-delete']").textContent = "确认导入";
          openModal($("#confirmModal"));
        } else {
          const title = file.name.replace(/\.(md|markdown|txt)$/i, "");
          const html = String(reader.result).split(/\r?\n/).map((line) => {
            if (/^###\s/.test(line)) return `<h3>${escapeHtml(line.replace(/^###\s+/, ""))}</h3>`;
            if (/^##?\s/.test(line)) return `<h2>${escapeHtml(line.replace(/^##?\s+/, ""))}</h2>`;
            if (/^[-*]\s/.test(line)) return `<p>• ${escapeHtml(line.replace(/^[-*]\s+/, ""))}</p>`;
            return line.trim() ? `<p>${escapeHtml(line)}</p>` : "";
          }).join("");
          state.notes.unshift({
            id: uid(),
            module: inferModule({ title, tags: ["导入"] }),
            title: title || "导入的 AI 应用笔记",
            tags: ["导入"],
            status: "learning",
            favorite: false,
            pinned: false,
            createdAt: now(),
            updatedAt: now(),
            content: html || "<p></p>"
          });
          saveState();
          renderAll();
          navigate("notes");
          showToast("Markdown 已导入");
        }
      } catch (error) {
        showToast(error.message || "无法读取这个文件");
      }
    };
    reader.readAsText(file, "utf-8");
  }

  function openSidebar() {
    $("#sidebar").classList.add("is-open");
    document.body.classList.add("sidebar-open");
  }

  function closeSidebar() {
    $("#sidebar").classList.remove("is-open");
    document.body.classList.remove("sidebar-open");
  }

  function toggleSidebar() {
    if ($("#sidebar").classList.contains("is-open")) closeSidebar();
    else openSidebar();
  }

  function filterByModule(type) {
    noteFilter.module = MODULES[type] ? type : "all";
    navigate("notes");
    renderNotes();
  }

  function openCommandPalette(initialQuery = "") {
    $("#commandPalette").classList.add("is-open");
    $("#commandPalette").setAttribute("aria-hidden", "false");
    $("#commandInput").value = initialQuery;
    commandSelection = 0;
    renderCommandResults(initialQuery);
    window.setTimeout(() => $("#commandInput").focus(), 50);
  }

  function closeCommandPalette() {
    $("#commandPalette").classList.remove("is-open");
    $("#commandPalette").setAttribute("aria-hidden", "true");
  }

  function renderCommandResults(query = "") {
    const normalized = query.trim().toLowerCase();
    const commands = [
      { type: "new", value: "ai", title: "新建 AI 工具教程", subtitle: "基础、入门与进阶", icon: "ai", shortcut: "1" },
      { type: "new", value: "github", title: "新建 GitHub 笔记", subtitle: "知识、操作与协作流程", icon: "github", shortcut: "2" },
      { type: "new", value: "case", title: "新建实战案例", subtitle: "背景、过程、结果与复盘", icon: "briefcase", shortcut: "3" },
      { type: "view", value: "dashboard", title: "返回工作台", subtitle: "查看三个核心模块", icon: "grid" },
      { type: "export", title: "导出全部笔记", subtitle: "下载 JSON 备份", icon: "download" }
    ].filter((item) => !normalized || `${item.title} ${item.subtitle}`.toLowerCase().includes(normalized));
    const noteMatches = state.notes
      .filter((note) => !normalized || `${note.title} ${note.tags.join(" ")} ${getModule(note.module).label}`.toLowerCase().includes(normalized))
      .slice(0, normalized ? 6 : 4)
      .map((note) => ({
        type: "note",
        value: note.id,
        title: note.title,
        subtitle: `${getModule(note.module).label} · ${formatRelative(note.updatedAt)}`,
        icon: getModule(note.module).icon
      }));
    commandEntries = [...commands, ...noteMatches];
    if (commandSelection >= commandEntries.length) commandSelection = Math.max(0, commandEntries.length - 1);
    let html = "";
    if (commands.length) {
      html += `<p class="command-group-label">快捷操作</p>${commands.map((item, index) => commandItemHtml(item, index)).join("")}`;
    }
    if (noteMatches.length) {
      html += `<p class="command-group-label">笔记</p>${noteMatches.map((item, index) => commandItemHtml(item, commands.length + index)).join("")}`;
    }
    $("#commandResults").innerHTML = html || `<p class="small-empty">没有匹配结果，试试更短的关键词。</p>`;
  }

  function commandItemHtml(item, index) {
    return `
      <button class="command-item ${index === commandSelection ? "is-selected" : ""}" data-command-index="${index}">
        <span class="command-item-icon">${svgIcon(item.icon)}</span>
        <div><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.subtitle)}</small></div>
        ${item.shortcut ? `<kbd>${item.shortcut}</kbd>` : ""}
      </button>
    `;
  }

  function runCommand(index) {
    const item = commandEntries[index];
    if (!item) return;
    closeCommandPalette();
    if (item.type === "new") openEditor(null, item.value);
    if (item.type === "view") navigate(item.value);
    if (item.type === "export") exportData();
    if (item.type === "note") openReader(item.value);
  }

  function moveCommandSelection(direction) {
    if (!commandEntries.length) return;
    commandSelection = (commandSelection + direction + commandEntries.length) % commandEntries.length;
    renderCommandResults($("#commandInput").value);
    $(`.command-item[data-command-index="${commandSelection}"]`)?.scrollIntoView({ block: "nearest" });
  }

  function handleGlobalSearch(value) {
    noteFilter.query = value;
    noteFilter.module = "all";
    noteFilter.status = "all";
    if (currentView !== "notes") navigate("notes");
    else renderNotes();
    $("#noteSearch").value = value;
  }

  function handleDocumentClick(event) {
    const viewLink = event.target.closest("[data-view-link]");
    if (viewLink) {
      navigate(viewLink.dataset.viewLink);
      return;
    }

    const moduleView = event.target.closest("[data-module-view]");
    if (moduleView) {
      filterByModule(moduleView.dataset.moduleView);
      return;
    }

    const moduleFilter = event.target.closest("[data-module-filter]");
    if (moduleFilter) {
      noteFilter.module = moduleFilter.dataset.moduleFilter;
      renderNotes();
      return;
    }

    const moduleType = event.target.closest("[data-module-type]");
    if (moduleType) {
      switchEditorModule(moduleType.dataset.moduleType);
      return;
    }

    const navItem = event.target.closest("[data-view]");
    if (navItem) {
      noteFilter.query = "";
      $("#globalSearch").value = "";
      $("#noteSearch").value = "";
      navigate(navItem.dataset.view);
      return;
    }

    const star = event.target.closest("[data-star-note]");
    if (star) {
      event.stopPropagation();
      toggleFavorite(star.dataset.starNote);
      return;
    }

    const noteCard = event.target.closest("[data-note-id]");
    if (noteCard) {
      openReader(noteCard.dataset.noteId);
      return;
    }

    const commandItem = event.target.closest("[data-command-index]");
    if (commandItem) {
      runCommand(Number(commandItem.dataset.commandIndex));
      return;
    }

    const copyButton = event.target.closest("[data-copy]");
    if (copyButton) {
      copyText(copyButton.dataset.copy);
      return;
    }

    const actionElement = event.target.closest("[data-action]");
    if (!actionElement) return;
    const action = actionElement.dataset.action;

    if (action === "new-note") openEditor(null, noteFilter.module !== "all" ? noteFilter.module : "ai");
    if (action === "create-module") openEditor(null, actionElement.dataset.module);
    if (action === "toggle-sidebar") toggleSidebar();
    if (action === "toggle-theme") toggleTheme();
    if (action === "open-settings") openSettings();
    if (action === "close-settings") closeSettings();
    if (action === "save-settings") saveSettings();
    if (action === "export-data") exportData();
    if (action === "import-data") requestImport();
    if (action === "reset-data") requestReset();
    if (action === "close-reader") closeReader();
    if (action === "reader-edit") {
      const id = activeReaderId;
      closeReader();
      openEditor(id);
    }
    if (action === "reader-favorite" && activeReaderId) toggleFavorite(activeReaderId);
    if (action === "reader-delete") requestDeleteNote();
    if (action === "close-editor") closeEditor();
    if (action === "save-note") saveNote();
    if (action === "insert-divider") {
      document.execCommand("insertHTML", false, "<hr><p><br></p>");
      $("#editorContent").focus();
    }
    if (action === "cancel-confirm") {
      pendingConfirm = null;
      pendingImport = null;
      closeModal($("#confirmModal"));
    }
    if (action === "confirm-delete") deleteConfirmed();
  }

  function bindEvents() {
    document.addEventListener("click", handleDocumentClick);

    $("#globalSearch").addEventListener("input", (event) => {
      const value = event.target.value;
      window.clearTimeout(handleGlobalSearch.timer);
      handleGlobalSearch.timer = window.setTimeout(() => {
        if (value.trim()) handleGlobalSearch(value);
        else if (currentView === "notes") {
          noteFilter.query = "";
          renderNotes();
        }
      }, 240);
    });

    $("#noteSearch").addEventListener("input", (event) => {
      noteFilter.query = event.target.value;
      $("#globalSearch").value = event.target.value;
      renderNotes();
    });
    $("#statusFilter").addEventListener("change", (event) => {
      noteFilter.status = event.target.value;
      renderNotes();
    });
    $("#sortFilter").addEventListener("change", (event) => {
      noteFilter.sort = event.target.value;
      renderNotes();
    });
    $$("[data-note-layout]").forEach((button) => {
      button.addEventListener("click", () => {
        noteFilter.layout = button.dataset.noteLayout;
        $$("[data-note-layout]").forEach((item) => item.classList.toggle("is-active", item === button));
        renderNotes();
      });
    });
    $("#clearFilters").addEventListener("click", () => {
      noteFilter = { ...noteFilter, query: "", module: "all", status: "all" };
      $("#globalSearch").value = "";
      $("#noteSearch").value = "";
      $("#statusFilter").value = "all";
      renderNotes();
    });

    $("#editorTitle").addEventListener("input", updateEditorCount);
    $("#editorContent").addEventListener("input", () => {
      editorHasUserContent = true;
      updateEditorCount();
      window.clearTimeout(draftTimer);
      draftTimer = window.setTimeout(saveDraft, 700);
    });
    $("#editorTags").addEventListener("change", saveDraft);

    $$(".editor-toolbar button[data-command]").forEach((button) => {
      button.addEventListener("mousedown", (event) => {
        event.preventDefault();
        document.execCommand(button.dataset.command, false, button.dataset.value || null);
        $("#editorContent").focus();
      });
    });
    $("#headingSelect").addEventListener("change", (event) => {
      document.execCommand("formatBlock", false, event.target.value);
      $("#editorContent").focus();
      event.target.value = "p";
    });

    $("#importInput").addEventListener("change", handleImport);
    $("#commandInput").addEventListener("input", (event) => {
      commandSelection = 0;
      renderCommandResults(event.target.value);
    });
    $("#commandInput").addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        moveCommandSelection(1);
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        moveCommandSelection(-1);
      }
      if (event.key === "Enter") {
        event.preventDefault();
        runCommand(commandSelection);
      }
    });
    $("#commandPalette").addEventListener("click", (event) => {
      if (event.target === $("#commandPalette")) closeCommandPalette();
    });

    ["readerModal", "editorModal", "settingsModal", "confirmModal"].forEach((id) => {
      const modal = $(`#${id}`);
      modal.addEventListener("click", (event) => {
        if (event.target !== modal) return;
        if (id === "confirmModal") {
          pendingConfirm = null;
          pendingImport = null;
        }
        closeModal(modal);
      });
    });

    document.addEventListener("keydown", (event) => {
      const target = event.target;
      const isTyping = target.matches?.("input, textarea, select, [contenteditable='true']");
      if (event.key === "Escape") {
        if ($("#commandPalette").classList.contains("is-open")) closeCommandPalette();
        else {
          const modal = $$(".modal-layer.is-open").at(-1);
          if (modal) {
            if (modal.id === "confirmModal") {
              pendingConfirm = null;
              pendingImport = null;
            }
            closeModal(modal);
          }
          closeSidebar();
        }
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        openCommandPalette();
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s" && $("#editorModal").classList.contains("is-open")) {
        event.preventDefault();
        saveNote();
      }
      if (!isTyping && event.key.toLowerCase() === "n") {
        event.preventDefault();
        openEditor(null, "ai");
      }
      if (!isTyping && ["1", "2", "3"].includes(event.key)) {
        event.preventDefault();
        openEditor(null, { "1": "ai", "2": "github", "3": "case" }[event.key]);
      }
      if (!isTyping && event.key === "/") {
        event.preventDefault();
        openCommandPalette();
      }
      if (event.key === "Enter" && !isTyping) {
        const card = target.closest?.("[data-note-id]");
        if (card) openReader(card.dataset.noteId);
      }
    });
  }

  function init() {
    bindEvents();
    renderAll();
    if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js").catch(() => {});
      });
    }
  }

  init();
})();
