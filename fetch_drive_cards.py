#!/usr/bin/env python3
# Telecharge et recadre automatiquement les 21 portraits depuis le dossier Google Drive partage
# dans www/assets/cards/<id>.jpg afin que l'APK compile fonctionne 100 % hors ligne.
import os
import io
import urllib.request
from PIL import Image

OUT_DIR = os.path.join("www", "assets", "cards")
os.makedirs(OUT_DIR, exist_ok=True)

DRIVE_CARDS = {
    "aurore_fl":            "1pDfkyD49RL5yupPaeIzysexjZWrUDhh0",
    "romain_boulangerie":   "19iJ1xzMhroWnlY4xqGHjxhfd3TvpTC1q",
    "elyes_frais":          "1MSqBByw_Goa35gM5C424iWtKA-IOPnyn",
    "renaud_fl":            "1zpdAIZ5VeGrqpoBnwzi5GF0TcPX0lhF8",
    "pierre_boucherie":     "1cLwoY73tMl0qMUtrh_H63ZeF0y5p2glC",
    "altin_liquide":        "1-vQRDDs4yiI3v6V9taOJmN0gKSIb_Jv4",
    "nathalie_fromagerie":  "1rX17ApiSts8piKrMBy5xLRdX5ywGOIBW",
    "muriel_boulangerie":   "1tQZcEJTlu_5MXlZN9NJ5fmtnTg8_NDvm",
    "sylvie_epicerie":      "13nKnqLuvJpsvGVeP08Z4VVDViEje9ezx",
    "sylvie_fl":            "1_wUhn2Q33xtmYz1OLua0C-swCTWG8nLZ",
    "enzo_boucherie":       "1wtqrZKCZQX5f03DGuGWPAp7ZBzziChE-",
    "jeremi_frais":         "1DzqyWc1r1b_m111PFPmEKsFYnxUCQEjt",
    "pierre_hygiene":       "1z-ISghK-A3qJwQt2xobATEMwtCXR_5Pe",
    "nathalie_bazar":       "13rwrtNQYnnQsY4e59Z8UfWDwyyaY7nNf",
    "manon_bazar":          "1SG35WzUKJmL7847FVtJAWZWPqumuZlVp",
    "roco":                 "1qZVCYOJBR7pPSzEywvVTtyLIjK0nP0er",
    "isabelle_epicerie":    "1EEJdJWpthX8GFqUrJqNg0XOLrbKDcAIH",
    "christophe_boucherie": "1gPcH0yvUGy_XCPyz5idzqHHMb3O0kUSo",
    "matthieu_epicerie":    "1HFgAVbsb1rvj1P2_d7bpVmMJ1R55fSuA",
    "kevin_liquide":        "13kT7HhepTUYS6rCDXyvl3BPnYpxKBuMJ",
    "m_ricoteau":           "1La4x2ir17WEgs3HmS9TURGQhlNhXATQg"
}

def download_bytes(file_id):
    urls = [
        f"https://lh3.googleusercontent.com/d/{file_id}=w1200",
        f"https://drive.google.com/thumbnail?id={file_id}&sz=w1200",
        f"https://drive.google.com/uc?export=download&id={file_id}",
    ]
    for url in urls:
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=20) as resp:
                data = resp.read()
                if len(data) > 5000 and not data.lstrip().startswith(b"<"):
                    return data
        except Exception:
            continue
    return None

def crop_portrait(img):
    w, h = img.size
    ratio = h / float(w)
    if ratio >= 1.92:
        box = (int(w * 0.11), int(h * 0.195), int(w * 0.89), int(h * 0.658))
    elif ratio >= 1.52:
        box = (int(w * 0.11), int(h * 0.155), int(w * 0.89), int(h * 0.685))
    else:
        return img
    return img.crop(box)

ok = 0
for emp_id, fid in DRIVE_CARDS.items():
    out_path = os.path.join(OUT_DIR, f"{emp_id}.jpg")
    if os.path.exists(out_path) and os.path.getsize(out_path) > 15000:
        ok += 1
        continue
    raw = download_bytes(fid)
    if not raw:
        print(f"[WARN] Impossible de telecharger {emp_id}")
        continue
    try:
        im = Image.open(io.BytesIO(raw)).convert("RGB")
        im = crop_portrait(im)
        if im.width > 640:
            im = im.resize((640, int(im.height * (640 / im.width))), Image.Resampling.LANCZOS)
        im.save(out_path, "JPEG", quality=86, optimize=True)
        print(f"[OK] {emp_id}.jpg ({im.size}, {os.path.getsize(out_path)} octets)")
        ok += 1
    except Exception as e:
        print(f"[WARN] Erreur traitement {emp_id}: {e}")

print(f"Termine : {ok}/{len(DRIVE_CARDS)} portraits Drive prets dans {OUT_DIR}.")
