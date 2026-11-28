"""Sound-Spur für „Die Stufen des Freundes“.

Alle Geräusche werden aus Rauschen gebaut (keine Musik, nichts mit Tonhöhe).
Effekte liegen 15–20 dB unter der Stimme und ducken sich unter sie
(Sidechain: Ratio 5, Attack 20 ms, Release 300 ms). Über den Rezitationen
(und 0,5 s davor) liegt kein Geräusch.

Aufruf: python sound.py events.json stimme.wav out.wav
Die Stimme bleibt unbearbeitet; geregelt werden am Ende nur Lautheit und Spitzen (ffmpeg loudnorm).
"""
import json
import sys
import wave

import numpy as np
from scipy.signal import butter, sosfilt

SR = 48000
rng_master = np.random.default_rng(7)


def db(x):
    return 10 ** (x / 20)


def noise(sec, seed):
    return np.random.default_rng(seed).standard_normal(int(sec * SR))


def filt(x, lo=None, hi=None, order=4):
    if lo and hi:
        sos = butter(order, [lo, hi], btype="band", fs=SR, output="sos")
    elif lo:
        sos = butter(order, lo, btype="high", fs=SR, output="sos")
    else:
        sos = butter(order, hi, btype="low", fs=SR, output="sos")
    return sosfilt(sos, x)


def env_exp(n, attack, decay):
    t = np.arange(n) / SR
    a = np.clip(t / max(attack, 1e-4), 0, 1)
    return a * np.exp(-np.maximum(t - attack, 0) / decay)


def norm(x):
    m = np.max(np.abs(x)) + 1e-9
    return x / m


def pan_gains(p):
    # p: -1 (links) … +1 (rechts), konstante Leistung
    a = (np.asarray(p) + 1) * np.pi / 4
    return np.cos(a), np.sin(a)


# ---------------- Geräusche ----------------

def footstep(seed):
    n = noise(0.25, seed)
    heel = filt(n, hi=260) * env_exp(len(n), 0.002, 0.035)
    scuff = filt(noise(0.25, seed + 1), 500, 3200) * env_exp(len(n), 0.004, 0.06) * 0.5
    grit = filt(noise(0.25, seed + 2), lo=3500) * env_exp(len(n), 0.001, 0.02) * 0.25
    return norm(heel * 1.4 + scuff + grit)


def whoosh(dur, seed, land=0.7):
    """Moderner Stereo-Luftzug: öffnet sich spektral dunkel → hell → dunkel,
    wandert von links nach rechts, landet mit leisem, tiefem Druck und luftigem Nachhall."""
    n = int(dur * SR)
    t = np.linspace(0, 1, n)
    bands = [(120, 500), (500, 1800), (1800, 6500)]
    peaks = [0.35, 0.55, land]
    sig = np.zeros(n)
    for k, ((lo, hi), pk) in enumerate(zip(bands, peaks)):
        e = np.exp(-((t - pk) ** 2) / (2 * 0.14 ** 2))
        sig += filt(noise(dur, seed + k), lo, hi, 2) * e * (1.0 if k < 2 else 0.6)
    sig = norm(sig) * np.sin(np.pi * t) ** 0.6
    # tiefer Druck am Wechsel
    th = filt(noise(dur, seed + 9), hi=110) * env_exp(n, 0.03, 0.18)
    shift = int(land * n)
    th = np.concatenate([np.zeros(shift), th[: n - shift]])
    # feiner, luftiger Nachhall
    tail = filt(noise(dur, seed + 11), lo=4000) * env_exp(n, 0.05, 0.35) * 0.18
    tail = np.concatenate([np.zeros(shift), tail[: n - shift]])
    mono = sig + norm(th) * 0.55 + tail
    pan = -0.7 + 1.4 * t
    gl, gr = pan_gains(pan)
    return np.stack([mono * gl, mono * gr], 1)


def scratch(dur, seed):
    """Federkratzen: hochgefiltertes Rauschen in unregelmäßigen Strichen."""
    n = int(dur * SR)
    base = filt(noise(dur, seed), 1800, 7500)
    r = np.random.default_rng(seed)
    am = np.zeros(n)
    pos = 0
    while pos < n:
        ln = int(r.uniform(0.03, 0.09) * SR)
        g = r.uniform(0.4, 1.0)
        seg = np.sin(np.linspace(0, np.pi, max(ln, 2))) * g
        am[pos : pos + ln] += seg[: n - pos]
        pos += ln + int(r.uniform(0.0, 0.025) * SR)
    edge = np.minimum(1, np.minimum(np.arange(n), n - np.arange(n)) / (0.04 * SR))
    return norm(base * am * edge)


def crackle(dur, seed, density=18):
    """Leises Flammenknistern: einzelne Knackser plus weiches Rauschen."""
    n = int(dur * SR)
    r = np.random.default_rng(seed)
    imp = np.zeros(n)
    k = int(density * dur)
    for p in r.integers(0, n, k):
        imp[p] = r.uniform(0.3, 1.0) * r.choice([-1, 1])
    cr = filt(imp, 900, 6000, 2)
    # Knackser leicht verschmieren
    cr = np.convolve(cr, np.exp(-np.arange(int(0.004 * SR)) / (0.0012 * SR)), mode="same")
    bed = filt(noise(dur, seed + 3), 150, 700, 2) * 0.12
    e = np.minimum(1, np.arange(n) / (0.15 * SR)) * np.exp(-np.arange(n) / (dur * 0.6 * SR))
    return norm(cr + bed) * e


def air(dur, seed, lo=350, hi=2800):
    n = int(dur * SR)
    t = np.linspace(0, 1, n)
    x = filt(noise(dur, seed), lo, hi, 2) * np.sin(np.pi * t) ** 1.5
    pan = 0.6 * np.sin(np.pi * 2 * t * 0.5)
    gl, gr = pan_gains(pan)
    x = norm(x)
    return np.stack([x * gl, x * gr], 1)


def bloom(dur, seed):
    """Tiefer Bloom: tiefes Rauschen, weich an- und abschwellend."""
    n = int(dur * SR)
    x = filt(noise(dur, seed), hi=140, order=4)
    return norm(x) * env_exp(n, 0.12, dur * 0.35)


def rieseln(dur, seed, density=260):
    n = int(dur * SR)
    r = np.random.default_rng(seed)
    imp = np.zeros(n)
    for p in r.integers(0, n, int(density * dur)):
        imp[p] = r.uniform(0.2, 1.0)
    x = filt(imp, lo=5000, order=2)
    t = np.linspace(0, 1, n)
    return norm(x) * np.sin(np.pi * t) ** 0.8


def dip(seed):
    """Eintauchen ins Tintenfass."""
    x = filt(noise(0.3, seed), 250, 1400, 2) * env_exp(int(0.3 * SR), 0.004, 0.05)
    y = filt(noise(0.3, seed + 1), 1500, 5000, 2) * env_exp(int(0.3 * SR), 0.03, 0.04) * 0.3
    return norm(x + y)


def click(seed):
    """Maus-Klick: Drücken + leiseres Loslassen."""
    n = int(0.12 * SR)
    a = filt(noise(0.12, seed), 1500, 7000, 2) * env_exp(n, 0.0005, 0.004)
    b = filt(noise(0.12, seed + 1), 700, 3000, 2) * env_exp(n, 0.0005, 0.008) * 0.6
    rel = np.zeros(n)
    off = int(0.075 * SR)
    rr = (filt(noise(0.12, seed + 2), 2000, 8000, 2) * env_exp(n, 0.0005, 0.003) * 0.45)[: n - off]
    rel[off:] = rr
    return norm(a + b + rel)


def dab(seed):
    """Weicher Tupfer (Papier)."""
    n = int(0.12 * SR)
    return norm(filt(noise(0.12, seed), 400, 2200, 2) * env_exp(n, 0.003, 0.025))


# ---------------- Mischen ----------------

def main(events_path, voice_path, out_path):
    ev = json.load(open(events_path))
    E = ev["end"]
    A = ev["A"]
    total = E["ENDE"]
    N = int(total * SR) + SR
    bus = np.zeros((N, 2))

    def put(sig, t, gain_db, pan=0.0):
        if sig.ndim == 1:
            gl, gr = pan_gains(pan)
            sig = np.stack([sig * gl, sig * gr], 1)
        i = int(t * SR)
        if i >= N:
            return
        j = min(N, i + len(sig))
        bus[i:j] += sig[: j - i] * db(gain_db)

    seed = [100]

    def s():
        seed[0] += 17
        return seed[0]

    # Hook: Treppe löst sich in Goldstaub auf → Rieseln + Luftzug
    put(rieseln(1.2, s()), A["hookEnd"], -30)
    put(whoosh(1.0, s(), 0.6), A["hookEnd"] - 0.1, -29)
    # Szene 1: Feder zieht den Pfad, zwei Lichter, Herz
    put(dip(s()), A["weg"] - 0.35, -30)
    put(scratch(1.05, s()), A["weg"] - 0.15, -27, -0.2)
    put(bloom(1.2, s()), A["geheimnisse"], -27)
    put(bloom(1.6, s()), A["herz"], -25)
    # Szene 2: „Freund“ (großes Wort → tiefer Bloom), Zerfall in Goldstaub, Treppe baut sich auf
    put(bloom(1.8, s()), A["freund"] - 0.05, -23)
    put(rieseln(1.6, s()), A["abstufungen"], -29)
    put(whoosh(1.4, s(), 0.65), A["abstufungen"] - 0.2, -28)
    # Szene 3: Kamera senkt sich zur untersten Stufe
    put(whoosh(2.4, s(), 0.75), A["ganzUnten"] - 1.2, -31)

    # Wind auf den unteren Stufen, oben fast Stille
    wind_t0, wind_t1 = 14.0, ev["steps"][4]["move"][0] + 0.5
    wl = int((wind_t1 - wind_t0) * SR)
    w = filt(noise(wind_t1 - wind_t0, 900), 180, 900, 2)
    tt = np.arange(wl) / SR + wind_t0
    lfo = 0.6 + 0.4 * np.sin(2 * np.pi * tt / 5.3) * np.sin(2 * np.pi * tt / 2.1 + 1)
    # Pegel nach Höhe: Stufe 0–2 leise, darüber ausblenden
    level = np.interp(tt, [wind_t0, wind_t0 + 1.5, ev["steps"][2]["arrive"], ev["steps"][3]["arrive"], wind_t1], [0, 1, 0.8, 0.35, 0])
    wind = norm(w) * lfo * level
    put(np.stack([wind, np.roll(wind, 2400)], 1), wind_t0, -36)

    # Stufen: Schritte beim Hochlaufen, Luftzug, Federkratzen, Laterne
    for i, st in enumerate(ev["steps"]):
        m0, m1 = st["move"]
        if i > 0:
            put(whoosh(m1 - m0 + 0.4, s(), 0.8), m0 - 0.1, -32)
        # Schritte auf Stein (zwei Figuren, abwechselnd links/rechts); ab al-Ḫalīl keine Figuren mehr
        if i < 6:
            nsteps = 4 if i > 0 else 3
            for k in range(nsteps):
                put(footstep(s()), m0 + 0.12 + k * (m1 - m0 - 0.15) / nsteps, -27 - (i * 0.6), -0.3 if k % 2 else 0.3)
        # Laterne zündet → leises Flammenknistern
        put(crackle(1.6, s(), 14 + 10 * st["licht"]), st["t"] + 0.05, -33 + 4 * st["licht"], -0.35)
        # Feder schreibt das Wort und die Unterstreichung
        put(dip(s()), st["t"] - 0.25, -32)
        put(scratch(0.95, s()), st["t"], -27, 0.1)
        if st["extra"]:
            put(scratch(0.6, s()), st["extra"], -29, -0.1)
        put(scratch(0.6, s()), st["stichwortT"], -29, 0.1)
        # Szenen-spezifisch
        if st["id"] == "zamil":
            put(footstep(s()) * 0.6, st["stichwortT"] + 0.1, -30)  # Steinrahmen setzt auf
        if st["id"] == "rafiq":
            for k in range(6):
                put(footstep(s()), 23.95 + k * 0.42, -33, -0.2 + 0.08 * k)  # die Figuren gehen ein Stück
        if st["id"] == "anis":
            put(crackle(2.6, s(), 26), st["stichwortT"], -28, 0.0)  # Laterne zwischen den Figuren
        if st["id"] == "sahib":
            put(air(3.2, s()), 38.55, -27)  # Mashrabiyya-Zeitraffer: langer, weicher Luftzug
        if st["id"] == "khalil":
            put(bloom(2.2, s()), st["t"] + 0.05, -24)  # Lichtkegel von oben
            put(rieseln(2.0, s(), 120), 58.9, -33)  # Goldfäden

    # Szene 12: Pullback (erst nach der Rezitation), ein Tupfer pro Stichwort
    put(whoosh(1.2, s(), 0.6), ev["A"]["vers1"]["end"] + 0.12, -30)
    for st in ev["steps"]:
        put(dab(s()), st["rueckblickT"], -30)
    # Szene 13: „Doch Allah sagt“ – leiser Übergang, dann Stille über der Rezitation
    put(whoosh(0.9, s(), 0.6), A["dochAllah"] - 0.4, -31)
    # Das Bröckeln der Stufen bleibt ohne Geräusch (es läuft während der Rezitation).
    # Szene 14: Frage
    put(whoosh(1.1, s(), 0.6), A["frage"] - 0.7, -31)

    # Endkarte: Tinten-Wischer, Sound-Signatur (Eintauchen → Federkratzer → tiefer Bloom)
    put(whoosh(1.2, s(), 0.6), E["WIPE"][0] - 0.2, -30)
    put(dip(s()), E["LOGO_IN"][0] - 0.05, -26)
    put(scratch(0.7, s()), E["LOGO_IN"][0] + 0.3, -26)
    put(bloom(2.4, s()), E["LOGO_IN"][1] - 0.5, -21)
    # Nonverbaler CTA: Match-Cut, Klicks, „Gefolgt“-Bloom, Like, Teilen-Luftzug
    NV = E["NV"]
    put(whoosh(0.8, s(), 0.6), NV["match"][0] - 0.15, -32)
    for c in (NV["clickFollow"], NV["clickLike"], NV["clickShare"]):
        put(click(s()), c - 0.02, -22, 0.1)
    put(bloom(1.4, s()), NV["clickFollow"] + 0.08, -27)
    put(bloom(0.9, s()), NV["clickLike"] + 0.06, -31)
    put(air(1.1, s(), 600, 5000), NV["planeOut"][0], -27)
    # Ausklang zum Loop-Ende: langer Luftzug → tiefer Bloom → Rieseln, über 2,5 s ausblendend
    L = E["LOOP_START"]
    put(air(2.5, s(), 300, 3000), L, -28)
    put(bloom(2.0, s()), L + 0.5, -26)
    put(rieseln(2.0, s()), L + 0.5, -29)

    # ---- Stimme laden (unbearbeitet) ----
    wf = wave.open(voice_path)
    assert wf.getframerate() == SR
    ch = wf.getnchannels()
    v = np.frombuffer(wf.readframes(wf.getnframes()), np.int16).astype(np.float64) / 32768
    v = v.reshape(-1, ch).mean(1)
    voice = np.zeros(N)
    voice[: len(v)] = v

    # ---- Sidechain: Effekte ducken sich unter die Stimme ----
    win = int(0.01 * SR)
    rms = np.sqrt(np.convolve(voice ** 2, np.ones(win) / win, mode="same") + 1e-12)
    lvl = 20 * np.log10(rms)
    thr, ratio = -38.0, 5.0
    gr_target = np.where(lvl > thr, (lvl - thr) * (1 - 1 / ratio), 0.0)
    gr_target = np.minimum(gr_target, 9.0)
    a_att = np.exp(-1 / (0.020 * SR))
    a_rel = np.exp(-1 / (0.300 * SR))
    gr = np.zeros(N)
    g = 0.0
    step = 48  # Hüllkurve blockweise (1 ms) berechnen
    for k in range(0, N, step):
        target = gr_target[k]
        coef = a_att ** step if target > g else a_rel ** step
        g = target + (g - target) * coef
        gr[k : k + step] = g
    bus *= db(-gr)[:, None]

    # ---- Stille über den Rezitationen (und 0,5 s davor) ----
    mute = np.ones(N)
    for a, b in [(ev["A"]["vers1"]["start"] - 0.5, ev["A"]["vers1"]["end"] + 0.1), (ev["A"]["vers2"]["start"] - 0.5, ev["A"]["vers2"]["end"] + 0.1)]:
        ia, ib = int(a * SR), int(b * SR)
        f = int(0.05 * SR)
        mute[ia:ib] = 0
        mute[ia - f : ia] = np.linspace(1, 0, f)
        mute[ib : ib + f] = np.linspace(0, 1, f)
    bus *= mute[:, None]

    mix = bus + voice[:, None]
    mix = mix[: int(total * SR)]
    # Sicherheits-Headroom vor loudnorm
    mix *= 0.5 / (np.max(np.abs(mix)) + 1e-9)
    out = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
    with wave.open(out_path, "wb") as o:
        o.setnchannels(2)
        o.setsampwidth(2)
        o.setframerate(SR)
        o.writeframes(out.tobytes())
    print("ok", out_path, f"{total:.2f}s")


if __name__ == "__main__":
    main(*sys.argv[1:4])
