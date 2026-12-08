"""Ubah DOCX atau teks hasil OCR menjadi daftar soal."""
import glob
import io
import os
import re
import subprocess
import tempfile
import zipfile
import xml.etree.ElementTree as ET

W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
A = "{http://schemas.openxmlformats.org/drawingml/2006/main}"
R = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}"

Q = re.compile(r"^\s*(\d{1,3})\s*[.)]\s*(.*)$")
OPT = re.compile(r"^\s*([A-Da-d])\s*[.)]\s*(.*)$")
KEY = re.compile(r"^\s*(?:kunci(?:\s+jawaban)?|jawaban)\s*[:=]\s*([A-Da-d])\b", re.I)


def parse(lines):
    """lines: str untuk teks, ('img', url) untuk gambar."""
    out, q, last = [], None, None
    for line in lines:
        if isinstance(line, tuple):
            if q is None:
                continue
            if last is None:
                q["image"] = line[1]
            else:
                q["optionImages"][last] = line[1]
            continue
        line = line.strip()
        if not line:
            continue
        if m := Q.match(line):
            q = {"text": m[2], "image": "", "options": ["", "", "", ""],
                 "optionImages": ["", "", "", ""], "answer": None, "seconds": 15}
            out.append(q)
            last = None
        elif q is None:
            continue
        elif m := KEY.match(line):
            q["answer"] = "ABCD".index(m[1].upper())
        elif m := OPT.match(line):
            # satu baris bisa berisi "A. x   B. y"
            for part in re.split(r"\s{2,}(?=[A-Da-d][.)]\s)|\t+(?=[A-Da-d][.)])", line):
                if p := OPT.match(part):
                    last = "ABCD".index(p[1].upper())
                    q["options"][last] = p[2].strip()
        elif last is None:
            q["text"] = (q["text"] + "\n" + line).strip()
        else:
            q["options"][last] = (q["options"][last] + " " + line).strip()
    return out


def _read(z, name):
    if z.getinfo(name).file_size > 15_000_000:
        raise ValueError("isi DOCX terlalu besar")
    return z.read(name)


def docx(blob, save_image):
    """save_image(bytes) -> url atau '' bila format tidak didukung."""
    z = zipfile.ZipFile(io.BytesIO(blob))
    rels = {}
    if "word/_rels/document.xml.rels" in z.namelist():
        for rel in ET.fromstring(_read(z, "word/_rels/document.xml.rels")):
            rels[rel.get("Id")] = rel.get("Target", "")
    # penomoran otomatis Word tidak ada di teks, jadi dibaca dari numbering.xml
    formats = {}
    if "word/numbering.xml" in z.namelist():
        root = ET.fromstring(_read(z, "word/numbering.xml"))
        abstract = {a.get(W + "abstractNumId"): {l.get(W + "ilvl"): l.find(W + "numFmt").get(W + "val")
                    for l in a.findall(W + "lvl") if l.find(W + "numFmt") is not None}
                    for a in root.findall(W + "abstractNum")}
        for num in root.findall(W + "num"):
            formats[num.get(W + "numId")] = abstract.get(num.find(W + "abstractNumId").get(W + "val"), {})
    # gaya "List Number" menyimpan penomoran di styles.xml, bukan di paragraf
    styles = {}
    if "word/styles.xml" in z.namelist():
        for st in ET.fromstring(_read(z, "word/styles.xml")).findall(W + "style"):
            if (n := st.find(f"{W}pPr/{W}numPr/{W}numId")) is not None:
                styles[st.get(W + "styleId")] = n
    lines, number, letter = [], 0, 0
    for p in ET.fromstring(_read(z, "word/document.xml")).iter(W + "p"):
        text = "".join((e.text or "") if e.tag == W + "t" else "\t" if e.tag == W + "tab"
                       else "\n" if e.tag == W + "br" else ""
                       for e in p.iter()).strip()
        num_id, level = p.find(f"{W}pPr/{W}numPr/{W}numId"), p.find(f"{W}pPr/{W}numPr/{W}ilvl")
        style = p.find(f"{W}pPr/{W}pStyle")
        if num_id is None and style is not None:
            num_id = styles.get(style.get(W + "val"))
        if text and num_id is not None:
            fmt = formats.get(num_id.get(W + "val"), {}).get(level.get(W + "val") if level is not None else "0")
            if fmt == "decimal":
                number, letter = number + 1, 0
                text = f"{number}. {text}"
            elif fmt in ("upperLetter", "lowerLetter"):
                text = f"{'ABCD'[letter % 4]}. {text}"
                letter += 1
        lines += text.split("\n")
        for blip in p.iter(A + "blip"):
            target = rels.get(blip.get(R + "embed"), "")
            path = target.lstrip("/") if target.startswith("/") else "word/" + target
            if path in z.namelist() and (url := save_image(_read(z, path))):
                lines.append(("img", url))
    return parse(lines)


def ocr(blob):
    with tempfile.NamedTemporaryFile() as f:
        f.write(blob)
        f.flush()
        try:
            langs = subprocess.run(["tesseract", "--list-langs"], capture_output=True, text=True).stdout.split()
            lang = "+".join(l for l in ("ind", "eng") if l in langs) or "eng"
            res = subprocess.run(["tesseract", f.name, "stdout", "-l", lang, "--psm", "6"],
                                 capture_output=True, text=True, timeout=90)
        except FileNotFoundError:
            raise ValueError("Tesseract belum terpasang di server")
        except subprocess.TimeoutExpired:
            raise ValueError("Pembacaan gambar terlalu lama, kecilkan atau potong gambarnya")
    if res.returncode:
        raise ValueError("Gambar tidak bisa dibaca")
    return res.stdout


PDF_OCR_HALAMAN = 25  # PDF scan dibaca per halaman dengan OCR (lambat), jadi dibatasi


def pdf(blob):
    """Teks dari PDF. PDF scan (tanpa lapisan teks) dibaca halaman demi halaman dengan OCR."""
    with tempfile.TemporaryDirectory() as d:
        src = os.path.join(d, "in.pdf")
        with open(src, "wb") as f:
            f.write(blob)
        try:
            res = subprocess.run(["pdftotext", src, "-"], capture_output=True, text=True, timeout=60)
        except FileNotFoundError:
            raise ValueError("Poppler (pdftotext) belum terpasang di server")
        except subprocess.TimeoutExpired:
            raise ValueError("PDF terlalu lama dibaca")
        if res.returncode:
            raise ValueError("File bukan PDF yang valid, atau PDF terkunci")
        if sum(c.isalnum() for c in res.stdout) >= 40:
            return res.stdout
        # tidak ada teks: PDF hasil scan atau foto
        try:
            subprocess.run(["pdftoppm", "-r", "150", "-l", str(PDF_OCR_HALAMAN), "-png", src, os.path.join(d, "p")],
                           capture_output=True, timeout=120, check=True)
        except (FileNotFoundError, subprocess.CalledProcessError):
            raise ValueError("PDF ini tidak bisa diubah jadi gambar untuk dibaca")
        except subprocess.TimeoutExpired:
            raise ValueError("PDF terlalu lama dibaca")
        pages = sorted(glob.glob(os.path.join(d, "p-*.png")))
        if not pages:
            raise ValueError("PDF kosong")
        out = []
        for p in pages:
            with open(p, "rb") as f:
                out.append(ocr(f.read()))
        return "\n".join(out)
