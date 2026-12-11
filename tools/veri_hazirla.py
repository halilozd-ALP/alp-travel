"""Türkiye geneli yer verisini OpenStreetMap'ten (Overpass) indirip veri/*.json dosyalarına yazar.
GitHub Actions ile ayda bir çalışır. Biçim: [[enlem, boylam, ad, tür], ...]"""
import json, os, sys, time, urllib.request, urllib.parse
os.makedirs('veri', exist_ok=True)

SERVERS = ["https://overpass-api.de/api/interpreter", "https://overpass.private.coffee/api/interpreter",
           "https://maps.mail.ru/osm/tools/overpass/api/interpreter"]
AREA = 'area["ISO3166-1"="TR"][admin_level=2]->.tr;'

def t(k, vals, types="nwr", extra=""):
    return [f'{types}["{k}"="{v}"]{extra}(area.tr);' for v in vals]

CATS = {
    "kamp": t("tourism", ["camp_site", "caravan_site"]),
    "tarih": t("historic", ["castle", "ruins", "archaeological_site", "fort", "city_gate", "monument"], extra='["name"]')
             + t("tourism", ["museum"], "node") + t("tourism", ["museum"], "wr"),
    "gorulecek": t("tourism", ["attraction", "viewpoint"]) + t("natural", ["waterfall", "cave_entrance"], "node")
                 + t("natural", ["spring"], "node", '["name"]'),
    "gol": t("water", ["lake", "reservoir", "lagoon"], "wr", '["name"]') + t("water", ["pond"], "wr", '["name"]')
           + t("waterway", ["dam"], "way", '["name"]'),
    "avlak": ['nwr["name"~"[Aa]vla[kğ]"](area.tr);', 'nwr["boundary"="hunting"](area.tr);', 'node["leisure"="hunting_stand"](area.tr);',
              'wr["boundary"="national_park"](area.tr);', 'wr["boundary"="protected_area"](area.tr);', 'wr["leisure"="nature_reserve"](area.tr);'],
    "otel": t("tourism", ["hotel", "guest_house", "hostel", "motel", "chalet"]),
}

def subtype(tags):
    for k in ("tourism", "historic", "natural", "water", "waterway", "boundary", "leisure", "landuse", "amenity"):
        if k in tags: return f"{k}={tags[k]}"
    return ""

def fetch(q):
    last = None
    for attempt in range(6):
        url = SERVERS[attempt % len(SERVERS)]
        try:
            data = urllib.parse.urlencode({"data": q}).encode()
            req = urllib.request.Request(url, data=data, headers={"User-Agent": "alp-travel-data-builder"})
            with urllib.request.urlopen(req, timeout=900) as r:
                j = json.load(r)
            if "elements" in j and not (j.get("remark") and "error" in j.get("remark", "").lower()):
                return j["elements"]
            last = j.get("remark")
        except Exception as e:
            last = e
        print("  tekrar deneniyor:", last, file=sys.stderr); time.sleep(30)
    raise RuntimeError(last)

import glob
only = sys.argv[1:]
for cat, parts in CATS.items():
    if only and cat not in only: continue
    print("indiriliyor:", cat, flush=True)
    els, ok = [], 0
    # her parçayı ayrı sor: büyük sorgular sunucuda zaman aşımına uğruyor
    for part in parts:
        q = f'[out:json][timeout:800];{AREA}({part});out tags center;'
        try:
            els += fetch(q); ok += 1
        except Exception as e:
            print(f'  parça atlandı ({part[:60]}): {e}', flush=True)
        time.sleep(15)
    if not ok:
        print(f'  {cat} atlandı', flush=True); continue
    rows, seen = [], set()
    for el in els:
        tags = el.get("tags", {})
        lat = el.get("lat", el.get("center", {}).get("lat")); lon = el.get("lon", el.get("center", {}).get("lon"))
        if lat is None: continue
        name = tags.get("name:tr") or tags.get("name") or ""
        key = (round(lat, 4), round(lon, 4), name)
        if key in seen: continue
        seen.add(key)
        extra = {}
        for k_src, k_dst in (("phone", "tel"), ("website", "web"), ("opening_hours", "saat"), ("fee", "ucret"), ("drinking_water", "su"), ("toilets", "wc")):
            if k_src in tags: extra[k_dst] = tags[k_src][:120]
        row = [round(lat, 5), round(lon, 5), name[:80], subtype(tags)]
        if extra: row.append(extra)
        rows.append(row)
    rows.sort(key=lambda r: (r[0], r[1]))
    try:
        old = len(json.load(open(f"veri/{cat}.json", encoding="utf-8")))
    except Exception:
        old = 0
    if len(rows) < old * 0.5:
        print(f"  {cat}: yeni liste ({len(rows)}) eskisinden çok küçük ({old}), eski korunuyor", flush=True); continue
    with open(f"veri/{cat}.json", "w", encoding="utf-8") as f:
        json.dump(rows, f, ensure_ascii=False, separators=(",", ":"))
    print(f"  {cat}: {len(rows)} yer ({ok}/{len(parts)} parça)", flush=True)
    time.sleep(10)

json.dump({"tarih": time.strftime("%Y-%m-%d")}, open("veri/surum.json", "w"))
