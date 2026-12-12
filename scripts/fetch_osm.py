#!/usr/bin/env python3
"""Download every named restaurant, café, bakery, winery, beach, historic site, museum,
viewpoint, attraction, waterfall and peak in Cyprus from OpenStreetMap (Overpass API)
and save them as small tile files the game loads instantly: data/osm/<tile>.json.

Runs daily from .github/workflows/places.yml, so the game's places stay current
without every player's phone querying the busy public Overpass servers.
Standard library only."""
import json, math, os, sys, time, urllib.parse, urllib.request
from datetime import datetime, timezone

BBOX = "34.45,32.15,35.75,34.65"
QUERY = f"""[out:json][timeout:900][maxsize:536870912][bbox:{BBOX}];
(
  node["amenity"~"^(restaurant|cafe)$"]["name"];
  way["amenity"~"^(restaurant|cafe)$"]["name"];
  node["shop"~"^(bakery|pastry)$"]["name"];
  nwr["craft"="winery"]["name"];
  nwr["natural"="beach"]["name"];
  nwr["historic"~"^(castle|archaeological_site|monastery|ruins)$"]["name"];
  nwr["tourism"~"^(museum|viewpoint|attraction)$"]["name"];
  node["waterway"="waterfall"]["name"];
  node["natural"="peak"]["name"];
);
out center tags;"""
SERVERS = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.private.coffee/api/interpreter",
    "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
]
OUT = os.path.join(os.path.dirname(__file__), "..", "data", "osm")


def fetch():
    body = urllib.parse.urlencode({"data": QUERY}).encode()
    for attempt in range(8):
        url = SERVERS[attempt % len(SERVERS)]
        try:
            req = urllib.request.Request(url, data=body, headers={"User-Agent": "CyprusQuest/1.0 (github.com/nikogior/road-wars)", "Content-Type": "application/x-www-form-urlencoded"})
            with urllib.request.urlopen(req, timeout=960) as r:
                data = json.loads(r.read().decode("utf-8"))
            if data.get("elements"):
                print(f"{url}: {len(data['elements'])} elements")
                return data["elements"]
            print(f"{url}: empty answer ({data.get('remark', '')[:120]})")
        except Exception as e:  # busy server, timeout or HTML error page
            print(f"{url}: {e}")
        time.sleep(min(300, 20 * 2 ** attempt))
    sys.exit("Overpass did not answer; keeping yesterday's places.")


def cat(t):
    a, s = t.get("amenity"), t.get("shop")
    if a == "restaurant": return "taste"
    if a == "cafe" or s in ("bakery", "pastry"): return "cafe"
    if t.get("craft") == "winery": return "wine"
    if t.get("natural") == "beach": return "beach"
    h = t.get("historic")
    if h == "castle": return "castle"
    if h in ("archaeological_site", "ruins"): return "ancient"
    if h == "monastery": return "faith"
    tour = t.get("tourism")
    if tour == "museum": return "museum"
    if tour == "viewpoint": return "view"
    if t.get("waterway") == "waterfall" or t.get("natural") == "peak": return "nature"
    if tour == "attraction": return "sight"
    return None


def clean(s, n):
    return "".join(ch for ch in (s or "") if ch >= " ")[:n]


def main():
    tiles, n = {}, 0
    for el in fetch():
        t = el.get("tags") or {}
        c = cat(t)
        lat = el.get("lat", (el.get("center") or {}).get("lat"))
        lng = el.get("lon", (el.get("center") or {}).get("lon"))
        if not c or lat is None:
            continue
        name_en, name = t.get("name:en"), t.get("name")
        web = t.get("website") or t.get("contact:website") or ""
        rec = {"id": f"o{el['type'][0]}{el['id']}", "n": clean(name_en or name, 60), "c": c, "lat": round(lat, 5), "lng": round(lng, 5)}
        if name_en and name and name != name_en: rec["loc"] = clean(name, 60)
        if t.get("cuisine"): rec["cu"] = clean(t["cuisine"].replace(";", ", ").replace("_", " "), 60)
        if t.get("opening_hours"): rec["oh"] = clean(t["opening_hours"], 80)
        if web.startswith("https://"): rec["web"] = clean(web, 200)
        if t.get("wikipedia", "").startswith("en:"): rec["wp"] = clean(t["wikipedia"][3:], 80)
        if t.get("ele"): rec["ele"] = clean(t["ele"], 8)
        key = f"{math.floor(lat * 10)}_{math.floor(lng * 10)}"
        tiles.setdefault(key, []).append(rec)
        n += 1
    if n < 500:
        sys.exit(f"Only {n} places came back; not overwriting the saved places.")
    os.makedirs(OUT, exist_ok=True)
    for f in os.listdir(OUT):
        if f.endswith(".json") and f != "index.json" and f[:-5] not in tiles:
            os.remove(os.path.join(OUT, f))
    for key, recs in tiles.items():
        recs.sort(key=lambda r: r["id"])
        with open(os.path.join(OUT, key + ".json"), "w", encoding="utf-8") as f:
            json.dump(recs, f, ensure_ascii=False, separators=(",", ":"))
    index = {"updated": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%MZ"), "total": n, "tiles": {k: len(v) for k, v in sorted(tiles.items())}}
    with open(os.path.join(OUT, "index.json"), "w", encoding="utf-8") as f:
        json.dump(index, f, separators=(",", ":"))
    print(f"Saved {n} places in {len(tiles)} tiles")


if __name__ == "__main__":
    main()
