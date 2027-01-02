"""
Simpan data satu tahun (selain tahun utama) untuk pilihan tahun di situs:
  js/data-tahun/<YYYY>/{haul,batu,lt,peta,petalt}.json
Sumber: cache dashboard lokal (Tools/cache/<YYYY>/*.html) hasil build_gabungan.py.
Dipanggil upload_github.ps1:  python siapkan_tahun.py <folder cache> <YYYY>
File hanya ditulis ulang bila datanya berubah (jam pembuatan diabaikan).
"""
import json
import os
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", ".."))
SUMBER = {"haul": ("haul.html", "const DATA = "), "batu": ("batu.html", "const DATA = "),
          "lt": ("lt.html", "const DATA = "), "peta": ("peta.html", "const P = "),
          "petalt": ("peta_lt.html", "const P = ")}


def inti(d):
    """Isi tanpa jam pembuatan / jam ubah file (pembanding)."""
    d = dict(d)
    d.pop("gen", None)
    if isinstance(d.get("meta"), dict):
        d["meta"] = {k: v for k, v in d["meta"].items() if k not in ("generated", "sourceModified")}
    return d


def main(cache, tahun):
    baru = {}
    for tab, (nama, tanda) in SUMBER.items():
        t = open(os.path.join(cache, nama), encoding="utf-8").read()
        i = t.find(tanda)
        if i < 0:
            raise SystemExit("data tidak ditemukan di " + nama)
        baru[tab] = json.JSONDecoder().raw_decode(t[i + len(tanda):])[0]
    if baru["haul"]["meta"]["year"] != tahun:
        raise SystemExit("data cache tahun %s, bukan %d" % (baru["haul"]["meta"]["year"], tahun))
    dest = os.path.join(ROOT, "js", "data-tahun", str(tahun))
    os.makedirs(dest, exist_ok=True)
    for tab, d in baru.items():
        p = os.path.join(dest, tab + ".json")
        if os.path.exists(p) and inti(json.load(open(p, encoding="utf-8"))) == inti(d):
            print("  %-7s %d tetap" % (tab, tahun))
            continue
        with open(p, "w", encoding="utf-8", newline="\n") as f:
            json.dump(d, f, ensure_ascii=False, separators=(",", ":"))
        print("  %-7s %d diperbarui" % (tab, tahun))


if __name__ == "__main__":
    main(sys.argv[1], int(sys.argv[2]))
