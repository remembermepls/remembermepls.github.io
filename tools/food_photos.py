#!/usr/bin/env python3
"""음식 확대 퀴즈 사진 받기: python3 tools/food_photos.py

아래 FOODS 목록의 음식마다 영어 위키백과 문서의 대표 사진(자유 라이선스만)을 찾아
위키미디어 공용에서 받아 온다. 문서 대신 "File:..." 을 적으면 그 파일을 그대로 쓴다.

- food/img/001.jpg ...      1000x1000 (가운데를 정사각형으로 잘라 냄)
- food/img/t/001.jpg ...    240x240 (관리자 화면 목록용)
- food/foods.data.js        음식 이름·인정하는 답·분류·사진 출처(작성자, 라이선스)

파일 이름은 번호라서 주소만 보고는 음식을 알 수 없다.
이미 받은 사진은 다시 받지 않는다 (--force 로 다시 받기).
"""
import html
import io
import json
import re
import sys
import time
import urllib.parse
import urllib.error
import urllib.request
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "food"
UA = "FoodZoomQuiz/1.0 (static party game; photos credited per file)"
SIZE, THUMB = 1000, 240

# 이름 | 함께 인정하는 답(쉼표) | 분류 | 위키백과 문서 또는 File:파일이름
FOODS = """
비빔밥|돌솥비빔밥|한식|Bibimbap
김치|배추김치,포기김치|한식|Kimchi
불고기|소불고기|한식|Bulgogi
떡볶이|떡뽁이,떡볶기|한식|Tteok-bokki
김밥|김말이밥|한식|Gimbap
삼겹살|삼겹살구이,돼지고기구이|한식|Samgyeop-sal
잡채||한식|Japchae
냉면|물냉면,비빔냉면|한식|Naengmyeon
삼계탕||한식|Samgye-tang
김치찌개|김치찌게|한식|Kimchi-jjigae
된장찌개|된장찌게,된장국|한식|Doenjang-jjigae
순두부찌개|순두부,순두부찌게|한식|Sundubu-jjigae
갈비|갈비구이,소갈비,돼지갈비,LA갈비|한식|Galbi
파전|해물파전,부침개,전|한식|Pajeon
짜장면|자장면,짜장|중식|Jajangmyeon
짬뽕||중식|Jjamppong
탕수육||중식|Tangsuyuk
떡국||한식|Tteokguk
순대||한식|Sundae (sausage)
호떡||간식|Hotteok
붕어빵|잉어빵|간식|Bungeo-ppang
설렁탕|곰탕|한식|Seolleongtang
감자탕|뼈해장국|한식|Gamja-tang
부대찌개|부대찌게|한식|Budae-jjigae
보쌈||한식|Bossam
족발||한식|Jokbal
닭갈비|춘천닭갈비|한식|Dak-galbi
송편||한식|Songpyeon
팥빙수|빙수,눈꽃빙수|간식|Bingsu
칼국수||한식|Kal-guksu
육회||한식|Yukhoe
콩국수||한식|Kong-guksu
미역국||한식|Miyeok-guk
어묵|오뎅,어묵꼬치,어묵탕|간식|Eomuk
계란말이|달걀말이|한식|Gyeran-mari
양념치킨|치킨,한국식치킨|한식|Korean fried chicken
곱창|곱창구이,소곱창|한식|Gopchang
약과||간식|Yakgwa
김치볶음밥|볶음밥|한식|Kimchi bokkeum-bap
라면|라볶이,인스턴트라면|한식|Ramyeon
만두|군만두,물만두,찐만두|한식|Mandu (food)
인절미|떡|간식|Injeolmi
식혜||간식|Sikhye
곶감|감|간식|Gotgam
마파두부||중식|Mapo tofu
북경오리|베이징덕,베이징카오야|중식|Peking duck
훠궈|샤브샤브,핫팟|중식|Hot pot
샤오롱바오|소룡포,딤섬|중식|Xiaolongbao
춘권|스프링롤,에그롤|중식|Spring roll
마라탕||중식|Malatang
월병||중식|Mooncake
탕후루|딸기탕후루|간식|Tanghulu
양꼬치|양고기꼬치,촨얼|중식|Chuan (food)
초밥|스시,생선초밥|일식|Sushi
라멘|일본라멘,돈코츠라멘,라면|일식|Ramen
우동||일식|Udon
돈가스|돈까스,카츠,돈카츠|일식|Tonkatsu
타코야키|다코야키|일식|Takoyaki
오코노미야키||일식|Okonomiyaki
규동|소고기덮밥,덮밥|일식|Gyūdon
오니기리|주먹밥,삼각김밥|일식|Onigiri
튀김|덴푸라,텐푸라,새우튀김|일식|Tempura
회|사시미,생선회|일식|Sashimi
미소시루|미소된장국,된장국|일식|Miso soup
카레라이스|카레,커리,일본카레,커리라이스|일식|Japanese curry
소바|메밀국수,메밀소바,자루소바|일식|Soba
야키토리|닭꼬치|일식|Yakitori
모찌|찹쌀떡,떡,모치|간식|Mochi
쌀국수|포,퍼,베트남쌀국수|아시아|Pho
반미|반미샌드위치,베트남샌드위치|아시아|Bánh mì
팟타이||아시아|Pad thai
똠얌꿍|똠양꿍,똠얌|아시아|Tom yum
나시고렝|나시고랭,볶음밥|아시아|Nasi goreng
분짜||아시아|Bún chả
사테|사태,꼬치|아시아|Satay
월남쌈|고이꾸온,라이스페이퍼롤,스프링롤|아시아|Gỏi cuốn
망고밥|망고찹쌀밥,카오니아오마무앙|아시아|Mango sticky rice
탄두리치킨|탄두리|아시아|Tandoori chicken
난|인도빵,난빵|아시아|Naan
인도커리|커리,카레,치킨커리,티카마살라,치킨티카마살라|아시아|Chicken tikka masala
피자|페퍼로니피자,마르게리타|양식|Pizza
햄버거|버거,치즈버거|양식|Hamburger
미트볼스파게티|스파게티,파스타,미트볼|양식|Spaghetti and meatballs
카르보나라|까르보나라,파스타,스파게티|양식|Carbonara
스테이크|소고기스테이크,비프스테이크|양식|Steak
핫도그||양식|Hot dog
감자튀김|프렌치프라이,후렌치후라이,프라이|양식|French fries
피시앤칩스|피쉬앤칩스|양식|Fish and chips
리소토|리조또,리조토|양식|Risotto
라자냐|라쟈냐|양식|Lasagne
시저샐러드|샐러드,씨저샐러드|양식|Caesar salad
오믈렛|오믈렛|양식|Omelette
샌드위치||양식|Sandwich
퐁뒤|치즈퐁듀,퐁듀|양식|Fondue
파에야|빠에야|양식|Paella
바게트|바게뜨,프랑스빵|빵|Baguette
크루아상|크로와상,크로아상|빵|Croissant
프렌치토스트|토스트|빵|French toast
맥앤치즈|마카로니앤치즈,마카로니치즈|양식|Macaroni and cheese
프라이드치킨|치킨,후라이드치킨,후라이드|양식|Fried chicken
계란프라이|계란후라이,달걀프라이,달걀후라이|양식|Fried egg
팬케이크|핫케이크|빵|Pancake
와플||빵|Waffle
베이글||빵|Bagel
프레첼|프레츨,브레첼|빵|Pretzel
타코|따코|세계|Taco
부리토|브리또,부리또|세계|Burrito
나초|나쵸|세계|Nachos
케밥|되너케밥,도너케밥|세계|Doner kebab
후무스|허머스,후머스|세계|Hummus
팔라펠|팔라펠|세계|Falafel
추로스|츄러스,츄로스,추러스|간식|Churro
보르시|보르쉬,보르쉬치|세계|Borscht
티라미수|티라미슈|디저트|Tiramisu
마카롱|마카롱|디저트|Macaron
도넛|도너츠,도나츠|디저트|Doughnut
치즈케이크|케이크|디저트|Cheesecake
아이스크림||디저트|Ice cream
브라우니|초코브라우니|디저트|Chocolate brownie
에그타르트|타르트|디저트|Egg tart
푸딩|커스터드푸딩,크렘카라멜|디저트|Crème caramel
크레페|크레이프|디저트|Crêpe
팝콘||간식|Popcorn
솜사탕||간식|Cotton candy
젤리|곰젤리,구미|간식|Gummy bear
쿠키|초코칩쿠키,초콜릿칩쿠키|디저트|Chocolate chip cookie
컵케이크|머핀|디저트|Cupcake
슈크림|슈,크림퍼프,프로피테롤|디저트|Profiterole
롤케이크|스위스롤|디저트|Swiss roll
"""


def rows():
    out = []
    for line in FOODS.strip().splitlines():
        n, a, c, src = [s.strip() for s in line.split("|")]
        alias = [x for x in a.split(",") if x and x != n]
        out.append({"n": n, "a": alias, "c": c, "src": src})
    return out


CACHE = {}
CACHE_FILE = Path(__import__("os").environ.get("FOOD_CACHE", "")) if __import__("os").environ.get("FOOD_CACHE") else None
if CACHE_FILE and CACHE_FILE.exists():
    CACHE = json.loads(CACHE_FILE.read_text())


def fetch(url, timeout):
    """요청이 너무 많다고(429) 하면 서버가 알려 준 시간만큼 기다렸다가 다시"""
    for i in range(12):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=timeout) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code not in (429, 500, 502, 503, 504) or i == 11:
                raise
            wait = int(e.headers.get("Retry-After") or 0) or 5 * (i + 1)
            print(f"  {e.code}, {wait + 1}초 기다림")
            time.sleep(wait + 1)
        except Exception as e:
            if i == 11:
                raise
            print("  다시 시도:", e)
            time.sleep(3 * (i + 1))


def api(params):
    params = {**params, "format": "json", "formatversion": "2"}
    url = "https://en.wikipedia.org/w/api.php?" + urllib.parse.urlencode(params)
    if url not in CACHE:
        CACHE[url] = json.loads(fetch(url, 30))
        if CACHE_FILE:
            CACHE_FILE.write_text(json.dumps(CACHE))
        time.sleep(1)
    return CACHE[url]


def download(orig):
    """위키미디어가 미리 만들어 두는 표준 크기(1280px)로 받는다. 다른 크기를 달라고 하면 아주 오래 기다리게 한다.
    원본이 그보다 작아서 표준 크기가 없으면 원본을 받는다."""
    m = re.match(r"(https://upload\.wikimedia\.org/wikipedia/[^/]+)/(.+/)([^/]+)$", orig)
    if m and re.search(r"\.(jpe?g|png)$", m.group(3), re.I):
        try:
            return fetch(f"{m.group(1)}/thumb/{m.group(2)}{m.group(3)}/1280px-{m.group(3)}", 60)
        except urllib.error.HTTPError as e:
            if e.code == 429:
                raise
    return fetch(orig, 120)


def lead_images(titles):
    """문서 제목 → 대표 사진 파일 이름 (자유 라이선스만)"""
    found = {}
    for k in range(0, len(titles), 20):
        part = titles[k:k + 20]
        d = api({"action": "query", "prop": "pageimages", "piprop": "name", "pilicense": "free",
                 "redirects": 1, "titles": "|".join(part)})
        q = d.get("query", {})
        norm = {m["from"]: m["to"] for m in q.get("normalized", [])}
        red = {m["from"]: m["to"] for m in q.get("redirects", [])}
        img = {p["title"]: p["pageimage"] for p in q.get("pages", []) if p.get("pageimage")}
        for t in part:
            t2 = norm.get(t, t)
            t3 = red.get(t2, t2)
            if t3 in img:
                found[t] = "File:" + img[t3]
    return found


def clean(s):
    s = re.sub(r"<[^>]+>", "", s or "")
    return re.sub(r"\s+", " ", html.unescape(s)).strip()


def file_info(files):
    info = {}
    for k in range(0, len(files), 20):
        part = files[k:k + 20]
        d = api({"action": "query", "prop": "imageinfo", "iiprop": "url|extmetadata|mime",
                 "iiurlwidth": str(SIZE * 2), "titles": "|".join(part)})
        q = d.get("query", {})
        back = {m["to"]: m["from"] for m in q.get("normalized", [])}
        for p in q.get("pages", []):
            ii = (p.get("imageinfo") or [None])[0]
            if not ii:
                continue
            md = ii.get("extmetadata", {})
            val = lambda key: (md.get(key) or {}).get("value", "")
            info[back.get(p["title"], p["title"])] = {
                "orig": ii["url"].split("?")[0],
                "page": ii.get("descriptionurl", ""),
                "mime": ii.get("mime", ""),
                "author": clean(val("Artist")) or "작성자 미상",
                "license": clean(val("LicenseShortName")) or "?",
                "nonfree": str(val("NonFree")).lower() == "true",
            }
    return info


def square(raw, size):
    im = Image.open(io.BytesIO(raw))
    im = ImageOps.exif_transpose(im).convert("RGB")
    return ImageOps.fit(im, (size, size), Image.LANCZOS, centering=(0.5, 0.5))


def main():
    force = "--force" in sys.argv
    items = rows()
    titles = [it["src"] for it in items if not it["src"].startswith("File:")]
    leads = lead_images(titles)
    for it in items:
        it["file"] = it["src"] if it["src"].startswith("File:") else leads.get(it["src"])
        if not it["file"]:
            print("대표 사진 없음:", it["n"], it["src"])
    info = file_info(sorted({it["file"] for it in items if it["file"]}))

    (OUT / "img" / "t").mkdir(parents=True, exist_ok=True)
    data, n = [], 0
    for it in items:
        fi = info.get(it["file"] or "")
        if not fi or fi["nonfree"] or not fi["mime"].startswith("image/") or fi["mime"] == "image/svg+xml":
            print("건너뜀:", it["n"], it["file"], fi and (fi["license"], fi["mime"]))
            continue
        n += 1
        fid = f"{n:03d}"
        big, small = OUT / "img" / f"{fid}.jpg", OUT / "img" / "t" / f"{fid}.jpg"
        if force or not big.exists():
            print(f"{fid} {it['n']} ← {it['file']} ({fi['license']})")
            sq = square(download(fi["orig"]), SIZE)
            sq.save(big, "JPEG", quality=80, optimize=True, progressive=True)
            sq.resize((THUMB, THUMB), Image.LANCZOS).save(small, "JPEG", quality=78, optimize=True)
            time.sleep(1)
        data.append({"id": fid, "n": it["n"], "a": it["a"], "c": it["c"],
                     "by": fi["author"][:120], "lic": fi["license"], "url": fi["page"]})

    js = ("// tools/food_photos.py 가 만든 파일. 직접 고치지 말고 그 스크립트의 목록을 고친 뒤 다시 돌리세요.\n"
          "// id: 사진 번호(img/<id>.jpg), n: 이름, a: 함께 인정하는 답, c: 분류, by/lic/url: 사진 작성자·라이선스·출처\n"
          "export const FOOD_DATA = " + json.dumps(data, ensure_ascii=False, indent=0).replace("\n", "") .replace("},{", "},\n{") + ";\n")
    (OUT / "foods.data.js").write_text(js, encoding="utf-8")
    print(f"완료: {n}개")


if __name__ == "__main__":
    main()
