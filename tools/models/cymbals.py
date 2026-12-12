"""Génère cymbals.sculta : coquilles de crash et de ride avec épaisseur réelle, trou central,
bord arrondi, et la quincaillerie de montage (feutres, coupelle, rondelle, tige, écrou papillon).

Usage : python3 tools/models/cymbals.py > tools/models/cymbals.sculta
Le profil reprend la courbe de cymbalGeometry() (src/canvas/kit/geometry.ts) : même encombrement.
Repère Sculta : Z vers le haut (devient Y dans le .glb), origine = centre du plan du bord.
"""
import math

HOLE = 0.0065      # trou central (rayon)
ROD = 0.004        # tige du pied
FELT_R = 0.021


def raw_top(r, radius, bell, bow):
    """Surface supérieure : cloche en dôme puis bombé (identique à cymbalGeometry)."""
    if r < bell:
        k = r / bell
        return bow + bell * 0.42 * math.sqrt(max(0.0, 1 - k ** 3))
    k = (r - bell) / (radius - bell)
    return bow * (1 - k ** 0.8)


def top(r, radius, bell, bow, fillet=0.007):
    """Même courbe, avec un congé à la base de la cloche (moyenne glissante sur ±7 mm)."""
    n = 15
    acc = 0.0
    for i in range(n):
        rr = min(radius, max(0.0, r + fillet * (2 * i / (n - 1) - 1)))
        acc += raw_top(rr, radius, bell, bow)
    return acc / n if abs(r - bell) < fillet * 1.5 else raw_top(r, radius, bell, bow)


def thickness(r, radius):
    """Plus épaisse à la cloche (2,2 mm) qu'au bord (0,9 mm), comme une cymbale coulée."""
    return 0.0022 + (0.0009 - 0.0022) * (r / radius)


def profile(radius, bell, bow, n=44):
    # Échantillonnage plus serré près de la cloche et du bord.
    rs = [HOLE + (radius - 0.0012 - HOLE) * (0.5 - 0.5 * math.cos(math.pi * i / n)) for i in range(n + 1)]
    up = [(r, top(r, radius, bell, bow)) for r in rs]
    down = [(r, top(r, radius, bell, bow) - thickness(r, radius)) for r in reversed(rs)]
    # Bord arrondi : demi-cercle entre la face supérieure et la face inférieure.
    t = thickness(radius, radius)
    zc = top(radius - 0.0012, radius, bell, bow) - t / 2
    rim = [(radius - 0.0012 + (t / 2 + 0.0012 - t / 2) * math.sin(a) * 1.0, zc + (t / 2) * math.cos(a))
           for a in [math.pi * k / 6 for k in range(1, 6)]]
    pts = up + rim + down
    return ", ".join(f"({r:.5f}, {z:.5f})" for r, z in pts)


def cymbal(name, radius, bell, bow):
    crown = top(0, radius, bell, bow)          # sommet de la cloche
    under = crown - thickness(0, radius)       # dessous de la cloche
    felt_h = 0.014
    return f"""
# --- {name} ---
{name}_shell = revolve([{profile(radius, bell, bow)}], segs=96)
  | cut(cyl({HOLE}, 0.4, segs=32))
  | smooth(angle=30)
  | mat("bronze", color=(0.80, 0.62, 0.30), metallic=1.0, roughness=0.3)
{name}_felt = cyl({FELT_R}, {felt_h}, segs=32, z0={crown + 0.0004:.5f})
  | add(cyl({FELT_R}, 0.012, segs=32, z0={under - 0.0124:.5f}))
  | cut(cyl({ROD + 0.0003}, 0.4, segs=24))
  | mat("felt", color=(0.48, 0.13, 0.19), roughness=1.0)
_{name}_cup = cone(0.012, 0.024, 0.006, segs=40) | align_z0({under - 0.0124 - 0.006:.5f}) | cut(cyl({ROD + 0.0003}, 0.4, segs=24))
_{name}_washer = cyl(0.016, 0.0016, segs=40, z0={crown + 0.0004 + felt_h:.5f}) | cut(cyl({ROD + 0.0003}, 0.4, segs=24))
_{name}_rod = cyl({ROD}, {crown + 0.034 + 0.03:.5f}, segs=20, z0=-0.03)
_{name}_boss = cyl(0.0075, 0.011, segs=6, z0={crown + 0.002 + felt_h:.5f}) | bevel(top_rim, 0.0012)
_{name}_wing = extrude2d([(0.005, 0.0), (0.016, 0.002), (0.024, 0.009), (0.026, 0.016), (0.022, 0.02), (0.014, 0.016), (0.006, 0.011)], -0.0015, 0.0015)
  | rot(90, 0, 0) | move(0, 0, {crown + 0.002 + felt_h + 0.001:.5f})
_{name}_wing2 = _{name}_wing | mirror(x)
{name}_metal = _{name}_rod | add(_{name}_cup) | add(_{name}_washer) | add(_{name}_boss) | add(_{name}_wing) | add(_{name}_wing2)
  | mat("chrome", color=(0.85, 0.86, 0.88), metallic=1.0, roughness=0.18)
"""


print("# Généré par tools/models/cymbals.py : modifier le générateur, pas ce fichier.")
print(cymbal("crash", 0.229, 0.06, 0.024))
print(cymbal("ride", 0.254, 0.075, 0.026))
