#!/usr/bin/env python3
"""Server Kuis Dungeon. Hanya pustaka bawaan Python."""
import base64
import csv
import hmac
import io
import json
import os
import random
import secrets
import threading
import time
import zipfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlparse
import xml.etree.ElementTree as ET

import impor
import qr

ROOT = Path(__file__).parent
DATA = Path(os.environ.get("DATA_DIR", ROOT / "data"))
IMG = DATA / "img"
IMG.mkdir(parents=True, exist_ok=True)
DB_FILE = DATA / "db.json"
PASSWORD = os.environ.get("ADMIN_PASSWORD") or secrets.token_urlsafe(8)
LIVES = 3
BOSS = 3  # soal terakhir melawan bos
PENALTY_SCORE = 100  # pengurang skor kalau pemain memilih hukuman skor
AVATAR_KEYS = ("skin", "hair", "color", "eyes", "top", "topColor", "pants", "pantsColor", "shoes",
               "head", "face", "bag", "weapon")
GRACE = 2  # detik toleransi jaringan
MAX_BODY = 30_000_000  # file impor sampai 20 MB (base64 menambah sepertiga)
MAX_PLAYERS = int(os.environ.get("MAX_PLAYERS", 300))  # pemain per room
LOCK = threading.RLock()
# shortcut: satu file JSON ditulis ulang tiap jawaban; pindah ke SQLite bila ratusan pemain sekaligus.
DB = json.loads(DB_FILE.read_text()) if DB_FILE.exists() else {"packs": {}, "rooms": {}}
TYPES = {"png": "image/png", "jpg": "image/jpeg", "gif": "image/gif", "webp": "image/webp",
         "html": "text/html; charset=utf-8", "js": "text/javascript; charset=utf-8", "css": "text/css; charset=utf-8"}


class Bad(Exception):
    def __init__(self, msg, code=400):
        super().__init__(msg)
        self.code = code


def save_db():
    tmp = DB_FILE.with_suffix(".tmp")
    tmp.write_text(json.dumps(DB))
    tmp.replace(DB_FILE)


def save_image(blob):
    ext = ("png" if blob[:8] == b"\x89PNG\r\n\x1a\n" else "jpg" if blob[:3] == b"\xff\xd8\xff"
           else "gif" if blob[:4] == b"GIF8" else "webp" if blob[:4] == b"RIFF" and blob[8:12] == b"WEBP" else "")
    if not ext or len(blob) > 5_000_000:
        return ""
    name = f"{secrets.token_hex(10)}.{ext}"
    (IMG / name).write_bytes(blob)
    return f"/img/{name}"


def clean_questions(items):
    out = []
    for i, q in enumerate(items, 1):
        opts = [str(o).strip()[:500] for o in q.get("options", [])][:4]
        imgs = [str(x) for x in q.get("optionImages", [])][:4]
        opts += [""] * (4 - len(opts))
        imgs += [""] * (4 - len(imgs))
        imgs = [x if x.startswith("/img/") else "" for x in imgs]
        image = str(q.get("image", ""))
        image = image if image.startswith("/img/") else ""
        text = str(q.get("text", "")).strip()[:3000]
        ans = q.get("answer")
        filled = [bool(o or m) for o, m in zip(opts, imgs)]
        if not (text or image):
            raise Bad(f"Soal {i}: pertanyaan masih kosong")
        if sum(filled) < 2:
            raise Bad(f"Soal {i}: isi minimal 2 pilihan")
        if type(ans) is not int or not 0 <= ans < 4 or not filled[ans]:
            raise Bad(f"Soal {i}: kunci jawaban belum dipilih")
        try:
            sec = max(5, min(600, int(q.get("seconds") or 15)))
        except (ValueError, TypeError):
            sec = 15
        out.append({"text": text, "image": image, "options": opts, "optionImages": imgs, "answer": ans, "seconds": sec})
    if not out:
        raise Bad("Paket belum punya soal")
    return out


def find_player(token):
    for code, room in DB["rooms"].items():
        if token in room["players"]:
            return code, room, room["players"][token]
    raise Bad("Sesi tidak ditemukan, gabung lagi dengan kode", 404)


def done(room, p):
    return p["lives"] <= 0 or len(p["answers"]) >= len(room["questions"]) or room["closed"]


def public_player(room, p):
    total = len(room["questions"])
    right = sum(a["ok"] for a in p["answers"])
    return {"name": p["name"], "avatar": p["avatar"], "lives": p["lives"], "score": p["score"],
            "answered": len(p["answers"]), "total": total, "right": right,
            "grade": round(right * 100 / total), "done": done(room, p),
            # answers berurutan, jadi irisan ini adalah jawaban saat melawan bos
            "bossSize": min(BOSS, total), "bossHits": sum(a["ok"] for a in p["answers"][max(0, total - BOSS):])}


def grade(room, p, choice):
    """Nilai soal yang sedang berjalan. choice = indeks tampil, selain itu dianggap tidak menjawab."""
    cur = p["current"]
    q = room["questions"][cur["q"]]
    elapsed = time.time() - cur["start"]
    late = elapsed > q["seconds"] + GRACE
    original = cur["opts"][choice] if type(choice) is int and 0 <= choice < len(cur["opts"]) and not late else None
    ok = original == q["answer"]
    gain = 100 + round(50 * max(0, 1 - elapsed / q["seconds"])) if ok else 0
    p["score"] += gain
    p["answers"].append({"q": cur["q"], "choice": original, "ok": ok})
    p["pending"] = not ok  # salah: pemain memilih hukuman lewat /api/penalty
    p["current"] = None
    return {"correct": ok, "gain": gain, "timeout": original is None, "pending": not ok}


def settle(p, mode="nyawa"):
    """Terapkan hukuman soal salah. Nilai (benar/salah) tidak berubah, hanya nyawa atau skor."""
    if not p.get("pending"):
        return
    p["pending"] = False
    if mode == "skor":
        p["score"] = p["score"] - PENALTY_SCORE
    else:
        p["lives"] -= 1


def clean_avatar(raw):
    raw = raw if isinstance(raw, dict) else {}
    return {k: v for k, v in raw.items() if k in AVATAR_KEYS and type(v) is int and 0 <= v < 10}


def set_avatar(body):
    _, room, p = find_player(str(body.get("token", "")))
    if p["answers"] or p["current"]:
        raise Bad("Penampilan tidak bisa diganti setelah permainan dimulai", 409)
    p["avatar"] = clean_avatar(body.get("avatar"))
    save_db()
    return {}


def join(body):
    code = str(body.get("code", "")).strip()
    name = " ".join(str(body.get("name", "")).split())[:20]
    room = DB["rooms"].get(code)
    if not room or room["closed"]:
        raise Bad("Kode tidak ditemukan atau room sudah ditutup", 404)
    if not name:
        raise Bad("Isi nama dulu")
    if any(p["name"].lower() == name.lower() for p in room["players"].values()):
        raise Bad("Nama sudah dipakai di room ini")
    if len(room["players"]) >= MAX_PLAYERS:
        raise Bad("Room penuh")
    avatar = clean_avatar(body.get("avatar"))
    order = list(range(len(room["questions"])))
    if room["shuffle"]:
        random.shuffle(order)
    token = secrets.token_urlsafe(16)
    room["players"][token] = {"name": name, "avatar": avatar, "lives": LIVES, "score": 0,
                              "order": order, "answers": [], "current": None}
    save_db()
    return {"token": token}


def next_question(body):
    _, room, p = find_player(str(body.get("token", "")))
    settle(p)  # pemain lompat tanpa memilih: nyawa berkurang
    cur = p["current"]
    if cur and time.time() - cur["start"] > room["questions"][cur["q"]]["seconds"] + GRACE:
        grade(room, p, None)
        settle(p)
        save_db()
    if done(room, p):
        return {"done": True, "me": public_player(room, p)}
    if not p["current"]:
        qi = p["order"][len(p["answers"])]
        q = room["questions"][qi]
        opts = [i for i in range(4) if q["options"][i] or q["optionImages"][i]]
        if room["shuffle"]:
            random.shuffle(opts)
        p["current"] = {"q": qi, "opts": opts, "start": time.time()}
        save_db()
    cur = p["current"]
    q = room["questions"][cur["q"]]
    # kunci jawaban tidak pernah dikirim ke pemain
    return {"done": False, "me": public_player(room, p), "number": len(p["answers"]) + 1,
            "text": q["text"], "image": q["image"], "seconds": q["seconds"],
            "left": max(0, q["seconds"] - (time.time() - cur["start"])),
            "options": [{"text": q["options"][i], "image": q["optionImages"][i]} for i in cur["opts"]]}


def penalty(body):
    _, room, p = find_player(str(body.get("token", "")))
    if not p.get("pending"):
        raise Bad("Tidak ada hukuman yang menunggu", 409)
    settle(p, "skor" if body.get("mode") == "skor" else "nyawa")
    save_db()
    return {"me": public_player(room, p)}


def answer(body):
    _, room, p = find_player(str(body.get("token", "")))
    if not p["current"] or room["closed"] or body.get("number") != len(p["answers"]) + 1:
        raise Bad("Soal ini sudah dinilai", 409)
    result = grade(room, p, body.get("choice"))
    save_db()
    return {**result, "me": public_player(room, p)}


def board(body):
    _, room, me = find_player(str(body.get("token", "")))
    rows = [dict(public_player(room, p), you=p is me) for p in room["players"].values()]
    return {"rows": sorted(rows, key=lambda r: -r["score"])}


def cek_room(body):
    room = DB["rooms"].get(str(body.get("code", "")).strip())
    if not room or room["closed"]:
        raise Bad("Kode tidak ditemukan atau room sudah ditutup", 404)
    return {"name": room["name"]}


def dashboard(body):
    # hanya nama, karakter, nyawa, nilai: tidak ada kunci jawaban, jadi aman ditayangkan ke layar kelas
    room = DB["rooms"].get(str(body.get("code", "")).strip())
    if not room:
        raise Bad("Kode tidak ditemukan", 404)
    rows = [public_player(room, p) for p in room["players"].values()]
    return {"name": room["name"], "closed": room["closed"], "total": len(room["questions"]),
            "rows": sorted(rows, key=lambda r: -r["score"])}


def admin(action, body):
    packs, rooms = DB["packs"], DB["rooms"]
    if action == "state":
        return {"packs": [{"id": i, "name": p["name"], "count": len(p["questions"])} for i, p in packs.items()],
                "rooms": [{"code": c, "name": r["name"], "players": len(r["players"]), "closed": r["closed"]}
                          for c, r in rooms.items()]}
    if action == "pack":
        return packs.get(str(body.get("id"))) or {"name": "", "questions": []}
    if action == "save":
        name = str(body.get("name", "")).strip()[:80]
        if not name:
            raise Bad("Isi nama paket")
        pid = str(body.get("id") or "")
        pid = pid if pid in packs else secrets.token_hex(6)
        packs[pid] = {"name": name, "questions": clean_questions(body.get("questions", []))}
        save_db()
        return {"id": pid}
    if action == "delete":
        packs.pop(str(body.get("id")), None)
        save_db()
        return {}
    if action in ("image", "docx", "ocr", "pdf"):
        blob = base64.b64decode(str(body.get("data", "")).split(",")[-1])
        if action == "image":
            if url := save_image(blob):
                return {"url": url}
            raise Bad("Pakai gambar PNG, JPG, GIF, atau WEBP di bawah 5 MB")
        if action == "docx":
            try:
                return {"questions": impor.docx(blob, save_image)}
            except (zipfile.BadZipFile, KeyError, ET.ParseError):
                raise Bad("File bukan DOCX yang valid")
        text = impor.pdf(blob) if action == "pdf" else impor.ocr(blob)
        return {"text": text, "questions": impor.parse(text.splitlines())}
    if action == "parse":
        return {"questions": impor.parse(str(body.get("text", "")).splitlines())}
    if action == "open":
        pack = packs.get(str(body.get("id")))
        if not pack:
            raise Bad("Paket tidak ditemukan", 404)
        code = str(random.randint(100000, 999999))
        while code in rooms:
            code = str(random.randint(100000, 999999))
        rooms[code] = {"name": pack["name"], "questions": pack["questions"], "players": {},
                       "closed": False, "shuffle": bool(body.get("shuffle", True))}
        save_db()
        return {"code": code}
    room = rooms.get(str(body.get("code")))
    if not room:
        raise Bad("Room tidak ditemukan", 404)
    if action == "room":
        url = str(body.get("origin", "")).rstrip("/") + "/?k=" + str(body["code"])
        rows = []
        for p in room["players"].values():
            log = [{"number": a["q"] + 1, "ok": a["ok"],
                    "choice": "-" if a["choice"] is None else "ABCD"[a["choice"]]} for a in p["answers"]]
            rows.append(dict(public_player(room, p), log=log))
        try:
            code_svg = qr.svg(url)
        except ValueError:
            code_svg = ""
        return {"name": room["name"], "closed": room["closed"], "url": url, "qr": code_svg,
                "rows": sorted(rows, key=lambda r: -r["score"])}
    if action == "close":
        room["closed"] = True
        save_db()
        return {}
    if action == "remove":
        rooms.pop(str(body["code"]))
        save_db()
        return {}
    if action == "csv":
        out = io.StringIO()
        w = csv.writer(out)
        n = len(room["questions"])
        w.writerow(["Nama", "Nilai", "Benar", "Dijawab", "Skor", "Nyawa"] + [f"Soal {i + 1}" for i in range(n)])
        for p in room["players"].values():
            s = public_player(room, p)
            given = {a["q"]: ("-" if a["choice"] is None else "ABCD"[a["choice"]]) + (" benar" if a["ok"] else " salah")
                     for a in p["answers"]}
            name = "'" + p["name"] if p["name"][0] in "=+-@" else p["name"]  # cegah formula Excel
            w.writerow([name, s["grade"], s["right"], s["answered"], s["score"], s["lives"]]
                       + [given.get(i, "") for i in range(n)])
        return {"csv": out.getvalue()}
    raise Bad("Aksi tidak dikenal", 404)


class Handler(BaseHTTPRequestHandler):
    timeout = 60

    def reply(self, code, body, ctype="application/json", cache=None):
        if not isinstance(body, bytes):
            body = json.dumps(body).encode()
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Cache-Control", cache or ("no-store" if ctype == "application/json" else "no-cache"))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = urlparse(self.path).path
        if path == "/":
            file = ROOT / "static/index.html"
        elif path == "/hasil":
            file = ROOT / "static/hasil.html"
        elif path == "/dashboard":
            file = ROOT / "static/dashboard.html"
        elif path == "/admin":
            file = ROOT / "static/admin.html"
        elif path.startswith("/asset/"):
            file = (ROOT / path[1:]).resolve()
            # hanya PNG di dalam folder asset, supaya "../" tidak bisa keluar
            if file.suffix != ".png" or not file.is_relative_to((ROOT / "asset").resolve()):
                return self.reply(404, {"error": "Tidak ditemukan"})
        elif path.startswith("/img/"):
            file = IMG / Path(path).name
        else:
            file = ROOT / "static" / Path(path).name
        ext = file.suffix[1:]
        if ext not in TYPES or not file.is_file():
            return self.reply(404, {"error": "Tidak ditemukan"})
        self.reply(200, file.read_bytes(), TYPES[ext], "max-age=3600" if path.startswith("/asset/") else None)

    def do_POST(self):
        path = urlparse(self.path).path
        try:
            size = int(self.headers.get("Content-Length", 0))
            is_admin = path.startswith("/api/admin/")
            if is_admin and not hmac.compare_digest(unquote(self.headers.get("X-Password", "")).encode(), PASSWORD.encode()):
                time.sleep(1)
                raise Bad("Password salah", 401)
            if not 0 <= size <= (MAX_BODY if is_admin else 4000):
                raise Bad("File terlalu besar", 413)
            body = json.loads(self.rfile.read(size) or b"{}")
            if not isinstance(body, dict):
                raise Bad("Permintaan tidak valid")
            if is_admin:
                action = path.rsplit("/", 1)[1]
                if action in ("image", "docx", "ocr", "pdf"):  # lambat, tidak menyentuh DB
                    result = admin(action, body)
                else:
                    with LOCK:
                        result = admin(action, body)
            else:
                fn = {"/api/join": join, "/api/avatar": set_avatar, "/api/next": next_question, "/api/answer": answer, "/api/penalty": penalty, "/api/board": board, "/api/cek": cek_room, "/api/dashboard": dashboard}.get(path)
                if not fn:
                    raise Bad("Tidak ditemukan", 404)
                with LOCK:
                    result = fn(body)
            self.reply(200, result)
        except Bad as e:
            self.reply(e.code, {"error": str(e)})
        except (ValueError, TypeError, AttributeError, KeyError) as e:
            self.reply(400, {"error": str(e) if isinstance(e, ValueError) else "Permintaan tidak valid"})

    def log_message(self, *args):
        pass


class Server(ThreadingHTTPServer):
    request_queue_size = 512  # bawaan 5: ratusan siswa scan QR bersamaan -> "Connection reset"
    daemon_threads = True


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8000))
    print(f"Pemain : http://localhost:{port}/")
    print(f"Admin  : http://localhost:{port}/admin")
    if not os.environ.get("ADMIN_PASSWORD"):
        print(f"Password admin (sementara): {PASSWORD}")
    Server(("0.0.0.0", port), Handler).serve_forever()
