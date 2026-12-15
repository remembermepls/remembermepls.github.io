"""Build portfolio.html (A4 print layout) from the site's index.html data."""
import datetime, json, re, sys, html

src, out = sys.argv[1], sys.argv[2]
s = open(src, encoding="utf-8").read()

def arr(name):
    m = re.search(r"const %s=(\[.*?\n\]);" % name, s, re.S)
    return json.loads(m.group(1))

VULNS = arr("VULNS")
BOUNTY = arr("BOUNTY")
SKILLS = arr("SKILLS")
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

def project(no, title, period, target, tech, does, result):
    return f'''<div class="proj"><h3>{no}. {e(title)} <span class="when">{e(period)}</span></h3>
{kv([("기간", period), ("진단 대상", target), ("주요 기술", tech)])}
<h4>수행 내용</h4>{bullets(does)}
<h4>결과</h4><p class="result">{e(result)}</p></div>'''

dots = {"상": '<span class="on">●●●</span> 상', "중": '<span class="on">●●</span><span class="off">○</span> 중'}

sev = lambda x: "Critical" if float(x)>=9 else "High" if float(x)>=7 else "Medium" if float(x)>=4 else "Low"
cve_rows = "".join(
    f"<tr><td class='nw'>{d}</td><td class='id nw'>{i}</td><td>{e(p)}</td><td class='nw'>{e(t)}</td><td class='nw'>{sc} {sev(sc)}</td><td class='nw'>CWE-{w}</td></tr>"
    for d, i, p, t, sc, w in VULNS)
kve_rows = "".join(
    f"<tr><td class='nw'>{d}</td><td class='id nw'>{c}</td><td>{e(t)}</td><td class='nw'>CWE-{w}</td></tr>"
    for d, c, t, w in BOUNTY)

doc = f'''<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>강민석 포트폴리오</title>
<style>
@page{{size:A4;margin:16mm 17mm 18mm}}
:root{{--navy:#1b2a41;--teal:#0f8a7e;--pink:#d6245c;--tint:#e9f5f2;--line:#d9dde3;--muted:#6b7280}}
*{{box-sizing:border-box}}
body{{margin:0;font-family:"Noto Sans CJK KR",sans-serif;font-size:9.6pt;line-height:1.65;color:#1f2430}}
.page{{break-after:page}}
h2{{font-size:15pt;font-weight:700;margin:0 0 12px;padding-bottom:6px;border-bottom:1.5px solid var(--navy)}}
h2 .n{{color:var(--pink);margin-right:8px}}
h3{{font-size:11pt;margin:18px 0 8px}} h3 .when{{color:var(--teal);font-size:9pt;margin-left:6px}}
h4{{font-size:9.6pt;margin:12px 0 4px}} h4::before{{content:"■ ";color:var(--navy)}}
ul{{margin:0;padding-left:16px}} li{{margin:2px 0}} li::marker{{color:var(--teal)}}
table{{width:100%;border-collapse:collapse}}
.kv th{{width:28%;text-align:left;font-weight:700;padding:6px 10px;border-bottom:1px solid var(--line);background:#f6f7f9}}
.kv td{{padding:6px 10px;border-bottom:1px solid var(--line)}}
.grid th{{background:var(--navy);color:#fff;text-align:left;padding:7px 9px;font-weight:700;font-size:9pt}}
.grid td{{padding:6px 9px;border-bottom:1px solid var(--line);font-size:9pt;vertical-align:top}}
.grid.small td,.grid.small th{{font-size:8.4pt;padding:4px 8px}}
.grid tr{{break-inside:avoid}} thead{{display:table-header-group}}
.nw{{white-space:nowrap}} .id{{font-weight:700;color:var(--navy)}}
.on{{color:var(--teal)}} .off{{color:#b9c7c4}}
.result{{margin:4px 0 0;background:var(--tint);border-left:3px solid var(--navy);padding:6px 10px}}
.proj{{break-inside:avoid}}
.muted{{color:var(--muted)}}
.hl{{color:var(--teal);font-weight:700}}
/* cover */
.cover{{height:255mm;display:flex;flex-direction:column;justify-content:center}}
.eyebrow{{letter-spacing:.5em;color:var(--teal);font-weight:700;font-size:9pt}}
.cover h1{{font-size:36pt;font-weight:900;margin:14px 0 0;line-height:1.15}}
.cover .en{{font-size:14pt;color:var(--muted);margin-top:4px}}
.cover .role{{margin-top:22px;border-left:3px solid var(--pink);padding-left:10px;font-weight:700;font-size:11.5pt}}
.cover .tag{{color:var(--muted);margin-top:4px}}
.stats{{display:grid;grid-template-columns:repeat(5,1fr);border-top:1.5px solid var(--navy);margin-top:44px}}
.stats div{{padding:14px 8px 0}} .stats b{{display:block;font-size:20pt;font-weight:900;line-height:1.2}}
.stats span{{font-size:8.4pt;color:var(--muted)}}
.contact{{margin-top:60px;font-size:9pt;line-height:1.9}} .contact b{{color:var(--teal);margin-right:8px}}
.steps{{display:grid;grid-template-columns:repeat(5,1fr);gap:2px;background:var(--tint);margin-top:8px;text-align:center}}
.steps div{{padding:10px 4px}} .steps small{{display:block;color:var(--teal);font-weight:700;font-size:7.5pt;letter-spacing:.1em}}
.steps div:last-child small{{color:var(--pink)}}
.steps b{{display:block;font-size:9.4pt}} .steps span{{font-size:7.8pt;color:var(--muted)}}
.legend{{font-size:8.4pt;color:var(--muted);margin:0 0 8px}}
.award{{border:1px solid var(--line);border-top:3px solid var(--pink);padding:14px 16px;break-inside:avoid}}
.award .rank{{color:var(--pink);font-weight:900;font-size:11pt}}
.award .t{{font-size:12.5pt;font-weight:700;margin:2px 0 2px}}
.chips span{{display:inline-block;border:1px solid var(--line);padding:0 8px;margin:8px 4px 0 0;font-size:8.4pt;color:var(--muted)}}
.sub{{margin:0 0 8px;color:var(--muted);font-size:8.8pt}}
</style></head><body>

<section class="page cover">
  <div class="eyebrow">PORTFOLIO</div>
  <h1>강민석</h1><div class="en">Kang MinSeok</div>
  <div class="role">정보보안 컨설턴트 · 모의해킹 및 취약점 분석 전문가</div>
  <div class="tag">웹·모바일·IoT 등 다양한 환경에서 보안 취약점을 발견하고, 실질적인 보안 개선 방안을 제시합니다.</div>
  <div class="stats">
    <div><b>3+</b><span>년 실무 경력</span></div>
    <div><b>{NC}</b><span>건 CVE 등재</span></div>
    <div><b>{NK}</b><span>건 KVE 등록 (KISA)</span></div>
    <div><b>{len(CERTS)}</b><span>개 전문 자격</span></div>
    <div><b>대상</b><span>국토교통부 장관상</span></div>
  </div>
  <div class="contact"><div><b>Email</b>k01753927@gmail.com</div><div><b>LinkedIn</b>linkedin.com/in/minseok-kang-399813284</div><div><b>Web</b>remembermepls.github.io</div></div>
</section>

<section class="page">
  <h2><span class="n">01</span>프로필</h2>
  {kv([("이름","강민석 (Kang MinSeok)"),("직무","정보보안 컨설턴트 / 모의해킹 및 취약점 분석"),("현 소속","안랩 컨설팅팀 (2023.10 ~ 현재)"),("학력","경남과학기술대학교 컴퓨터공학과 학사 (2020.02 졸업)"),("지역","대한민국, 서울"),("연락처","k01753927@gmail.com")])}
  <h4>자기소개</h4>
  <p>웹·모바일 애플리케이션부터 IoT 기기, 차량 통신 모듈까지 폭넓은 환경에서 모의해킹과 취약점 진단을 수행해 온 정보보안 컨설턴트입니다.</p>
  <p>네트워크 패킷 분석, 펌웨어 역공학, 동적 디버깅으로 복잡한 시스템의 보안 문제를 분석하고, 실제로 공격이 가능한지 검증해 왔습니다. 하드코딩된 인증정보, 인증·접근통제 미흡, 중요정보 노출 같은 취약점을 찾아 개선 방안을 제시했습니다.</p>
  <p>버그바운티로 취약점 20건을 제보해 KISA로부터 <b class="hl">KVE 번호 {NK}건</b>을 받았고, WordPress 플러그인 취약점을 제보해 <b class="hl">CVE {NC}건</b>에 발견자로 등재되었습니다. {AWARD}에서는 SQL Injection, XSS, IDOR 등 <b class="hl">약 60건</b>을 제보해 <b class="hl">대상(국토교통부 장관상)</b>을 받았습니다. CISA와 정보보안기사 자격을 바탕으로 기술 진단을 넘어 보안 거버넌스와 IT 감사 영역으로 전문성을 넓히고 있습니다.</p>
  <h4>진단 수행 방식</h4>
  <div class="steps">
    <div><small>STEP 1</small><b>구조 분석</b><span>통신 구조·프로토콜 파악</span></div>
    <div><small>STEP 2</small><b>정적 분석</b><span>역공학·펌웨어 분석</span></div>
    <div><small>STEP 3</small><b>동적 분석</b><span>Frida·패킷 분석</span></div>
    <div><small>STEP 4</small><b>검증·재현</b><span>공격 시나리오 재현</span></div>
    <div><small>STEP 5</small><b>보고·개선</b><span>영향도 평가·개선안</span></div>
  </div>
</section>

<section class="page">
  <h2><span class="n">02</span>핵심 역량</h2>
  <p class="legend"><span class="on">●●●</span> 상: 단독으로 진단을 수행하고 결과를 책임질 수 있는 수준 &nbsp;&nbsp; <span class="on">●●</span><span class="off">○</span> 중: 실무 진단에 활용하는 수준</p>
  <table class="grid"><thead><tr><th>분야</th><th>기술 및 도구</th><th>숙련도</th></tr></thead><tbody>
  {"".join(f"<tr><td><b>{e(a)}</b></td><td>{e(b)}</td><td class='nw'>{dots[c]}</td></tr>" for a,b,c in SKILLS)}
  </tbody></table>
</section>

<section class="page">
  <h2><span class="n">03</span>경력</h2>
  <h3 style="margin-top:4px">안랩 <span class="muted" style="font-weight:400;font-size:9.4pt">컨설팅팀 · 정보보안 컨설턴트</span><span class="when" style="float:right">2023.10 – 현재({TENURE})</span></h3>
  <h4>수행 업무</h4>{bullets(["웹·모바일·C/S 애플리케이션 대상 모의해킹 및 취약점 분석","IoT 기기, IPTV 셋톱박스, 차량 통신 모듈 등 임베디드 환경 보안 진단","Android 애플리케이션 역공학 및 동적 분석으로 인증정보 저장, 앱 무결성, 디버깅 방어체계 검증","MQTT, WebSocket, WebRTC 등 실시간 통신 프로토콜의 인증·접근통제 취약점 분석","취약점 재현과 영향도 분석을 바탕으로 기술적 대응 방안과 보안 개선 보고서 작성"])}
  <h4>주요 성과</h4>{bullets(["하드코딩된 API 인증정보 분석으로 약 80만 명 규모의 개인정보 노출 가능 위험 식별","차량 통신 모듈의 네트워크 통신 및 명령 처리 구조 분석으로 명령어 삽입 취약점 발견","IPTV 셋톱박스의 DIAL, SNMP, RTSP 프로토콜 분석으로 원격 제어 및 인증 미흡 문제 식별",f"버그바운티로 취약점 20건 제보, KISA KVE {NK}건 등록 (핵더챌린지 17건, 화이트햇투게더 3건)",f"WordPress 플러그인 취약점 {NC}건 CVE 등재 (Patchstack · WPScan)",f"{AWARD} 대상(국토교통부 장관상) 수상 (SQL Injection, XSS, IDOR 등 약 60건 제보)"])}
  <p style="margin-top:8px"><b style="color:var(--teal)">사용 기술</b>&nbsp; Python, Kali Linux, Android, Burp Suite, Frida</p>
</section>

<section class="page">
  <h2><span class="n">04</span>주요 프로젝트</h2>
  {project("01","IoT 기반 통합관제 및 바디캠 시스템 보안 진단","2026","모바일 애플리케이션, 관제 서버, 바디캠 단말","Android, Frida, MQTT, RTSP, WebSocket, Python",["모바일 애플리케이션, 관제 서버, 바디캠 단말 간 통신 구조 분석","MQTT, RTSP, WebSocket 구간의 인증 및 접근통제 취약점 검증","애플리케이션 역공학과 동적 분석으로 인증정보 저장 방식 점검","앱 무결성 검증과 디버깅 방어체계의 보안성 평가"],"실시간 통신 프로토콜 전반의 인증·접근통제 수준을 검증하고, 단말·앱·서버 구간별 개선 방안을 도출했습니다.")}
  {project("02","IPTV 셋톱박스 보안 취약점 분석","2026","IPTV 셋톱박스 펌웨어, 네트워크 프로토콜, 관리자 API","Linux, Wireshark, SNMP, RTSP, Python, Firmware Analysis",["펌웨어와 네트워크 프로토콜 분석으로 원격 제어 기능 검증","인증정보 처리 방식과 중요정보 노출 가능성 점검","DIAL, SNMP, RTSP 및 관리자 API 분석"],"인증·접근통제 미흡과 암호화 키 관리 취약점을 발견하고 원격 제어 위험을 식별했습니다.")}
  {project("03","차량 통신 모듈 보안 진단","2026","차량 통신 모듈의 네트워크 구조와 명령 처리 과정","Network Analysis, Python, Embedded Security",["통신 모듈의 네트워크 구조와 명령 처리 흐름 분석","명령어 삽입 및 비인가 제어 가능성 검증","공격 시나리오 재현으로 취약점 영향도 평가"],"명령어 삽입 취약점을 발견하고, 재현 결과를 바탕으로 대응 방안을 도출했습니다.")}
  {project("04","웹·모바일 애플리케이션 취약점 분석","2024 – 2025","웹 서비스 및 모바일 애플리케이션","Burp Suite, Frida, JavaScript, Android, OWASP",["인증 및 인가 미흡, XSS 취약점 분석","중요정보 노출과 취약한 인증정보 관리 점검","취약점 재현 결과를 바탕으로 위험도 평가"],"개발 및 운영 환경에 바로 적용할 수 있는 개선 방안을 제시했습니다.")}
  {project("05","버그바운티 및 보안 취약점 연구","지속 활동","다양한 서비스와 시스템","Web Security, Vulnerability Research, Python",["KISA 버그바운티(핵더챌린지, 화이트햇투게더)로 취약점 제보","Patchstack·WPScan을 통해 WordPress 플러그인 취약점 제보",f"{AWARD}에서 SQL Injection, XSS, IDOR 등 약 60건 제보"],f"KVE {NK}건 등록, CVE {NC}건 발견자 등재, {AWARD} 대상(국토교통부 장관상)을 수상했습니다.")}
</section>

<section class="page">
  <h2><span class="n">05</span>CVE &amp; KVE</h2>
  <h3 style="margin-top:4px">CVE {NC}건 · Patchstack · WPScan</h3>
  <p class="sub">WordPress 플러그인 취약점 · 모든 기록에 발견자 "Kang MinSeok (AhnLab)" 표기 · cve.org 공개 기록</p>
  <table class="grid small"><thead><tr><th>공개일</th><th>CVE 번호</th><th>대상 플러그인</th><th>취약점 종류</th><th>CVSS</th><th>CWE</th></tr></thead><tbody>{cve_rows}</tbody></table>
  <h3 style="margin-top:26px;break-after:avoid">KVE {NK}건 · 한국인터넷진흥원(KISA)</h3>
  <p class="sub">KISA 취약점 신고 증명서 2026.11.18 발급 · 핵더챌린지 17건, 화이트햇투게더 3건 · 대상 기관은 비공개</p>
  <table class="grid small"><thead><tr><th>접수일</th><th>KVE 번호</th><th>취약점 종류</th><th>CWE</th></tr></thead><tbody>{kve_rows}</tbody></table>
</section>

<section class="page">
  <h2><span class="n">06</span>수상</h2>
  <div class="award">
    <div class="rank">2026 · 대상 · 국토교통부 장관상</div>
    <div class="t">2026년 제8회 TS 보안 허점을 찾아라!</div>
    <div class="muted" style="font-size:8.8pt">주최 한국교통안전공단(TS)</div>
    <p style="margin:8px 0 0">한국교통안전공단 서비스를 대상으로 SQL Injection, XSS, IDOR 등 약 60건의 보안 취약점을 찾아 제보했고, {AWARD}에서 대상(국토교통부 장관상)을 받았습니다.</p>
    <div class="chips"><span>SQL Injection</span><span>XSS</span><span>IDOR</span><span>Web Security</span></div>
  </div>
  <h2 style="margin-top:34px"><span class="n">07</span>자격증</h2>
  <table class="grid"><thead><tr><th>자격증</th><th>설명</th><th>취득</th></tr></thead><tbody>
  {"".join(f"<tr><td><b>{e(a)}</b></td><td>{e(b)}</td><td class='nw'>{c}</td></tr>" for a,b,c in CERTS)}
  </tbody></table>
</section>
</body></html>'''
open(out, "w", encoding="utf-8").write(doc)
print("ok", NC, NK)
