// PlayRoom 앱 공통 스크립트. 모든 게임 페이지의 <head>에서 defer로 불러온다.
// 1) 서비스 워커를 등록해 홈 화면에 설치할 수 있게 하고,
// 2) 설치한 앱으로 열었을 때(주소창·뒤로 가기 버튼이 없을 때) 게임 헤더에 홈 버튼을 붙이고,
// 3) [data-install] 버튼으로 앱 설치를 돕는다. 아이폰·아이패드는 설치 방법을 안내한다.
(function () {
  var root = document.documentElement;
  var standalone =
    (window.matchMedia && matchMedia("(display-mode: standalone)").matches) ||
    navigator.standalone === true;
  if (standalone) root.classList.add("pr-app");

  if ("serviceWorker" in navigator) {
    addEventListener("load", function () {
      navigator.serviceWorker.register("/sw.js").catch(function () {});
    });
  }

  var ua = navigator.userAgent;
  var isIOS = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var deferred = null;

  var css = document.createElement("style");
  css.textContent =
    "html.pr-app [data-web-only]{display:none!important}" +
    "[data-install][hidden]{display:none!important}" +
    ".pr-home{display:inline-grid;place-items:center;width:32px;height:32px;margin-right:10px;border-radius:50%;border:1px solid #34343a;background:#252528;color:#f4f4f5!important;vertical-align:middle;text-decoration:none!important;position:relative;top:-2px;flex:none}" +
    ".pr-home:hover{border-color:#08fdd8;color:#08fdd8!important}" +
    ".pr-home svg{width:17px;height:17px}" +
    ".pr-home.pr-float{position:fixed;left:max(12px,env(safe-area-inset-left));bottom:max(12px,env(safe-area-inset-bottom));top:auto;z-index:9000;width:44px;height:44px;margin:0;box-shadow:0 4px 16px rgba(0,0,0,.4)}" +
    ".pr-sheet{position:fixed;inset:0;z-index:99990;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.55);padding:12px;font-family:system-ui,-apple-system,'Apple SD Gothic Neo','Noto Sans KR',sans-serif}" +
    ".pr-sheet>div{width:100%;max-width:420px;background:#252528;color:#f4f4f5;border:1px solid #34343a;border-radius:22px;padding:22px 20px calc(18px + env(safe-area-inset-bottom));line-height:1.6;animation:prUp .22s ease-out}" +
    "@keyframes prUp{from{transform:translateY(24px);opacity:0}}" +
    ".pr-sheet h2{margin:0 0 12px;font-size:19px;font-weight:900}" +
    ".pr-sheet ol{margin:0 0 16px;padding-left:22px;color:#c9c9cf;font-size:15px}" +
    ".pr-sheet li{margin:6px 0}" +
    ".pr-sheet b{color:#f4f4f5}" +
    ".pr-sheet button{width:100%;border:0;border-radius:999px;background:#fd2155;color:#fff;font-family:inherit;font-weight:700;font-size:16px;padding:13px;cursor:pointer}";
  document.head.appendChild(css);

  var HOME_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9v11h14V9"/><path d="M10 20v-6h4v6"/></svg>';

  function canInstall() {
    return !standalone && (deferred !== null || isIOS);
  }

  function refresh() {
    var els = document.querySelectorAll("[data-install]");
    for (var i = 0; i < els.length; i++) els[i].hidden = !canInstall();
  }

  function iosHelp() {
    var sheet = document.createElement("div");
    sheet.className = "pr-sheet";
    sheet.setAttribute("role", "dialog");
    sheet.setAttribute("aria-modal", "true");
    sheet.innerHTML =
      "<div><h2>📲 홈 화면에 PlayRoom 추가하기</h2><ol>" +
      "<li>Safari 아래(아이패드는 위)의 <b>공유 버튼</b> <span aria-hidden=\"true\">⬆️</span> 을 눌러요.</li>" +
      "<li>목록을 내려 <b>홈 화면에 추가</b>를 골라요.</li>" +
      "<li>오른쪽 위 <b>추가</b>를 누르면 끝! 홈 화면의 PlayRoom 아이콘으로 열어요.</li>" +
      "</ol><button type=\"button\">알겠어요</button></div>";
    function close() { sheet.remove(); }
    sheet.addEventListener("click", function (e) {
      if (e.target === sheet || e.target.tagName === "BUTTON") close();
    });
    document.body.appendChild(sheet);
    sheet.querySelector("button").focus();
  }

  addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferred = e;
    refresh();
  });
  addEventListener("appinstalled", function () {
    deferred = null;
    refresh();
  });

  document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest("[data-install]");
    if (!btn) return;
    e.preventDefault();
    if (deferred) {
      var p = deferred;
      deferred = null;
      p.prompt();
      p.userChoice.finally(refresh);
    } else if (isIOS) {
      iosHelp();
    }
  });

  function addHomeButton() {
    var path = location.pathname;
    if (path === "/games/" || path === "/games/index.html" || path.indexOf("/app/") === 0) return;
    var a = document.createElement("a");
    a.className = "pr-home";
    a.href = "/games/";
    a.setAttribute("aria-label", "게임 목록으로");
    a.title = "게임 목록으로";
    a.innerHTML = HOME_SVG;
    var h1 = document.querySelector("body > header h1");
    if (h1) {
      h1.insertBefore(a, h1.firstChild);
    } else {
      a.classList.add("pr-float");
      document.body.appendChild(a);
    }
  }

  function ready() {
    refresh();
    if (!standalone) return;
    addHomeButton();
    // 앱 안에서는 포트폴리오(/) 대신 게임 목록으로 돌아가게 한다
    var links = document.querySelectorAll("a[href]");
    for (var i = 0; i < links.length; i++) {
      var u = new URL(links[i].href, location.href);
      if (u.origin === location.origin && (u.pathname === "/" || u.pathname === "/index.html") && !links[i].hasAttribute("data-web-only")) {
        links[i].href = "/games/";
      }
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready);
  else ready();
})();
