"""Cut expression sprites from the character sheets. Output = paper-normalised RGB (paper → white), to be drawn with 'multiply'."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
U = '/root/.claude/uploads/aeb82746-7361-5d57-9376-e17df4b7d327/'
def norm(path):
    a = np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    paper = np.stack([ndi.gaussian_filter(ndi.maximum_filter(a[..., c], size=41), 20) for c in range(3)], -1)
    return np.clip(a / np.maximum(paper, 1), 0, 1)
def cells(img, cols, rows, name, pad=0, trim=True):
    H, W = img.shape[:2]; cw, ch = W / cols, H / rows; out = []
    for r in range(rows):
        for c in range(cols):
            x0, x1, y0, y1 = int(c * cw + pad), int((c + 1) * cw - pad), int(r * ch), int((r + 1) * ch)
            t = img[y0:y1, x0:x1].copy()
            dark = 1 - t.min(-1)                                     # how much darker than paper (any channel)
            content = dark > .13
            m = ndi.binary_closing(content, iterations=14); m = ndi.binary_fill_holes(m); m = ndi.binary_opening(m, iterations=3)
            lab, n = ndi.label(m)
            if n:                                                    # keep only the big blobs (the character), drop specks
                sz = ndi.sum(m, lab, range(1, n + 1)); keep = [i + 1 for i, v in enumerate(sz) if v > 0.15 * sz.max()]; m = np.isin(lab, keep)
            m = ndi.binary_dilation(m, iterations=16); m = ndi.gaussian_filter(m.astype(np.float32), 7)[..., None]
            t = 1 - (1 - t) * m
            # feather the cell edge to white so neighbours never leak in
            h, w = t.shape[:2]; yy, xx = np.mgrid[0:h, 0:w]
            m = np.minimum(np.minimum(xx, w - 1 - xx) / 14, np.minimum(yy, h - 1 - yy) / 14).clip(0, 1)[..., None]
            t = 1 - (1 - t) * m
            out.append(t)
    return out
specs = {'pencil': ('1c4e3ce2-image.png', 4, 2), 'eraser': ('0eb44c8b-image.png', 5, 2)}
for k, (f, c, r) in specs.items():
    for i, t in enumerate(cells(norm(U + f), c, r, k)):
        Image.fromarray((t * 255).astype(np.uint8)).save(f'sprites/{k}{i}.png')
        print(k, i, t.shape)
