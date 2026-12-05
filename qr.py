"""QR kecil: mode byte, ECC L, versi 1-5 (maks 106 byte). Cukup untuk alamat web."""
SIZES = [(19, 7), (34, 10), (55, 15), (80, 20), (108, 26)]  # (data, ecc) per versi


def _mul(a, b):
    r = 0
    for i in range(7, -1, -1):
        r = (r << 1) ^ ((r >> 7) * 0x11D)
        r ^= ((b >> i) & 1) * a
    return r


def _ecc(data, n):
    gen, root = [0] * (n - 1) + [1], 1
    for _ in range(n):
        for j in range(n):
            gen[j] = _mul(gen[j], root) ^ (gen[j + 1] if j + 1 < n else 0)
        root = _mul(root, 2)
    rem = [0] * n
    for byte in data:
        f = byte ^ rem.pop(0)
        rem.append(0)
        rem = [r ^ _mul(g, f) for r, g in zip(rem, gen)]
    return rem


def matrix(text):
    raw = text.encode()
    for ver, (nd, ne) in enumerate(SIZES, 1):
        if len(raw) <= nd - 2:
            break
    else:
        raise ValueError("teks terlalu panjang untuk QR")
    bits = "0100" + f"{len(raw):08b}" + "".join(f"{b:08b}" for b in raw) + "0000"
    data = [int(bits[i:i + 8], 2) for i in range(0, len(bits), 8)]
    data += [(0xEC, 0x11)[i % 2] for i in range(nd - len(data))]
    stream = "".join(f"{b:08b}" for b in data + _ecc(data, ne))

    n = ver * 4 + 17
    m = [[None] * n for _ in range(n)]

    def put(r, c, v):
        if 0 <= r < n and 0 <= c < n:
            m[r][c] = int(v)

    for cr, cc in ((3, 3), (3, n - 4), (n - 4, 3)):  # finder + separator
        for r in range(-4, 5):
            for c in range(-4, 5):
                put(cr + r, cc + c, max(abs(r), abs(c)) not in (2, 4))
    for i in range(8, n - 8):  # timing
        put(6, i, i % 2 == 0)
        put(i, 6, i % 2 == 0)
    if ver > 1:  # alignment
        for r in range(-2, 3):
            for c in range(-2, 3):
                put(n - 7 + r, n - 7 + c, max(abs(r), abs(c)) != 1)
    fmt = 0x77C4  # ECC L, mask 0
    bit = [(fmt >> i) & 1 for i in range(15)]
    for i, (r, c) in enumerate([(0, 8), (1, 8), (2, 8), (3, 8), (4, 8), (5, 8), (7, 8), (8, 8),
                                (8, 7), (8, 5), (8, 4), (8, 3), (8, 2), (8, 1), (8, 0)]):
        put(r, c, bit[i])
    for i in range(8):
        put(8, n - 1 - i, bit[i])
    for i in range(8, 15):
        put(n - 15 + i, 8, bit[i])
    put(n - 8, 8, 1)

    k, up = 0, True
    for right in range(n - 1, 0, -2):
        if right <= 6:
            right -= 1
        for r in (range(n - 1, -1, -1) if up else range(n)):
            for c in (right, right - 1):
                if m[r][c] is None:
                    v = int(stream[k]) if k < len(stream) else 0
                    m[r][c] = v ^ ((r + c) % 2 == 0)
                    k += 1
        up = not up
    return m


def svg(text):
    m = matrix(text)
    n = len(m) + 8
    path = "".join(f"M{c + 4} {r + 4}h1v1h-1z" for r, row in enumerate(m) for c, v in enumerate(row) if v)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {n} {n}" shape-rendering="crispEdges">'
            f'<rect width="{n}" height="{n}" fill="#fff"/><path d="{path}" fill="#000"/></svg>')
