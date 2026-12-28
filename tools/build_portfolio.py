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

def shot(name, caption, cls=""):
    """Embed a screenshot from work/img, so the HTML can be printed from any folder."""
    p = os.path.join(os.path.dirname(os.path.abspath(src)), "work", "img", name)
    data = base64.b64encode(open(p, "rb").read()).decode()
    return f'<figure class="{cls}"><img src="data:image/webp;base64,{data}" alt=""><figcaption>{e(caption)}</figcaption></figure>'

def grid(heads, rows):
    return ('<table class="grid"><thead><tr>' + "".join(f"<th>{e(h)}</th>" for h in heads) + "</tr></thead><tbody>"
            + "".join("<tr>" + "".join(f"<td>{'<b>' + e(c) + '</b>' if n == 0 else e(c)}</td>" for n, c in enumerate(r)) + "</tr>" for r in rows)
            + "</tbody></table>")

def steps(rows):
    """Numbered process, one line per step."""
    return kv([(f"{n}. {a}", b) for n, (a, b) in enumerate(rows, 1)])

CASES = ["사례", "확인한 내용", "영향"]

def project(no, slug, title, period, overview, meta, body, results, after=""):
    """One project: what it was, how I worked, the cases, what came out of it."""
    url = f"{SITE}/work/{slug}.html"
    return f'''<div class="proj {slug}"><h3><span class="no">{no}</span>{e(title)}<span class="when">{e(period)}</span></h3>
{"".join(f'<p class="over">{e(x)}</p>' for x in overview)}
{kv(meta)}
{"".join(f"<h4>{e(h)}</h4>{b}" for h, b in body)}
<h4>주요 성과</h4><div class="result">{bullets(results)}</div>
{after}<p class="more"><a href="https://{url}">자세히 보기 → {url}</a></p></div>'''

PROJECTS = [
    project("01", "abbf", "ABBF · AI Bug Bounty Framework", "2026 · 개발 중",
        ["AI를 활용한 해킹이 늘면서 사람이 일일이 점검하는 방식만으로는 대응하기 어렵다고 느껴 만든 보안점검 프레임워크입니다. AI 에이전트 24개가 정찰부터 보고서 초안까지 나눠 맡고, 범위를 정하는 일과 최종 제출은 사람이 합니다.",
         "AI에게 점검을 맡기는 것과 그 결과를 믿는 것은 다른 문제였습니다. 그래서 AI의 판단을 그대로 쓰지 않고, 실제 요청으로 재현된 취약점만 확정하도록 만들었습니다."],
        [("역할", "기획, 설계, 개발, 운영 (개인 프로젝트)"),
         ("대상", "웹, API, 모바일 앱, WordPress 플러그인, Docker·Kubernetes 설정"),
         ("기술", "Python, Claude Code, Burp Suite MCP, SQLite, Playwright, PySide6, Docker")],
        [("구조", kv([
            ("오케스트레이터", "다음에 실행할 에이전트를 AI가 아닌 Python 코드가 정해진 규칙대로 결정"),
            ("에이전트 24개", "정찰, 권한, 인증, XSS, 인젝션 등 분야별로 역할을 나누고 기본 3개까지 동시에 실행"),
            ("지식 그래프", "목표, 작업, 알아낸 사실, 취약점을 SQLite에 저장해 에이전트끼리 결과를 공유"),
            ("가드", "셸, 웹 요청, Burp 도구를 쓰기 직전에 검사해 허용, 차단, 승인 요청으로 판정")])),
         ("동작 과정", steps([
            ("범위 설정", "프로그램 정책에서 허용 범위와 규칙을 제안하면 사람이 확인해 적용. 범위가 비어 있으면 모든 요청 차단"),
            ("사이트 지도", "Playwright로 화면을 돌며 요청을 수집하고, 서버 소스가 있으면 소스 분석을 함께 진행"),
            ("목표·작업", "점검할 순서를 P1~P4로 정하고, 작은 작업으로 나눠 담당 에이전트에 배정"),
            ("취약점 시험", "SQL Injection은 DB 이름까지, XSS는 alert 창까지만 확인하는 등 증명을 최소한으로 수행"),
            ("재현·증적", "별도 에이전트가 처음부터 다시 재현하고 요청·응답 원문, 화면, 재현 코드를 저장"),
            ("보고서 초안", "증적에 있는 사실만으로 작성하고, 사람이 확인한 뒤 직접 제출")])),
         ("해결한 문제", grid(["문제", "해결 방법"], [
            ("오탐", "소스에서 의심되는 것만으로 확정하지 않고, 독립적으로 재현해 같은 결과가 나온 취약점만 확정"),
            ("미탐", "OWASP Top 10과 API Security Top 10 세부 유형을 URL마다 기록해 빠진 항목을 다음 라운드에서 점검"),
            ("범위 이탈", "프롬프트로 부탁하는 대신 코드로 차단하고, 규칙을 고칠 때마다 회귀 테스트로 확인")])),
         ("실행 사례: OWASP Juice Shop 진단",
            '<p class="over">보안 실습용으로 일부러 취약하게 만든 공개 앱을 내 PC에 띄워 진단했습니다. 목표 8개를 세우고 4라운드 만에 자동으로 끝났으며, 사이트 지도부터 보고서 초안까지 약 55분이 걸렸습니다.</p>'
            + shot("abbf-map.webp", "에이전트 맵: 왼쪽에서 오른쪽으로 단계가 이어지고, 에이전트마다 끝낸 작업 수가 표시됩니다.")
            + '<div class="gap"></div>' + grid(CASES, [
            ("SQL Injection", "참과 거짓 조건을 3번씩 비교해 확인하고, DB 이름까지만 추출한 뒤 중단", "데이터베이스 정보 조회"),
            ("장바구니 수량 조작", "수량을 음수로 바꿔 요청하고, 화면과 요청·응답을 증적으로 저장", "장바구니 합계가 -5.98로 변경")])
            + shot("abbf-findings.webp", "취약점 목록: 심각도, 유형, 재현 상태, 보고서 유무를 한 화면에서 확인합니다."))],
        ["ABBF로 찾은 취약점을 직접 확인해 제보하고 약 100건의 CVE 등재",
         "Patchstack 버그바운티 월간 순위 2026년 11월 5위 (224명 중, 제보 53건)",
         "실습용 앱에서 취약점 18건을 찾아 모두 재현하고, 15건은 보고서 초안까지 작성"]),
    project("02", "iot", "IoT 기기 · 임베디드 보안 진단", "2026",
        ["통신 기능이 있는 IoT 기기를 대상으로 기기 자체는 물론 연결된 앱과 서버, 통신 구간까지 점검했습니다. 발견한 취약점이 실제 기기 제어나 정보 유출로 이어지는지 확인하는 데 중점을 뒀습니다."],
        [("역할", "범위 협의, 취약점 분석, 모의해킹, 보고, 이행 점검"),
         ("대상", "IPTV 셋톱박스, 통신 모듈, AP, 바디캠·관제 시스템 등 30종 이상"),
         ("기술", "IDA, Ghidra, Wireshark, Frida, Python, UART, JTAG, MQTT, RTSP, WebSocket, SNMP")],
        [("대상별 점검", grid(["대상", "점검 내용", "결과"], [
            ("바디캠 · 관제", "앱, 서버, 단말 사이의 MQTT, RTSP, WebSocket 인증·접근통제와 앱의 인증정보 저장, 무결성 검증, 디버깅 방어", "구간별 개선 방안 도출"),
            ("IPTV 셋톱박스", "펌웨어의 인증정보·암호화 키 관리, DIAL, SNMP, RTSP와 관리자 API의 인증·접근통제", "키 관리 취약점과 원격 제어 위험 식별"),
            ("차량 통신 모듈", "외부 입력이 명령으로 실행되는 흐름과 비인가 제어 가능성", "명령어 삽입 취약점 발견")])),
         ("진행 과정", steps([
            ("통신 구조 파악", "기기, 앱, 서버 사이의 프로토콜과 명령을 패킷으로 분석해 점검할 구간 구분"),
            ("펌웨어·앱 분석", "펌웨어와 Android 앱에서 인증정보와 암호화 키를 저장하고 쓰는 방식 확인"),
            ("하드웨어 점검", "디버그 포트(UART, JTAG)와 메모리 칩으로 관리자 권한을 얻을 수 있는지 점검"),
            ("동적 분석", "Frida로 실행 중인 앱을 관찰하며 무결성 검증과 디버깅 방어 평가"),
            ("명령 처리 검증", "프로토콜과 관리자 API를 권한 없이 쓸 수 있는지, 입력값이 명령으로 실행되는지 시험"),
            ("보고·이행 점검", "공격 시나리오로 재현해 영향도를 평가하고, 조치 결과를 다시 점검")])),
         ("분석 사례", grid(CASES, [
            ("펌웨어 백도어", "펌웨어를 분석해 숨겨진 백도어를 찾고 실제 동작 확인", "시스템 명령 실행"),
            ("USB 자동 마운트 RCE", "USB를 연결할 때 자동 마운트되는 과정의 취약점을 공격에 활용", "루트 셸 획득"),
            ("암호화 키 노출", "펌웨어 안에서 암호화 키를 찾아 복호화 시도", "암호화된 데이터 복호화")]))],
        ["펌웨어 백도어와 명령어 삽입(Command Injection)으로 시스템 명령 실행",
         "다른 사용자의 영상을 추출할 수 있는 취약점 발견",
         "기기와 서버 사이 통신망의 인증·접근통제 취약점 다수 발견",
         "찾은 문제마다 위험도를 평가하고 구간별 개선 방안 제시"]),
    project("03", "web-mobile", "웹 · 모바일 · API 시나리오 기반 모의침투", "2024 – 2025",
        ["국내 평가기준에 따른 체크리스트 진단에서 시작해, 공격 목표와 침투 경로를 세워 검증하는 시나리오 기반 모의침투로 업무를 넓혔습니다. 취약점을 하나씩 나열하지 않고, 연결했을 때 피해가 어디까지 커지는지 확인했습니다."],
        [("역할", "침투 시나리오 수립, 취약점 분석 및 검증, 개선 방안 제시"),
         ("대상", "웹 서비스, 모바일 애플리케이션, API"),
         ("기준", "주요정보통신기반시설 상세가이드, 전자금융기반시설 평가기준, OWASP Top 10, OWASP API Security Top 10"),
         ("기술", "Burp Suite, Frida, JavaScript, Android")],
        [("연도별 수행 내용", kv([
            ("2024", "10개 고객사의 웹 서비스와 모바일 앱을 국내 평가기준과 OWASP Top 10에 따라 항목별로 진단"),
            ("2025", "고객사에 상주하며 개인정보 접근, 계정 탈취, 서버 장악을 목표로 침투 경로를 세워 검증. 체크리스트만으로는 찾기 어려운 비즈니스 로직과 권한 검증 취약점까지 확인")])),
         ("점검 내용", kv([
            ("웹", "인증 우회, 다른 사용자의 데이터와 관리자 기능 접근, SQL Injection, XSS, 파일 업로드"),
            ("API", "식별자를 바꾼 타인 정보 조회·수정, 화면에서 막힌 기능의 직접 호출, 과도한 정보 노출"),
            ("모바일", "앱 안의 인증정보·중요정보 노출, 앱이 호출하는 API의 서버 측 권한 검증")])),
         ("진행 과정", steps([
            ("기능·API 파악", "Burp Suite로 화면과 앱에서 나가는 요청을 모아 API 목록과 권한 구조 정리"),
            ("시나리오 수립", "공격자가 노릴 목표를 정하고, 그 목표까지 갈 수 있는 경로 설계"),
            ("취약점 점검", "웹·API는 OWASP 기준으로 시험하고, Android 앱은 Frida로 동적 분석"),
            ("연계 공격", "개별 취약점을 연결해 계정 탈취나 중요정보 접근 목표에 도달할 수 있는지 확인"),
            ("평가·개선", "재현 결과로 위험도를 평가하고, 공격 경로를 끊을 수 있는 개선 방안 정리")])),
         ("분석 사례", grid(CASES, [
            ("관리자 키 탈취", "탈취한 관리자 키로 접근할 수 있는 정보의 범위 확인", "대량의 개인정보 접근 가능"),
            ("SQL Injection", "입력값이 SQL로 실행되는지 검증", "데이터베이스 정보 조회"),
            ("파일 업로드", "파일 업로드 기능의 취약점으로 웹셸을 올려 실행", "서버 권한 획득")]))],
        ["취약점을 연결해 개인정보 접근과 서버 권한 획득까지 가능함을 검증",
         "공격 흐름과 영향도를 함께 설명하고, 개발·운영 환경에 맞는 개선 방안 제시"]),
    project("04", "research", "버그바운티 · 취약점 연구", "지속 활동",
        ["공개된 서비스와 WordPress 플러그인의 취약점을 찾아 제보하고 있습니다. 직접 개발한 ABBF로 소스 분석과 재현을 자동화하고, 결과는 직접 확인한 뒤 제보합니다."],
        [("제보처", "KISA(핵더챌린지, 화이트햇투게더), Patchstack, WPScan"),
         ("연구 분야", "권한 검사 누락(Broken Access Control), XSS, 콘텐츠 삽입, 권한 상승, 파일 삭제, 객체 주입"),
         ("기술", "웹 보안, 소스 분석, Python, ABBF(직접 개발)")],
        [("진행 과정", steps([
            ("진입점 찾기", "로그인하지 않은 사용자나 낮은 권한으로 호출할 수 있는 기능 확인"),
            ("소스 추적", "입력값이 권한 검사를 거쳐 위험한 함수까지 이어지는 흐름 분석"),
            ("로컬 재현", "내 PC의 시험 환경에서 실제로 동작하는지 확인"),
            ("제보", "재현 절차와 영향을 정리해 제보하고, 공개되면 번호 기록")])),
         ("분석 사례", grid(CASES, [
            ("Sirat Demo Importer", "AJAX 기능에 권한·CSRF 검사가 없고 내려받을 주소도 제한하지 않아, 구독자 계정으로 임의 주소의 압축 파일 설치 가능", "원격 코드 실행 (CVSS 9.9)"),
            ("Enable Media Replace", "신뢰할 수 없는 데이터를 역직렬화해, 낮은 권한으로 PHP 객체 주입 가능", "PHP Object Injection (CVSS 8.8)"),
            ("WordPress File Upload", "파일 경로를 제한하지 않아, 로그인 없이 경로 조작(Path Traversal) 가능", "임의 파일 삭제 (CVSS 8.6)")]))],
        [f"CVE {NC}건 발견자 등재, KVE {NK}건 등록", f"{AWARD} 대상(국토교통부 장관상) 수상",
         "Patchstack 버그바운티 월간 순위 2026년 11월 5위"],
        shot("patchstack-2026-11.webp", "Patchstack 2026년 11월 리더보드: 224명 중 5위, 제보 53건", "small")),
]

STRENGTHS = [
    ("AI 점검 자동화", "AI 에이전트 24개로 구성한 보안점검 프레임워크를 직접 설계·개발"),
    ("정적·동적 점검 연계", "소스코드에서 찾은 후보를 실제 요청으로 재현해 취약점 여부 확정"),
    ("웹·모바일·API 진단", "국내 평가기준과 OWASP Top 10에 따른 진단, 시나리오 기반 모의침투"),
    ("IoT·임베디드 진단", "펌웨어, 하드웨어, 통신 구간, 연동 앱까지 함께 점검"),
    ("악용 가능성·영향도 분석", "취약점을 연결해 개인정보 접근과 서버 권한 획득까지 검증"),
    ("개선 및 재검증", "위험도에 따른 조치 방안 제시, 이행 점검 수행"),
]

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
.proj{{break-inside:avoid;padding-bottom:12px;margin-bottom:16px;border-bottom:1px solid var(--line)}}
.proj:last-child{{border-bottom:0}} .proj h3{{margin-top:0}} .proj ul{{margin-top:10px}}
.result{{background:var(--tint);padding:8px 12px;color:var(--ink)}} .proj .result ul{{margin:0}} .proj h4{{margin:14px 0 4px}} .over{{margin-bottom:4px}} .proj .kv th,.proj .kv td{{padding:3px 0}} .proj .result{{padding:5px 12px}} .proj li{{margin:1px 0}}
.proj .grid th{{padding:3px 8px 3px 0}} .proj .grid td{{padding:4px 8px 4px 0;font-size:9pt;line-height:1.55}} .proj .grid td:first-child{{width:20%}} .proj .grid td:nth-child(3){{width:25%}}
.proj .kv td,.proj .kv th{{line-height:1.6;font-size:9.2pt}} .gap{{height:12px}}
.abbf{{break-inside:auto}} .abbf>h4:nth-of-type(4){{break-before:page;margin-top:0}}
.tight .grid td{{padding:5px 8px 5px 0}} .tight .grid th{{padding:4px 8px 4px 0}} section.join{{margin-top:26px}}
figure.small img{{width:52%}}
figure{{margin:10px 0 0}} figure img{{display:block;width:84%}} figcaption{{margin-top:4px;font-size:8pt;color:var(--muted)}}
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
  <p>안녕하세요, 안랩 컨설팅팀에서 웹·모바일 모의해킹을 맡고 있는 강민석입니다. 취약점을 찾는 데 그치지 않고, 공격자라면 이걸로 무엇까지 할 수 있을지 끝까지 확인해 왔습니다.</p>
  <p>웹에서는 인증·인가 우회, XSS, SQL Injection 등을 연계해 계정 탈취나 중요정보 접근이 가능한지 검증했고, 모바일 앱은 역공학과 동적 분석으로 인증정보 저장 방식과 무결성 검증을 점검했습니다. 최근에는 IPTV, AP, 통신 모듈 같은 IoT 기기까지 진단 범위를 넓혔습니다.</p>
  <p>사람이 일일이 점검하는 방식에 한계를 느껴 AI 기반 점검 프레임워크 <b class="hl">ABBF(AI Bug Bounty Framework)</b>도 직접 만들었습니다. WordPress 플러그인 취약점을 연구하며 <b class="hl">CVE {NC}건</b>에 발견자로 이름을 올렸고, 2026년 11월에는 Patchstack 버그바운티 월간 5위에 올랐습니다. KISA <b class="hl">KVE {NK}건</b> 등록과 2026년 「TS 보안 허점을 찾아라!」 <b class="hl">대상(국토교통부 장관상)</b> 수상 경험도 있습니다.</p>
  <h4>진단 수행 방식</h4>
  <div class="steps">
    <div><small>01</small><b>구조 분석</b><span>통신 구조·프로토콜 파악</span></div>
    <div><small>02</small><b>정적 분석</b><span>역공학·펌웨어 분석</span></div>
    <div><small>03</small><b>동적 분석</b><span>Frida·패킷 분석</span></div>
    <div><small>04</small><b>검증·재현</b><span>공격 시나리오 재현</span></div>
    <div><small>05</small><b>보고·개선</b><span>영향도 평가·개선안</span></div>
  </div>
</section>

<section class="join">
  <h2><span class="n">02</span>경력</h2>
  <h3 style="margin-top:4px">안랩 <span class="muted" style="font-weight:400;font-size:9.4pt">컨설팅팀 · 정보보안 컨설턴트</span><span class="when">2023.10 – 현재 ({TENURE})</span></h3>
  {bullets(CAREER)}
  <div class="chips"><span>Python</span><span>Kali Linux</span><span>Android</span><span>Burp Suite</span><span>Frida</span></div>
</section>

<section class="new">
  <h2><span class="n">03</span>주요 프로젝트</h2>
  {"".join(PROJECTS)}
</section>

<section class="new tight">
  <h2><span class="n">04</span>핵심 역량</h2>
  <p class="legend"><span class="on">●●●</span> 상: 단독으로 진단을 수행하고 결과를 책임질 수 있는 수준 &nbsp;&nbsp; <span class="on">●●</span><span class="off">○</span> 중: 실무 진단에 활용하는 수준</p>
  <table class="grid"><thead><tr><th>분야</th><th>기술 및 도구</th><th>숙련도</th></tr></thead><tbody>
  {"".join(f"<tr><td><b>{e(a)}</b></td><td>{e(b)}</td><td class='nw'>{dots[c]}</td></tr>" for a,b,c in SKILLS)}
  </tbody></table>
  <h4 style="margin-top:22px">진단 역량</h4>
  {grid(["역량", "관련 경험"], STRENGTHS)}
</section>

<section class="join tight">
  <h2><span class="n">05</span>자격증</h2>
  <table class="grid"><thead><tr><th>자격증</th><th>설명</th><th>취득</th></tr></thead><tbody>
  {"".join(f"<tr><td><b>{e(a)}</b></td><td>{e(b)}</td><td class='nw'>{c}</td></tr>" for a,b,c in CERTS)}
  </tbody></table>
</section>

<section class="new">
  <h2><span class="n">06</span>CVE &amp; KVE</h2>
  <h3 style="margin-top:4px">CVE {NC}건 · Patchstack · WPScan</h3>
  <p class="sub">WordPress 플러그인 취약점 · 모든 기록에 발견자 "Kang MinSeok (AhnLab)" 표기 · cve.org 공개 기록</p>
  <table class="grid"><thead><tr><th>CVE 번호</th><th>대상 플러그인</th><th>취약점 종류</th><th>CVSS</th><th>공개일</th></tr></thead><tbody>{cve_rows}</tbody></table>
  {cve_rest}
  <h3 style="margin-top:22px">KVE {NK}건 · 한국인터넷진흥원(KISA)</h3>
  <p class="sub">KISA 취약점 신고 증명서 2026.11.18 발급 · 핵더챌린지 17건, 화이트햇투게더 3건 · 대상 기관은 비공개</p>
  <table class="grid"><thead><tr><th>KVE 번호</th><th>취약점 종류</th><th>CWE</th><th>접수일</th></tr></thead><tbody>{kve_rows}</tbody></table>
  {kve_rest}
  <p class="more" style="margin-top:22px"><a href="https://{SITE}/#cve">전체 목록 보기 → {SITE}/#cve</a></p>
</section>

<section class="join">
  <h2><span class="n">07</span>수상</h2>
  <div class="award">
    <div class="rank">2026 · 대상 · 국토교통부 장관상</div>
    <div class="t">2026년 제8회 TS 보안 허점을 찾아라!</div>
    <div class="muted" style="font-size:8.8pt">주최 한국교통안전공단(TS)</div>
    <p style="margin:8px 0 0">한국교통안전공단 서비스를 대상으로 SQL Injection, XSS, IDOR 등의 보안 취약점을 찾아 제보했고, {AWARD}에서 대상(국토교통부 장관상)을 받았습니다.</p>
    <div class="chips"><span>SQL Injection</span><span>XSS</span><span>IDOR</span><span>Web Security</span></div>
  </div>
</section>

</body></html>'''
open(out, "w", encoding="utf-8").write(doc)
print("ok", NC, NK)
