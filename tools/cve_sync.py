"""Add newly published CVEs credited to Kang MinSeok to index.html.

Searches cve.org for the finder name in both orders ("Kang MinSeok" as
Patchstack writes it, "MinSeok Kang" as WPScan does), fetches each unknown CVE
record from the CVE Services API, keeps only records whose credits name the
finder, and adds them to the VULNS table plus every CVE count and ID list on
the page.

Usage: python3 tools/cve_sync.py index.html
Prints the added CVE IDs (one per line); prints nothing when there is nothing new.
"""
import html
import json
import re
import sys
import urllib.request

QUERIES = ("Kang MinSeok", "MinSeok Kang")
SEARCH_URL = "https://www.cve.org/restapiv1/search"
RECORD_URL = "https://cveawg.mitre.org/api/cve/{}"
UA = "portfolio-cve-sync/1.0"


def http_json(url, body=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, headers={
        "content-type": "application/json", "accept": "application/json", "user-agent": UA})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.load(r)


def credits_finder(value):
    """True when a credit names the finder, in either name order."""
    words = set(re.findall(r"[a-z]+", value.lower()))
    return {"kang", "minseok"} <= words


def search_ids():
    ids = set()
    for query in QUERIES:
        start = 0
        while True:
            d = http_json(SEARCH_URL, {"query": query, "from": start, "size": 200,
                                       "sort": {"property": "cveId", "order": "desc"}})
            for hit in d.get("data", []):
                ids.add(hit["_source"]["cveMetadata"]["cveId"])
            start += 200
            if start >= int(d.get("resultsTotal", 0)):
                break
    return ids


def first_score(containers):
    for cont in containers:
        for metric in cont.get("metrics", []):
            for v in metric.values():
                if isinstance(v, dict) and "baseScore" in v:
                    return str(v["baseScore"])
    return ""


def first_cwe(containers):
    for cont in containers:
        for pt in cont.get("problemTypes", []):
            for d in pt.get("descriptions", []):
                m = re.search(r"CWE-(\d+)", d.get("cweId") or d.get("description", ""))
                if m:
                    return int(m.group(1))
    return 0


def to_row(cve_id):
    """Return a VULNS row for the record, or None if the finder is not credited."""
    c = http_json(RECORD_URL.format(cve_id))
    cna = c["containers"]["cna"]
    if not any(credits_finder(cr.get("value", "")) for cr in cna.get("credits", [])):
        return None
    date = c["cveMetadata"]["datePublished"][:10]
    aff = cna["affected"][0]
    product = html.unescape(aff.get("product", ""))
    ver = (aff.get("versions") or [{}])[0]
    if ver.get("lessThanOrEqual"):
        product += " ≤ " + ver["lessThanOrEqual"]
    elif ver.get("lessThan"):
        product += " < " + ver["lessThan"]
    title = html.unescape(cna.get("title", ""))
    m = re.search(r" - (.+?)(?: vulnerability)?$", title)
    vtype = m.group(1) if m else "Vulnerability"
    # The CNA's own score and CWE first; WPScan records carry them only in
    # CISA's ADP container, or as text in the description.
    containers = [cna] + c["containers"].get("adp", [])
    score = first_score(containers)
    cwe = first_cwe(containers)
    return [date, cve_id, product, vtype, score or "-", cwe]


def main(path):
    s = open(path, encoding="utf-8").read()
    m = re.search(r"const VULNS=\[\n(.*?)\n\];", s, re.S)
    rows = [json.loads(l.strip().rstrip(",")) for l in m.group(1).split("\n")]
    have = {r[1] for r in rows}

    added = []
    for cve_id in sorted(search_ids() - have):
        row = to_row(cve_id)
        if row:
            rows.append(row)
            added.append(cve_id)
    if not added:
        return

    num = lambda r: [int(x) for x in r[1].split("-")[1:]]
    rows.sort(key=num)
    body = ",\n".join(" " + json.dumps(r, ensure_ascii=False, separators=(",", ":"))
                      for r in rows)
    s = s[:m.start(1)] + body + s[m.end(1):]

    n, ids = len(rows), [r[1] for r in rows]
    link = lambda i: f'<a href="#cve" style="color:var(--mint);white-space:nowrap">{i}</a>'
    subs = [
        (r"CVE \d+건\((.*?)\)에 발견자로", f"CVE {n}건(" + ", ".join(map(link, ids)) + ")에 발견자로"),
        (r'취약점 \d+건 CVE 등재 \((.*?)\)"', f"취약점 {n}건 CVE 등재 (" + ", ".join(ids) + ')"'),
        (r"<b>\d+</b><span>건 CVE 등재", f"<b>{n}</b><span>건 CVE 등재"),
        (r"CVE \d+건 · ", f"CVE {n}건 · "),
        (r"을 통해 CVE \d+건에", f"을 통해 CVE {n}건에"),
    ]
    for pat, rep in subs:
        s, k = re.subn(pat, lambda _: rep, s, count=1)
        if k != 1:
            sys.exit(f"pattern not found: {pat}")
    open(path, "w", encoding="utf-8").write(s)
    print("\n".join(added))


if __name__ == "__main__":
    main(sys.argv[1])
