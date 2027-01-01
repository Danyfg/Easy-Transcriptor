"""Dibuja icon.png e icon.ico: ondas de voz sobre el amarillo de Easy Capture.
Uso:  python design/icono.py   (necesita Pillow)"""
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
Y, K = "#FFCF24", "#161A18"
SIZES = [16, 20, 24, 32, 40, 48, 64, 128, 256]
# Sobre un lienzo de 512: izquierda, arriba, derecha y abajo de cada barra
BARS = [(95, 210, 138, 302), (165, 151, 208, 362), (235, 101, 278, 412), (305, 171, 348, 342), (375, 206, 418, 307)]
# En pequeño las barras van a píxeles exactos, para que no salgan borrosas: (x, ancho, alto)
SMALL = {
    16: [(3, 1, 2), (5, 1, 6), (7, 2, 10), (10, 1, 6), (12, 1, 2)],
    20: [(3, 2, 4), (6, 2, 8), (9, 2, 12), (12, 2, 6), (15, 2, 4)],
    24: [(5, 2, 4), (8, 2, 10), (11, 2, 14), (14, 2, 8), (17, 2, 4)],
    32: [(7, 2, 6), (11, 2, 14), (15, 2, 20), (19, 2, 10), (23, 2, 6)],
}


def render(n):
    s = n * max(4, -(-1024 // n))
    im = Image.new("RGBA", (s, s))
    d = ImageDraw.Draw(im)
    u = s / 512
    d.rounded_rectangle([16 * u, 16 * u, 496 * u - 1, 496 * u - 1], 112 * u, fill=Y)
    if n in SMALL:
        p = s // n
        for x, w, h in SMALL[n]:
            top = (n - h) // 2
            d.rounded_rectangle([x * p, top * p, (x + w) * p - 1, (top + h) * p - 1], p * w * 0.3, fill=K)
    else:
        for x0, y0, x1, y1 in BARS:
            d.rounded_rectangle([x0 * u, y0 * u, x1 * u - 1, y1 * u - 1], (x1 - x0) / 2 * u, fill=K)
    return im.resize((n, n), Image.Resampling.BOX if n in SMALL else Image.Resampling.LANCZOS)


if __name__ == "__main__":
    icons = [render(n) for n in SIZES]
    icons[-1].save(ROOT / "icon.ico", sizes=[(n, n) for n in SIZES], append_images=icons[:-1])
    render(512).save(ROOT / "icon.png")
