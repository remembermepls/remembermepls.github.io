// 관리자 페이지 공통 잠금. 관리자 페이지의 <head>에서 불러온다.
// 비밀번호는 그대로 적지 않고 SHA-256 해시로만 비교한다. 한 번 맞히면 이 기기에서는 다시 묻지 않는다.
// 주의: 정적 사이트라 화면을 가리는 수준의 잠금이다. 소스를 볼 줄 아는 사람까지 막지는 못한다.
(function () {
  var HASH = "273c0e85521322ee14715be9ec32d67c8d7096e58b6d5f0bda11d7e12e623eaa";
  var KEY = "admin-gate-ok";
  try { if (localStorage.getItem(KEY) === HASH) return; } catch (e) {}

  var css = document.createElement("style");
  css.textContent =
    "html.gate-locked body>*:not(#adminGate){display:none!important}" +
    "#adminGate{position:fixed;inset:0;z-index:99999;display:grid;place-items:center;padding:16px;background:#1d1d1f;color:#f4f4f5;font-family:system-ui,-apple-system,'Apple SD Gothic Neo','Noto Sans KR',sans-serif}" +
    "#adminGate form{width:100%;max-width:340px;text-align:center}" +
    "#adminGate .ico{font-size:48px;line-height:1.2}" +
    "#adminGate h2{margin:6px 0 4px;font-size:22px;font-weight:900}" +
    "#adminGate p{margin:0 0 18px;color:#8d8d96;font-size:14px}" +
    "#adminGate input{width:100%;box-sizing:border-box;background:#252528;border:1px solid #34343a;border-radius:12px;padding:14px;font-size:22px;letter-spacing:.3em;text-align:center;color:inherit}" +
    "#adminGate input:focus{outline:2px solid #08fdd8;outline-offset:2px}" +
    "#adminGate button{width:100%;margin-top:10px;border:0;border-radius:999px;background:#fd2155;color:#fff;font-size:16px;font-weight:700;padding:13px;cursor:pointer}" +
    "#adminGate .err{min-height:22px;margin:10px 0 0;color:#fd2155;font-size:14px}" +
    "#adminGate a{display:inline-block;margin-top:14px;color:#8d8d96;font-size:13px}";
  document.head.appendChild(css);
  document.documentElement.classList.add("gate-locked");

  function sha256(text) {
    return crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)).then(function (buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function (b) { return b.toString(16).padStart(2, "0"); }).join("");
    });
  }

  function show() {
    var gate = document.createElement("div");
    gate.id = "adminGate";
    gate.innerHTML =
      '<form autocomplete="off"><div class="ico">🔒</div><h2>관리자 전용</h2><p>관리자 비밀번호를 입력하세요.</p>' +
      '<input type="password" inputmode="numeric" maxlength="32" aria-label="관리자 비밀번호" autofocus>' +
      '<button>들어가기</button><div class="err" aria-live="polite"></div><a href="/games/">← 게임 모음으로</a></form>';
    document.body.appendChild(gate);
    var input = gate.querySelector("input"), err = gate.querySelector(".err");
    input.focus();
    gate.querySelector("form").addEventListener("submit", function (e) {
      e.preventDefault();
      sha256("remembermepls-admin:" + input.value).then(function (h) {
        if (h !== HASH) { err.textContent = "비밀번호가 맞지 않아요."; input.value = ""; input.focus(); return; }
        try { localStorage.setItem(KEY, HASH); } catch (e2) {}
        document.documentElement.classList.remove("gate-locked");
        gate.remove(); css.remove();
      }, function () { err.textContent = "이 브라우저에서는 확인할 수 없어요."; });
    });
  }
  if (document.body) show(); else document.addEventListener("DOMContentLoaded", show);
})();
