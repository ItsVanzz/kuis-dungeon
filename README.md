# Kuis Dungeon

A Kahoot-style quiz game played inside a dungeon. Each player creates a character, walks through a map, and fights monsters. **One monster = one question.** A correct answer defeats the monster, a wrong answer or a timeout costs a life. The last three questions are a boss fight against a fire dragon.

The teacher (admin) writes or imports the questions, opens a room, and shows a QR code or a join code. Players join from any phone or laptop browser. Scores appear live on the admin dashboard and can be exported as CSV.

- **No dependencies for the server.** It uses only the Python standard library.
- **No build step, no database server.** Data is stored in a single JSON file.
- **Runs on Windows, macOS, and Linux**, or in Docker.
- Optional: read questions from photos, scans, and PDFs (OCR).

> The interface language of the app is Indonesian (Bahasa Indonesia). This README is in English.

---

## Table of contents

1. [Features](#features)
2. [Requirements](#requirements)
3. [Quick start](#quick-start)
   - [Windows](#windows)
   - [macOS](#macos)
   - [Linux](#linux)
   - [Docker (any OS)](#docker-any-os)
4. [Optional: OCR and PDF import](#optional-ocr-and-pdf-import)
5. [Configuration](#configuration)
6. [How to use](#how-to-use)
7. [Letting players join](#letting-players-join)
8. [Question formats](#question-formats)
9. [Run from an external drive (Arch/CachyOS)](#run-from-an-external-drive-archcachyos)
10. [Hosting online](#hosting-online)
11. [Customizing the artwork](#customizing-the-artwork)
12. [Limits](#limits)
13. [Tests](#tests)
14. [Project structure](#project-structure)
15. [Troubleshooting](#troubleshooting)

---

## Features

- Room-based play with a QR code and a join code
- Admin panel protected by a password
- Question packs with up to 4 options per question, an optional image per question and per option, and a timer per question (5 to 600 seconds)
- Three ways to add questions:
  - type them manually
  - import a `.docx` file
  - read a photo, a scan, or a PDF with OCR (needs Tesseract)
- 3 lives per player, speed bonus on correct answers, boss fight at the end
- Character creator (hair, clothes, pants, shoes, hat, face, bag, weapon, and colors)
- Live dashboard with player name, lives, and score, safe to show on a classroom screen (no answer keys)
- Result page and CSV export
- Three themes: Light, Dark, and Dusk
- Replaceable artwork (plain PNG files)

## Requirements

| Item | Needed for | Notes |
|---|---|---|
| **Python 3.9 or newer** | Everything | Tested with Python 3.12. The Docker image uses 3.13. |
| A modern web browser | Playing and administering | Chrome, Firefox, Edge, Safari |
| Tesseract OCR (with `ind` and `eng` language data) | Reading photos and scans | Optional |
| Poppler (`pdftotext`, `pdftoppm`) | PDF import | Optional |
| Node.js + Playwright | Regenerating the default artwork | Optional, developers only |

You do **not** need to run `pip install` for the game itself.

---

## Quick start

Clone the repository (or download and extract the ZIP):

```bash
git clone https://github.com/ItsVanzz/kuis-dungeon.git
cd kuis-dungeon
```

Then follow the section for your operating system. After the server starts, open:

- Admin: <http://localhost:8000/admin>
- Players: <http://localhost:8000/>

If you do not set `ADMIN_PASSWORD`, the server generates a random password and prints it in the terminal.

### Windows

1. Install Python from <https://www.python.org/downloads/>. On the first installer screen, tick **"Add python.exe to PATH"**.
   Or with winget:
   ```powershell
   winget install Python.Python.3.12
   ```
2. Open **PowerShell** in the project folder and run:
   ```powershell
   $env:ADMIN_PASSWORD = "change-this-password"
   py server.py
   ```
   If `py` is not found, use `python server.py` instead.

   With **Command Prompt (cmd)**:
   ```bat
   set ADMIN_PASSWORD=change-this-password
   py server.py
   ```
3. When Windows Firewall asks, allow Python on **Private networks** if you want other devices on your Wi-Fi to connect.
4. Stop the server with `Ctrl + C`.

### macOS

1. Install Python 3 (pick one):
   ```bash
   brew install python
   ```
   or download it from <https://www.python.org/downloads/>.
2. In Terminal, in the project folder:
   ```bash
   ADMIN_PASSWORD='change-this-password' python3 server.py
   ```
3. Stop the server with `Ctrl + C`.

### Linux

Python 3 is already installed on most distributions. Check with `python3 --version`.

**Debian / Ubuntu / Linux Mint**
```bash
sudo apt update
sudo apt install python3
ADMIN_PASSWORD='change-this-password' python3 server.py
```

**Fedora**
```bash
sudo dnf install python3
ADMIN_PASSWORD='change-this-password' python3 server.py
```

**Arch / CachyOS / Manjaro**
```bash
sudo pacman -S python
ADMIN_PASSWORD='change-this-password' python server.py
```

**Using the fish shell** (for example on CachyOS), either of these works:
```fish
env ADMIN_PASSWORD='change-this-password' python server.py
# or
set -x ADMIN_PASSWORD 'change-this-password'
python server.py
```

If a firewall is active (`ufw`, `firewalld`) and you want other devices to join, open the port, for example `sudo ufw allow 8000/tcp`.

### Docker (any OS)

The included `Dockerfile` installs Python, Tesseract (Indonesian), and Poppler, so OCR and PDF import work out of the box.

```bash
docker build -t kuis-dungeon .
docker run -d --name kuis-dungeon \
  -p 8000:8000 \
  -e ADMIN_PASSWORD='change-this-password' \
  -v kuis-dungeon-data:/data \
  kuis-dungeon
```

The `-v` volume stores questions and scores in `/data`. Without it, all data is lost when the container is removed.

On Windows PowerShell, put the command on one line or replace `\` with a backtick (`` ` ``).

---

## Optional: OCR and PDF import

The game works without these. Install them only if you want to import questions from photos, scans, or PDFs.

| OS | Command |
|---|---|
| Windows | Install Tesseract from the [UB Mannheim builds](https://github.com/UB-Mannheim/tesseract/wiki). In the installer, select **Indonesian** under *Additional language data*. Install Poppler (for example `winget install oschwartz10612.Poppler` or `choco install poppler`). Add both `bin` folders to `PATH`, then restart the terminal. |
| macOS | `brew install tesseract tesseract-lang poppler` |
| Debian / Ubuntu | `sudo apt install tesseract-ocr tesseract-ocr-ind poppler-utils` |
| Fedora | `sudo dnf install tesseract tesseract-langpack-ind poppler-utils` |
| Arch / CachyOS | `sudo pacman -S tesseract tesseract-data-ind tesseract-data-eng poppler` |
| Docker | Already included |

Check that it works:

```bash
tesseract --list-langs    # should list "ind" and "eng"
pdftotext -v
```

How it behaves:

- Text PDFs are read with `pdftotext`.
- Scanned PDFs (no text layer) are converted to images page by page and read with OCR. This is slow, so it stops after **25 pages**.
- OCR tries the languages `ind` and `eng` together.

---

## Configuration

All settings are environment variables. Every one is optional.

| Variable | Default | Description |
|---|---|---|
| `ADMIN_PASSWORD` | random, printed at startup | Password for the admin panel. Use a long one when hosting online. |
| `PORT` | `8000` | Port the server listens on. |
| `DATA_DIR` | `./data` | Where `db.json` and uploaded images are stored. |
| `MAX_PLAYERS` | `300` | Maximum players per room. |

The server listens on all network interfaces (`0.0.0.0`).

Setting a variable, by shell:

| Shell | Example |
|---|---|
| bash / zsh | `PORT=9000 ADMIN_PASSWORD='secret' python3 server.py` |
| fish | `env PORT=9000 ADMIN_PASSWORD='secret' python server.py` |
| PowerShell | `$env:PORT = "9000"; $env:ADMIN_PASSWORD = "secret"; py server.py` |
| cmd | `set PORT=9000` then `set ADMIN_PASSWORD=secret` then `py server.py` |

---

## How to use

### For the admin (teacher)

1. Open `/admin` and log in with the admin password.
2. Click **"Buat paket baru"** (create a new pack).
3. Add questions: type them, use **"Impor DOCX"**, **"Impor PDF"**, or **"Baca foto atau scan"**.
4. Review the questions, mark the correct answer for each one, and click **"Simpan paket"** (save).
5. Click **"Buat room"** (create a room). Show the **QR code** or the **join code** to the players.
6. Watch the live dashboard. When the game is over, click **"Unduh nilai (CSV)"** to download the scores.

### For players

1. Scan the QR code, or open the server address and enter the join code.
2. Type a name and design a character. The look cannot be changed once the game starts.
3. Walk through the map (tap the floor, use the arrow buttons, or press **"Datangi monster"**).
4. Answer the question before the timer runs out.

### Game rules

- Each monster asks one question. Three monsters per floor.
- You start with **3 lives**. A wrong answer or a timeout costs one life. At 0 lives the game is over.
- A correct answer gives **100 points plus up to 50 bonus points** for answering fast.
- The **last 3 questions** are a boss fight against the fire dragon. You only lose the fight if all three answers are wrong.
- Your level goes up every 3 correct answers (display only).

---

## Letting players join

Players need to reach your server from their own device.

**Same Wi-Fi or hotspot (no hosting needed)**

1. Find your computer's local IP address:
   - Windows: `ipconfig` (look for *IPv4 Address*)
   - macOS: `ipconfig getifaddr en0`
   - Linux: `hostname -I`
2. On the admin computer, open `http://<your-ip>:8000/admin` (for example `http://192.168.1.20:8000/admin`) instead of `localhost`.
3. Create the room. The QR code is built from the address you used to open the admin page, so it now works on phones on the same network.
4. Make sure your firewall allows the port.

If you open the admin page through `localhost`, the QR code only works on that same computer.

**Over the internet**

Host the server online, see [Hosting online](#hosting-online).

---

## Question formats

### DOCX

Use this layout in a Word document:

```
1. Question text
(image, optional)
A. option
B. option
C. option
D. option
Jawaban: B
```

- `Jawaban: B` is the answer key (the word means "Answer").
- An image placed under an option becomes that option's image.
- Numbered and lettered Word lists are understood.
- Equations and tables in DOCX are not read correctly.

### Photos, scans, and PDFs

The text is read with OCR and then parsed into questions. Always check the result and set the correct answers before saving.

---

## Run from an external drive (Arch/CachyOS)

Two helper scripts keep everything (data, temp files, and a private copy of Tesseract) inside the project folder, so you can run the game from a USB or external drive without installing anything.

```bash
fish --private          # optional: do not write shell history
bash pasang-ocr.sh      # once only, if you want OCR
bash jalankan.sh
```

- `pasang-ocr.sh` downloads Tesseract, its language data, and Poppler with `pacman`, verifies the package signatures, and unpacks them into `opt/`. It is **Arch-based systems only**.
- The drive must support symlinks (ext4 or btrfs). exFAT and FAT32 will not work for the OCR part.
- `jalankan.sh` sets `DATA_DIR`, `TMPDIR`, and `HOME` to folders inside the project, then starts the server.
- The system's own Python is used (read only). The operating system may still write logs to internal storage.

On other systems, just copy the folder and run `python3 server.py` with `DATA_DIR` pointing to a folder on the drive.

---

## Hosting online

Choose a host that:

- runs a **Dockerfile**,
- offers **persistent storage mounted at `/data`** (otherwise questions and scores are lost on restart),
- provides **HTTPS**,
- runs **exactly one instance** (the data is a single JSON file, so do not scale horizontally).

Set `ADMIN_PASSWORD` to a long, hard-to-guess value. Set `PORT` if the platform asks for it.

Generic example on any VPS with Docker:

```bash
docker build -t kuis-dungeon .
docker run -d --restart unless-stopped --name kuis-dungeon \
  -p 8000:8000 \
  -e ADMIN_PASSWORD='a-long-random-password' \
  -v /srv/kuis-dungeon:/data \
  kuis-dungeon
```

Put a reverse proxy such as Caddy or Nginx in front of it for HTTPS. Back up the data folder regularly.

---

## Customizing the artwork

All characters and monsters are transparent PNG files in the `asset/` folder:

```
asset/
  karakter/   baju, celana, mata, rambut, senjata, sepatu, tas, topi, tubuh, wajah
  monster/    goblin, naga
```

Overwrite a file with your own image using the **same canvas size and position**:

| Type | Canvas size |
|---|---|
| Character parts | 360 x 666 |
| Goblin | 396 x 420 |
| Dragon | 640 x 600 |

The numbers in file names (for example `rambut-0-0.png`, `baju-0-0.png`, `topi-0.png`, `goblin-0.png`, `naga-tubuh.png`) follow the order of the choices in `static/art.js`.

The default artwork is generated by a script. **Running it overwrites any custom images:**

```bash
npm install playwright
npx playwright install chromium
node alat/buat_aset.js
```

---

## Limits

- Up to **300 players per room** by default (change with `MAX_PLAYERS`).
- Admin uploads are limited to about **20 MB**. Images are limited to **5 MB** and must be PNG, JPG, GIF, or WEBP. Larger or other image formats inside a DOCX are skipped.
- Scanned PDFs are read up to **25 pages**.
- HEIC and Excel import are not supported.
- Equations and tables in DOCX are not read correctly.
- All data lives in one JSON file that is rewritten after each answer. This is fine for a classroom, but very large simultaneous sessions may need a real database.
- Back up the `data` folder regularly.

---

## Tests

```bash
python3 test.py
```

It starts a temporary server and checks the main flows. Expected output: `SEMUA LULUS` ("all passed").

The DOCX test needs two Python packages:

| OS | Command |
|---|---|
| Windows | `py -m pip install pillow python-docx` |
| macOS / Linux | `python3 -m pip install pillow python-docx` (add `--break-system-packages` on newer distributions if pip refuses, or use a virtual environment) |
| Arch / CachyOS | `sudo pacman -S python-pillow python-docx` |

---

## Project structure

```
kuis-dungeon/
├── server.py          HTTP server, game logic, admin API
├── impor.py           DOCX, OCR, and PDF import
├── qr.py              Tiny QR code generator (pure Python)
├── test.py            Quick self-test
├── Dockerfile         Container image with Tesseract and Poppler
├── jalankan.sh        Run from an external drive
├── pasang-ocr.sh      Portable Tesseract for Arch-based systems
├── static/            Web pages, scripts, and styles
│   ├── index.html     Player page
│   ├── admin.html     Admin page
│   ├── hasil.html     Results page
│   ├── dashboard.html Live dashboard
│   └── *.js, style.css
├── asset/             Character and monster PNGs
├── alat/buat_aset.js  Artwork generator (Node + Playwright)
└── data/              Created at runtime: db.json and uploaded images
```

---

## Troubleshooting

**`python` is not recognized (Windows).** Use `py server.py`, or reinstall Python with "Add python.exe to PATH" ticked.

**`Address already in use`.** Another program uses port 8000. Pick another port, for example `PORT=9000`.

**Phones cannot open the page.** Both devices must be on the same network, you must use the computer's IP address (not `localhost`), and the firewall must allow the port. Some public Wi-Fi networks block device-to-device traffic. Use a phone hotspot or host the server online.

**The QR code does not work on phones.** You probably opened the admin page via `localhost`. Open it through the local IP address instead, then create the room again.

**"Tesseract belum terpasang di server".** Tesseract is missing or not on `PATH`. See [OCR and PDF import](#optional-ocr-and-pdf-import).

**"Poppler (pdftotext) belum terpasang di server".** Install Poppler, see the same section.

**Wrong or lost admin password.** Restart the server with a new `ADMIN_PASSWORD`. If you did not set one, a new random password is printed every time the server starts.

**Questions disappeared after a restart (hosting).** The platform has no persistent storage on `/data`. Add a volume.

**Need to reset everything.** Stop the server and delete the `data` folder.

---

## License

No license file is included in this repository. Add one (for example MIT) if you want others to reuse the code.
