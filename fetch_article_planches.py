#!/usr/bin/env python3
# Telecharge automatiquement les 48 planches d'articles dans www/assets/articles/
# pour un fonctionnement 100 % local hors-ligne et embarque dans l'APK Android.
import os
import urllib.request

OUT_DIR = os.path.join("www", "assets", "articles")
os.makedirs(OUT_DIR, exist_ok=True)

PLANCHES = [
  [
    "1797187210593.jpg",
    "16i3HUTs2E9yEfFf39E5bxUZSmeVWjSQp"
  ],
  [
    "1797187215655.jpg",
    "1Xsp5DhugMQCrGai8pTxZZ66w9DMTJ6PX"
  ],
  [
    "1797187218690.jpg",
    "1oRTYOFSMRUGENrhnO-TwoqQJp3XPO_X0"
  ],
  [
    "1797187221637.jpg",
    "11ABfFv36ghj-J7rotweTnZhriSgbCCfp"
  ],
  [
    "1797187294836.jpg",
    "1m8pSVBGcxrLBlNyQ6TSjzbnCzasJ1HSv"
  ],
  [
    "1797187297881.jpg",
    "1_RQhjportuLL7VEKK6YFYtUm7V2kR_0z"
  ],
  [
    "1797187300191.jpg",
    "1uSmYw19guudXLkDwBjIZgstn2SiiUDxk"
  ],
  [
    "1797187302487.jpg",
    "1kAwZKrm_QatyvtY8Y06ySAzVFfdUgM6v"
  ],
  [
    "1797187377223.jpg",
    "1Rio5_IUfK05efwHeZ_WkUWZWT_jftWPh"
  ],
  [
    "1797187382178.jpg",
    "1lN6_twHjKeYY_ZZ5LCvXdhZdHawqWplu"
  ],
  [
    "1797187384871.jpg",
    "1Oor6rTnTOFKUi-bP10vpc7xIzbRMMFup"
  ],
  [
    "1797187387539.jpg",
    "1-XRBqrRaX8Vj3BeSJdnj1bI9ROfKzW20"
  ],
  [
    "1797187442094.jpg",
    "1sddcQq0prcZIzMAbztqsNNlwvo9io3Bs"
  ],
  [
    "1797187443874.jpg",
    "1EZW00zlJMhQs4Hb4kbdi9pRHwDAbIaoT"
  ],
  [
    "1797187447118.jpg",
    "1-dS4JjYoT701yfywMDUYOPyz9QfpcnnU"
  ],
  [
    "1797187450152.jpg",
    "18t6VXR1BecCfTuC3ZWY39iFU1P1KcWN3"
  ],
  [
    "1797187503494.jpg",
    "1APIayC3Uz6-JcEtCtpJGmynD-ZaOzu2r"
  ],
  [
    "1797187505060.jpg",
    "1gORdW2r8pF0YCKqlKOIeRblUaU9eSaF9"
  ],
  [
    "1797187507625.jpg",
    "1biKrZQv6qVVU4mrbgQwQwxgzxgCbRva6"
  ],
  [
    "1797187509556.jpg",
    "16ayWno9YS9xB618TIjA8__S2Bizk17Ol"
  ],
  [
    "1797187665741.jpg",
    "18p_uOZZwEx8ITOK6w7T5b-L47dM90PQU"
  ],
  [
    "1797187668576.jpg",
    "1kR_dBIFn2sRA9966QWqpv13XdlE9waAe"
  ],
  [
    "1797187671136.jpg",
    "1GQ8EBNxe2a8GrYmiRlttx-Rkxfac1YUq"
  ],
  [
    "1797187673832.jpg",
    "1Pn0PE_CH8Q-uEMUEBh2SOJWqjhqWwDZS"
  ],
  [
    "1797187774402.jpg",
    "1YsCdRbF56nAl7KS1j3xne4eoXU_KHH9s"
  ],
  [
    "1797187776137.jpg",
    "1xCHpdfiBCoF44qUFIIz5nrYuLY3u5bqN"
  ],
  [
    "1797187779358.jpg",
    "1oFja5iPesKMk_NJf7vYaG29PYKdN5cSJ"
  ],
  [
    "1797187782421.jpg",
    "1qrXRBcVpDBMtIIYcdpTQG2pzB9jyNStt"
  ],
  [
    "1797188004753.jpg",
    "14CnvM3S9MGY4sl4FQzZ5k_ofAiO9nbMy"
  ],
  [
    "1797188008388.jpg",
    "1htP8_yaPil2sd1zcUkHCfNSnsPOpeZ_1"
  ],
  [
    "1797188011482.jpg",
    "1dz6dRvH2CNLrFxL8cnCd4m_e3-TaCevh"
  ],
  [
    "1797188014710.jpg",
    "19R34YCmDU7jzhdH3Kd0HDoYZNK0qAhXF"
  ],
  [
    "1797188101339.jpg",
    "164Og1IfO5gxCoqujlDJ-Y_TfWbb-xSr8"
  ],
  [
    "1797188104147.jpg",
    "1Lejp9uCLCX81z8VJ91-BoFpNKOvGMKrY"
  ],
  [
    "1797188107817.jpg",
    "1-tJvZhBax_3TmKdq6x10_HrJG9qM9jPM"
  ],
  [
    "1797188110328.jpg",
    "1d0K6-0uB_NqjMsEOiRgRJ5EKPpwNLfz_"
  ],
  [
    "1797188251880.jpg",
    "138sWNMnk9LmzCDAJqsQFaZ96hM5IktUE"
  ],
  [
    "1797188253613.jpg",
    "1Ra-M-ZTutbLsD08UL7dkylo7Ahri13_T"
  ],
  [
    "1797188256043.jpg",
    "1NS6GSdyRvYUe9jaDumFbUduvm9gRYWP2"
  ],
  [
    "1797188258567.jpg",
    "1BZKiVcaMT4dHs6RYbk2yZeMGB09Kj2fv"
  ],
  [
    "1797189338092.jpg",
    "10lbeDFzYe6rIxP0weug2aG6HLLnugb-8"
  ],
  [
    "1797189340772.jpg",
    "1OnF_3Sw1c9tJSIfuQr6tjj_FCYKKIAbb"
  ],
  [
    "1797189342078.jpg",
    "11kMK8qUcpR20vk4SqsjngwcZabsVO0OI"
  ],
  [
    "1797189345000.jpg",
    "1A9Q8MWYnVHSHM6gsYBBi4osN9G_Ww3yf"
  ],
  [
    "1797189495629.jpg",
    "1Xl0GXNEcdKcfW0kXnNvrnjc6TLAOlI2w"
  ],
  [
    "1797189498398.jpg",
    "1h-mKw7LKe7I8Ro5JokakBX27NPQgpIMn"
  ],
  [
    "1797189501342.jpg",
    "1lmiyhBfYSpOHGx4BZfDB461qXjLD1Ycd"
  ],
  [
    "1797189503717.jpg",
    "12rE1yJkZLdyEAh3xWSjKEfMLgykh2ZXF"
  ]
]

def download_file(file_id, out_path):
    urls = [
        f"https://lh3.googleusercontent.com/d/{file_id}=w1400",
        f"https://drive.google.com/thumbnail?id={file_id}&sz=w1400",
        f"https://drive.google.com/uc?export=download&id={file_id}",
    ]
    for url in urls:
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=25) as resp:
                data = resp.read()
                if len(data) > 10000 and not data.lstrip().startswith(b"<"):
                    with open(out_path, "wb") as f:
                        f.write(data)
                    return len(data)
        except Exception:
            continue
    return 0

ok = 0
for idx, (fname, fid) in enumerate(PLANCHES, 1):
    out_path = os.path.join(OUT_DIR, fname)
    if os.path.exists(out_path) and os.path.getsize(out_path) > 10000:
        ok += 1
        continue
    sz = download_file(fid, out_path)
    if sz > 0:
        print(f"[OK {idx:02d}/48] {fname} ({sz // 1024} Ko)")
        ok += 1
    else:
        print(f"[WARN {idx:02d}/48] Echec telechargement {fname}")

print(f"Termine : {ok}/48 planches d'articles pretes en local dans {OUT_DIR}.")
