"""Build portfolio.html (A4 print layout) from the site's index.html data."""
import base64, datetime, json, os, re, sys, html

src, out = sys.argv[1], sys.argv[2]
s = open(src, encoding="utf-8").read()

def arr(name):
    m = re.search(r"const %s=(\[.*?\n\]);" % name, s, re.S)
    return json.loads(m.group(1))

VULNS = arr("VULNS")
BOUNTY = arr("BOUNTY")
SKILLS = arr("SKILLS")
# Career bullets come from the page too, so the site and the PDF cannot drift apart.
CAREER = json.loads(re.search(r"const CAREER=\[.*?items:(\[.*?\]),\n", s, re.S).group(1))
SITE = "remembermepls.github.io"
e = html.escape

_t = datetime.date.today()
_n = (_t.year - 2023) * 12 + (_t.month - 10)
TENURE = " ".join(x for x in (f"{_n // 12}년" if _n // 12 else "", f"{_n % 12}개월" if _n % 12 else "") if x)

CERTS = [
    ("CISA", "국제공인정보시스템감사사 (ISACA)", "2026.09.10"),
    ("NCP", "NAVER Cloud Platform Certified Professional", "2024.03.01"),
    ("AWS-SCS", "AWS Certified Security – Specialty", "2024.02.17"),
    ("AWS-SAA", "AWS Certified Solutions Architect – Associate", "2023.10.05"),
    ("CPPG", "개인정보관리사", "2023.09.13"),
    ("정보보안기사", "국가기술자격", "2023.05.25"),
    ("정보처리기사", "국가기술자격", "2019.08.16"),
]
AWARD = "「2026년 제8회 TS 보안 허점을 찾아라!」"
NC, NK = len(VULNS), len(BOUNTY)

def kv(rows):
    return '<table class="kv">' + "".join(f"<tr><th>{e(a)}</th><td>{e(b)}</td></tr>" for a, b in rows) + "</table>"

def bullets(items):
    return '<ul>' + "".join(f"<li>{e(i)}</li>" for i in items) + "</ul>"

def shot(name, caption):
    """Embed a screenshot from work/img, so the HTML can be printed from any folder."""
    p = os.path.join(os.path.dirname(os.path.abspath(src)), "work", "img", name)
    data = base64.b64encode(open(p, "rb").read()).decode()
    return f'<figure><img src="data:image/webp;base64,{data}" alt=""><figcaption>{e(caption)}</figcaption></figure>'

def project(no, slug, title, period, target, tech, does, result, extra=""):
    url = f"{SITE}/work/{slug}.html"
    return f'''<div class="proj"><h3><span class="no">{no}</span>{e(title)}<span class="when">{e(period)}</span></h3>
{kv([("대상", target), ("기술", tech)])}
{bullets(does)}
{extra}<p class="result">{e(result)}</p>
<p class="more"><a href="https://{url}">자세히 보기 → {url}</a></p></div>'''

dots = {"상": '<span class="on">●●●</span> 상', "중": '<span class="on">●●</span><span class="off">○</span> 중'}

sev = lambda x: "Critical" if float(x)>=9 else "High" if float(x)>=7 else "Medium" if float(x)>=4 else "Low"
# The PDF shows only a few highlights; the full lists stay on the site.
top_cve = sorted(VULNS, key=lambda v: -float(v[4]))[:3]
KVE_PICKS = ["KVE-2025-2300", "KVE-2025-1027", "KVE-2024-1947"]
top_kve = [b for k in KVE_PICKS for b in BOUNTY if b[1] == k]

# Non-breaking space, so "< 5.0.0" is never split across lines.
keep_ver = lambda p: p.replace("< ", "<\u00a0").replace("≤ ", "≤\u00a0")

cve_rows = "".join(
    f"<tr><td class='id nw'><a href='https://www.cve.org/CVERecord?id={i}'>{i}</a></td><td>{e(keep_ver(p))}</td><td>{e(t)}</td><td class='nw'>{sc} {sev(sc)}</td><td class='nw'>{d}</td></tr>"
    for d, i, p, t, sc, w in top_cve)
kve_rows = "".join(
    f"<tr><td class='id nw'>{c}</td><td>{e(t)}</td><td class='nw'>CWE-{w}</td><td class='nw'>{d}</td></tr>"
    for d, c, t, w in top_kve)

def rest(items, top, label, order):
    left = [label(x) for x in items if x not in top]
    parts = " · ".join(f"{k} {left.count(k)}건" for k in order if left.count(k))
    return f'<p class="rest"><b>외 {len(left)}건</b><span>{parts}</span></p>'

cve_rest = rest(VULNS, top_cve, lambda v: sev(v[4]), ["Critical", "High", "Medium", "Low"])
kve_rest = rest(BOUNTY, top_kve, lambda b: {79: "XSS", 89: "SQL Injection"}.get(b[3], "기타"), ["SQL Injection", "XSS", "기타"])

doc = f'''<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>강민석 포트폴리오</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Noto+Sans+KR:wght@400;500;700&family=Space+Grotesk:wght@500;700&display=swap">
<style>
@page{{size:A4;margin:16mm 17mm 18mm}}
:root{{--ink:#15171a;--accent:#2f7a12;--tint:#f1f6ec;--line:#e0e1dc;--muted:#666b70}}
*{{box-sizing:border-box}}
body{{margin:0;font-family:"Noto Sans KR","Noto Sans CJK KR","Malgun Gothic",sans-serif;font-size:9.6pt;line-height:1.7;color:#2b2f33;word-break:keep-all;overflow-wrap:anywhere}}
a{{color:inherit;text-decoration:none}}
.new{{break-before:page}}
h1,h2,h3{{color:var(--ink)}}
h2{{font-size:18pt;font-weight:700;letter-spacing:-.02em;margin:0 0 16px;padding-bottom:10px;border-bottom:1px solid var(--ink);break-after:avoid}}
h2 .n,.eyebrow,.no,.when,.steps small,.id,.contact b{{font-family:"IBM Plex Mono","Noto Sans KR","Noto Sans CJK KR",monospace}}
h2 .n{{color:var(--accent);font-size:9.5pt;font-weight:500;margin-right:12px;vertical-align:middle}}
h3{{font-size:11.5pt;margin:20px 0 8px;break-after:avoid}}
h3 .no{{color:var(--accent);font-size:9pt;font-weight:500;margin-right:10px}}
h3 .when{{float:right;color:var(--muted);font-size:8.6pt;font-weight:400}}
h4{{font-size:9.6pt;color:var(--ink);margin:20px 0 6px;break-after:avoid}}
p{{margin:0 0 8px}}
ul{{margin:0;padding-left:15px}} li{{margin:3px 0}} li::marker{{color:var(--accent)}}
table{{width:100%;border-collapse:collapse}}
.kv th{{width:18%;text-align:left;font-weight:500;color:var(--muted);padding:6px 0;border-bottom:1px solid var(--line);vertical-align:top}}
.kv td{{padding:6px 0;border-bottom:1px solid var(--line)}}
.grid th{{color:var(--muted);text-align:left;padding:7px 8px 7px 0;font-weight:500;font-size:8.6pt;border-bottom:1px solid var(--ink)}}
.grid td{{padding:8px 8px 8px 0;border-bottom:1px solid var(--line);font-size:9.2pt;vertical-align:top}}
.rest{{display:flex;justify-content:space-between;margin:0;padding:10px 0;color:var(--muted);font-size:9pt}} .rest b{{color:var(--ink)}}
.grid tr{{break-inside:avoid}} thead{{display:table-header-group}}
.nw{{white-space:nowrap}} .id{{color:var(--ink);font-weight:500}}
.on{{color:var(--accent)}} .off{{color:#c3c7be}}
.proj{{break-inside:avoid;padding-bottom:16px;margin-bottom:18px;border-bottom:1px solid var(--line)}}
.proj:last-child{{border-bottom:0}} .proj h3{{margin-top:0}} .proj ul{{margin-top:10px}}
.result{{margin:10px 0 0;background:var(--tint);padding:8px 12px;color:var(--ink)}}
figure{{margin:10px 0 0}} figure img{{display:block;width:88%}} figcaption{{margin-top:4px;font-size:8pt;color:var(--muted)}}
.more{{margin:8px 0 0;font-size:8.4pt;color:var(--accent)}}
.muted{{color:var(--muted)}} .hl{{color:var(--accent);font-weight:700;white-space:nowrap}}
.cover{{height:255mm;display:flex;flex-direction:column;justify-content:space-between;padding:6mm 0 0}}
.eyebrow{{color:var(--accent);font-weight:500;font-size:9pt}}
.cover h1{{font-size:46pt;font-weight:700;letter-spacing:-.04em;margin:0;line-height:1.15}}
.cover .en{{font-family:"Space Grotesk","Noto Sans KR",sans-serif;font-size:15pt;color:var(--muted);margin-top:4px}}
.cover .role{{margin-top:26px;font-weight:700;font-size:13pt;color:var(--ink)}}
.cover .tag{{color:var(--muted);margin-top:6px;max-width:150mm}}
.stats{{display:grid;grid-template-columns:repeat(5,1fr);border-top:1px solid var(--ink);margin-bottom:26px}}
.stats div{{padding:14px 8px 0 0}} .stats b{{display:block;font-family:"Space Grotesk","Noto Sans KR","Noto Sans CJK KR",sans-serif;font-size:21pt;font-weight:700;line-height:1.25;color:var(--ink)}}
.stats span{{font-size:8.4pt;color:var(--muted)}}
.contact{{font-size:9pt;line-height:1.95}} .contact b{{display:inline-block;width:22mm;color:var(--accent);font-weight:500}}
.steps{{display:grid;grid-template-columns:repeat(5,1fr);gap:12px;margin-top:10px}}
.steps div{{border-top:1px solid var(--ink);padding-top:8px}} .steps small{{display:block;color:var(--accent);font-size:7.8pt}}
.steps b{{display:block;font-size:9.6pt;color:var(--ink)}} .steps span{{display:block;font-size:8pt;line-height:1.5;color:var(--muted)}}
.legend{{font-size:8.4pt;color:var(--muted);margin:0 0 8px}}
.award .rank{{color:var(--accent);font-weight:700}}
.award .t{{font-size:14pt;font-weight:700;color:var(--ink);margin:2px 0}}
.chips{{margin-top:10px;font-size:8.4pt;color:var(--muted)}} .chips span{{display:inline-block;border:1px solid var(--line);border-radius:99px;padding:1px 10px;margin:0 5px 0 0}}
.sub{{margin:0 0 8px;color:var(--muted);font-size:8.6pt}}
</style></head><body>

<section class="cover">
  <div class="eyebrow">Portfolio</div>
  <div><h1>강민석</h1><div class="en">Kang MinSeok</div>
  <div class="role">정보보안 컨설턴트 · 모의해킹 및 취약점 분석 전문가</div>
  <div class="tag">시나리오 기반 모의침투 테스트로 취약점의 실제 영향을 확인하고, 개선 방안을 제안합니다.</div></div>
  <div>
  <div class="stats">
    <div><b>3+</b><span>년 실무 경력</span></div>
    <div><b>{NC}</b><span>건 CVE 등재</span></div>
    <div><b>{NK}</b><span>건 KVE 등록 (KISA)</span></div>
    <div><b>{len(CERTS)}</b><span>개 전문 자격</span></div>
    <div><b>대상</b><span>국토교통부 장관상</span></div>
  </div>
  <div class="contact"><div><b>Email</b>k01753927@gmail.com</div><div><b>LinkedIn</b>linkedin.com/in/minseok-kang-399813284</div><div><b>Web</b><a href="https://{SITE}/">{SITE}</a></div></div></div>
</section>

<section class="new">
  <h2><span class="n">01</span>프로필</h2>
  {kv([("이름","강민석 (Kang MinSeok)"),("직무","정보보안 컨설턴트 / 모의해킹 및 취약점 분석"),("현 소속","안랩 컨설팅팀 (2023.10 ~ 현재)"),("학력","경남과학기술대학교 컴퓨터공학과 학사 (2020.02 졸업)"),("지역","대한민국, 서울"),("연락처","k01753927@gmail.com")])}
  <h4>자기소개</h4>
  <p>웹·모바일 애플리케이션을 주로 진단하는 정보보안 컨설턴트입니다. 안랩 컨설팅팀에서 시나리오 기반 모의침투 테스트를 수행합니다. 공격자 관점에서 침투 시나리오를 세우고, 취약점이 실제로 어디까지 이어지는지 확인해 개선 방안을 제안합니다.</p>
  <p>웹에서는 인증·인가 우회, XSS, SQL Injection 같은 취약점을 연계해 계정 탈취나 중요정보 접근이 가능한지 검증합니다. 앱에서는 역공학과 동적 분석으로 인증정보 저장 방식과 무결성 검증을 살펴봅니다. IoT 기기(IPTV, AP, 통신 모듈)도 진단합니다.</p>
  <p>개인 프로젝트로 AI를 활용해 직접 만든 <b class="hl">ABBF(AI 버그바운티 프레임워크)</b>로 취약점을 연구합니다. WordPress 플러그인 취약점을 제보해 <b class="hl">CVE {NC}건</b>에 발견자로 등재되었고, Patchstack 버그바운티 순위권을 유지하고 있습니다. KISA에서는 <b class="hl">KVE 번호 {NK}건</b>을 받았으며, {AWARD}에서 <b class="hl">대상(국토교통부 장관상)</b>을 받았습니다.</p>
  <h4>진단 수행 방식</h4>
  <div class="steps">
    <div><small>01</small><b>구조 분석</b><span>통신 구조·프로토콜 파악</span></div>
    <div><small>02</small><b>정적 분석</b><span>역공학·펌웨어 분석</span></div>
    <div><small>03</small><b>동적 분석</b><span>Frida·패킷 분석</span></div>
    <div><small>04</small><b>검증·재현</b><span>공격 시나리오 재현</span></div>
    <div><small>05</small><b>보고·개선</b><span>영향도 평가·개선안</span></div>
  </div>
</section>

<section class="new">
  <h2><span class="n">02</span>경력</h2>
  <h3 style="margin-top:4px">안랩 <span class="muted" style="font-weight:400;font-size:9.4pt">컨설팅팀 · 정보보안 컨설턴트</span><span class="when">2023.10 – 현재 ({TENURE})</span></h3>
  {bullets(CAREER)}
  <div class="chips"><span>Python</span><span>Kali Linux</span><span>Android</span><span>Burp Suite</span><span>Frida</span></div>
</section>

<section class="new">
  <h2><span class="n">03</span>주요 프로젝트</h2>
  {project("01","abbf","ABBF · AI Bug Bounty Framework","2026 · 개발 중","웹, API, 모바일 앱, WordPress 플러그인","Python, Claude Code, Burp Suite MCP, SQLite, Playwright, Docker",["AI 에이전트 24개가 사이트 지도, 계획, 취약점 시험, 재현, 보고서 초안을 나눠 맡도록 설계","모든 결과를 SQLite 지식 그래프에 기록하고, 다음에 실행할 에이전트는 Python 코드가 규칙대로 결정","허용 범위를 벗어난 요청과 위험한 명령을 실행 직전에 차단하는 가드 구현","취약점 후보는 별도 에이전트가 다시 재현하고, 요청·응답 원문과 화면 캡처를 증적으로 저장"],"정찰부터 보고서 초안까지의 반복 작업을 자동화했습니다. 최종 확인과 제출은 사람이 합니다.",shot("abbf-map.webp","실행 화면: 실습용 앱 OWASP Juice Shop을 로컬에서 진단한 결과. 목표 8개 달성, 취약점 18건 재현"))}
  {project("02","iot","IoT 기기 · 임베디드 보안 진단","2026","바디캠·관제 시스템, IPTV 셋톱박스, AP, 차량 통신 모듈","펌웨어 분석, Wireshark, Frida, Python, MQTT, RTSP, SNMP, WebSocket",["바디캠·관제: 앱, 서버, 단말 간 MQTT, RTSP, WebSocket 구간의 인증·접근통제 검증","IPTV 셋톱박스: 펌웨어와 DIAL, SNMP, RTSP, 관리자 API를 분석해 원격 제어 가능성 검증","차량 통신 모듈: 명령 처리 흐름을 분석해 명령어 삽입과 비인가 제어 가능성 검증","연동 앱의 인증정보 저장 방식, 무결성 검증, 디버깅 방어체계 평가"],"인증·접근통제 미흡, 암호화 키 관리, 명령어 삽입 취약점을 발견하고 구간별 개선 방안을 도출했습니다.")}
  {project("03","web-mobile","웹 · 모바일 · API 시나리오 기반 모의침투","2024 – 2025","웹 서비스, 모바일 애플리케이션, API","Burp Suite, Frida, JavaScript, Android, OWASP Top 10, OWASP API Security Top 10",["공격 목표와 침투 경로를 시나리오로 세우고 모의침투 테스트 수행","웹의 인증·인가 미흡과 XSS, 중요정보 노출 점검","API의 권한 검증, 다른 사용자 데이터 접근, 과도한 정보 노출 점검","Android 앱의 인증정보 관리와 중요정보 노출 동적 분석"],"취약점을 연결해 실제 영향도를 평가하고, 개발·운영 환경에 맞는 개선 방안을 제시했습니다.")}
  {project("04","research","버그바운티 및 보안 취약점 연구","지속 활동","다양한 서비스와 시스템","Web Security, Vulnerability Research, Python",["KISA 버그바운티(핵더챌린지, 화이트햇투게더)로 취약점 제보","Patchstack·WPScan을 통해 WordPress 플러그인 취약점 제보",f"{AWARD}에서 SQL Injection, XSS, IDOR 등 제보"],f"KVE {NK}건 등록, CVE {NC}건 발견자 등재, {AWARD} 대상(국토교통부 장관상)을 수상했습니다.")}
</section>

<section class="new">
  <h2><span class="n">04</span>핵심 역량</h2>
  <p class="legend"><span class="on">●●●</span> 상: 단독으로 진단을 수행하고 결과를 책임질 수 있는 수준 &nbsp;&nbsp; <span class="on">●●</span><span class="off">○</span> 중: 실무 진단에 활용하는 수준</p>
  <table class="grid"><thead><tr><th>분야</th><th>기술 및 도구</th><th>숙련도</th></tr></thead><tbody>
  {"".join(f"<tr><td><b>{e(a)}</b></td><td>{e(b)}</td><td class='nw'>{dots[c]}</td></tr>" for a,b,c in SKILLS)}
  </tbody></table>
</section>

<section class="new">
  <h2><span class="n">05</span>CVE &amp; KVE</h2>
  <h3 style="margin-top:4px">CVE {NC}건 · Patchstack · WPScan</h3>
  <p class="sub">WordPress 플러그인 취약점 · 모든 기록에 발견자 "Kang MinSeok (AhnLab)" 표기 · cve.org 공개 기록</p>
  <table class="grid"><thead><tr><th>CVE 번호</th><th>대상 플러그인</th><th>취약점 종류</th><th>CVSS</th><th>공개일</th></tr></thead><tbody>{cve_rows}</tbody></table>
  {cve_rest}
  <h3 style="margin-top:34px">KVE {NK}건 · 한국인터넷진흥원(KISA)</h3>
  <p class="sub">KISA 취약점 신고 증명서 2026.11.18 발급 · 핵더챌린지 17건, 화이트햇투게더 3건 · 대상 기관은 비공개</p>
  <table class="grid"><thead><tr><th>KVE 번호</th><th>취약점 종류</th><th>CWE</th><th>접수일</th></tr></thead><tbody>{kve_rows}</tbody></table>
  {kve_rest}
  <p class="more" style="margin-top:22px"><a href="https://{SITE}/#cve">전체 목록 보기 → {SITE}/#cve</a></p>
</section>

<section class="new">
  <h2><span class="n">06</span>수상</h2>
  <div class="award">
    <div class="rank">2026 · 대상 · 국토교통부 장관상</div>
    <div class="t">2026년 제8회 TS 보안 허점을 찾아라!</div>
    <div class="muted" style="font-size:8.8pt">주최 한국교통안전공단(TS)</div>
    <p style="margin:8px 0 0">한국교통안전공단 서비스를 대상으로 SQL Injection, XSS, IDOR 등의 보안 취약점을 찾아 제보했고, {AWARD}에서 대상(국토교통부 장관상)을 받았습니다.</p>
    <div class="chips"><span>SQL Injection</span><span>XSS</span><span>IDOR</span><span>Web Security</span></div>
  </div>
</section>

<section class="new">
  <h2><span class="n">07</span>자격증</h2>
  <table class="grid"><thead><tr><th>자격증</th><th>설명</th><th>취득</th></tr></thead><tbody>
  {"".join(f"<tr><td><b>{e(a)}</b></td><td>{e(b)}</td><td class='nw'>{c}</td></tr>" for a,b,c in CERTS)}
  </tbody></table>
</section>
</body></html>'''
open(out, "w", encoding="utf-8").write(doc)
print("ok", NC, NK)
