"""Cek cepat: python test.py"""
import io, json, os, tempfile, threading, urllib.request, zipfile

os.environ["DATA_DIR"] = tempfile.mkdtemp()
os.environ["ADMIN_PASSWORD"] = "rahasia"
import impor
import server

httpd = server.ThreadingHTTPServer(("127.0.0.1", 0), server.Handler)
threading.Thread(target=httpd.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{httpd.server_port}"


def call(path, body=None, password=None, expect=200):
    req = urllib.request.Request(BASE + path, json.dumps(body or {}).encode(),
                                 {"X-Password": password} if password else {})
    try:
        with urllib.request.urlopen(req) as r:
            status, data = r.status, json.load(r)
    except urllib.error.HTTPError as e:
        status, data = e.code, json.load(e)
    assert status == expect, (path, status, data)
    return data


def adm(action, body=None, **kw):
    return call("/api/admin/" + action, body, "rahasia", **kw)


call("/api/admin/state", password="salah", expect=401)

q = {"text": "1+1?", "options": ["1", "2", "", ""], "answer": 1, "seconds": 15}
adm("save", {"name": "x", "questions": [dict(q, answer=None)]}, expect=400)
pid = adm("save", {"name": "MTK", "questions": [q] * 5})["id"]
code = adm("open", {"id": pid})["code"]
assert call("/api/cek", {"code": code})["name"] == "MTK"
call("/api/cek", {"code": "000000"}, expect=404)
tok = call("/api/join", {"code": code, "name": "=Andi", "avatar": {"hair": 2, "pantsColor": 4, "x": "<"}})["token"]
assert server.DB["rooms"][code]["players"][tok]["avatar"] == {"hair": 2, "pantsColor": 4}
call("/api/join", {"code": code, "name": "=andi"}, expect=400)
for n in range(1, 4):  # tiga kali salah = gugur
    s = call("/api/next", {"token": tok})
    assert "answer" not in json.dumps(s["options"]) and len(s["options"]) == 2
    wrong = next(i for i, o in enumerate(s["options"]) if o["text"] == "1")
    r = call("/api/answer", {"token": tok, "number": n, "choice": wrong})
    assert not r["correct"] and r["pending"] and r["me"]["lives"] == 3 - (n - 1)  # hukuman belum dipilih
    call("/api/answer", {"token": tok, "number": n, "choice": wrong}, expect=409)
    assert call("/api/penalty", {"token": tok, "mode": "nyawa"})["me"]["lives"] == 3 - n
    call("/api/penalty", {"token": tok, "mode": "nyawa"}, expect=409)  # sudah dipilih
assert call("/api/next", {"token": tok})["done"]
call("/api/avatar", {"token": tok, "avatar": {"top": 3}}, expect=409)  # sudah menjawab
tok2 = call("/api/join", {"code": code, "name": "Sari"})["token"]
call("/api/avatar", {"token": tok2, "avatar": {"top": 3, "bad": 1, "hair": 99}})
assert server.DB["rooms"][code]["players"][tok2]["avatar"] == {"top": 3}
s = call("/api/next", {"token": tok2})
right = next(i for i, o in enumerate(s["options"]) if o["text"] == "2")
r = call("/api/answer", {"token": tok2, "number": 1, "choice": right})
assert r["correct"] and r["me"]["grade"] == 20 and r["me"]["score"] > 100
assert r["me"]["bossSize"] == 3 and r["me"]["bossHits"] == 0  # soal 1 dari 5 bukan soal bos
fake = {"questions": [0] * 5, "closed": False}
hit = {"name": "", "avatar": {}, "lives": 3, "score": 0, "answers": [{"ok": True}] * 4}
assert server.public_player(fake, hit)["bossHits"] == 2
dash = call("/api/dashboard", {"code": code})
assert dash["rows"][0]["name"] == "Sari" and "\"answer\"" not in json.dumps(dash) and "\"token\"" not in json.dumps(dash)
assert call("/api/board", {"token": tok2})["rows"][0]["name"] == "Sari"
room = adm("room", {"code": code, "origin": "https://contoh.test"})
assert room["qr"].startswith("<svg") and len(room["rows"]) == 2
assert "'=Andi" in adm("csv", {"code": code})["csv"]
# salah + pilih hukuman skor: skor turun 100 (min 0), nyawa tetap, nilai tetap dihitung salah
before = call("/api/board", {"token": tok2})["rows"][0]["score"]
s = call("/api/next", {"token": tok2})
wrong = next(i for i, o in enumerate(s["options"]) if o["text"] == "1")
call("/api/answer", {"token": tok2, "number": 2, "choice": wrong})
me = call("/api/penalty", {"token": tok2, "mode": "skor"})["me"]
assert me["score"] == before - 100 and me["lives"] == 3 and me["right"] == 1 and me["answered"] == 2
# skor 0 lalu salah + hukuman skor: skor jadi minus, nyawa tetap
tok3 = call("/api/join", {"code": code, "name": "Minus"})["token"]
s = call("/api/next", {"token": tok3})
wrong = next(i for i, o in enumerate(s["options"]) if o["text"] == "1")
call("/api/answer", {"token": tok3, "number": 1, "choice": wrong})
me = call("/api/penalty", {"token": tok3, "mode": "skor"})["me"]
assert me["score"] == -100 and me["lives"] == 3 and me["right"] == 0
# waktu habis dihitung salah
server.DB["rooms"][code]["players"][tok2]["current"] = None
call("/api/next", {"token": tok2})
server.DB["rooms"][code]["players"][tok2]["current"]["start"] -= 100
assert call("/api/next", {"token": tok2})["me"]["lives"] == 2
adm("close", {"code": code})
call("/api/join", {"code": code, "name": "Telat"}, expect=404)
for bad in ("/asset/../server.py", "/asset/../data/db.json", "/server.py", "/../server.py", "/img/../db.json", "/db.json"):
    try:
        urllib.request.urlopen(BASE + bad)
        raise AssertionError(bad)
    except urllib.error.HTTPError as e:
        assert e.code == 404

# impor teks dan DOCX (nomor manual dan penomoran otomatis Word)
p = impor.parse("1. Ibu kota?\nA. Bogor   B. Bandung\nC. Subang\nD. Bekasi\nJawaban: B".splitlines())
assert p[0]["answer"] == 1 and p[0]["options"] == ["Bogor", "Bandung", "Subang", "Bekasi"], p
import docx
from PIL import Image
png = io.BytesIO()
Image.new("RGB", (20, 20), "red").save(png, "PNG")
png.seek(0)
d = docx.Document()
d.add_paragraph("1. Gambar apa ini?")
d.add_picture(png)
for t in ("A. Merah", "B. Biru", "Jawaban: A"):
    d.add_paragraph(t)
d.add_paragraph("Soal otomatis", style="List Number")
d.add_paragraph("A. ya")
out = io.BytesIO()
d.save(out)
got = impor.docx(out.getvalue(), server.save_image)
assert got[0]["image"].startswith("/img/") and got[0]["answer"] == 0, got
assert len(got) == 2 and got[1]["text"] == "Soal otomatis", got
# semua tempat monster di tiap peta harus bisa dicapai
import pathlib, re
src = pathlib.Path(server.ROOT / "static/play.js").read_text()
maps = re.findall(r"^  \[('.{7}'(?:, '.{7}'){6})\],$", src, re.M)
assert len(maps) == 6
for block in maps:
    grid = "".join(re.findall(r"'(.{7})'", block))
    seen, todo = set(), [max(0, grid.find("S"))]
    while todo:
        i = todo.pop()
        if i in seen or grid[i] == "#":
            continue
        seen.add(i)
        todo += [n for n in (i - 7, i + 7, i - 1 if i % 7 else -1, i + 1 if i % 7 < 6 else -1) if 0 <= n < 49]
    assert all(grid.index(c) in seen for c in "123456"), grid
call("/api/admin/pdf", {"data": "aGFsbG8="}, "rahasia", expect=400)  # bukan PDF
for page in ("/hasil", "/dashboard", "/admin", "/"):
    with urllib.request.urlopen(BASE + page) as r:
        assert r.status == 200 and b"<html" in r.read(400), page
with urllib.request.urlopen(BASE + "/asset/monster/naga/naga-tubuh.png") as r:
    assert r.read(8) == b"\x89PNG\r\n\x1a\n"
art = (server.ROOT / "static/art.js").read_text()
folders = dict(re.findall(r"(\w+):'((?:karakter|monster)/\w+)'", art))
assert folders and all(list((server.ROOT / "asset" / d).glob(k + "*.png")) for k, d in folders.items())
httpd.shutdown()
print("SEMUA LULUS")
