"""5. The pencil outline he paints over, his signature in ink, the icon, and photographs with their hidden data removed."""
import os, struct; ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import cv2, numpy as np
from scipy.ndimage import gaussian_filter
S, A, W = ROOT+'/photos-originals/', ROOT+'/assets/', ROOT+'/tools/art/work/'
os.makedirs(A+'originals', exist_ok=True)
def strip(src, dst):
    """Copy a JPEG without re-compressing it, leaving out location, camera and date records."""
    d = open(src, 'rb').read(); o = bytearray(d[:2]); i = 2
    while i < len(d):
        m = d[i+1]
        if m == 0xDA: o += d[i:]; break
        n = struct.unpack('>H', d[i+2:i+4])[0]; seg = d[i:i+2+n]
        if not (0xE0 <= m <= 0xEF or m == 0xFE) or m in (0xE0, 0xEE) or (m == 0xE2 and seg[4:15] == b'ICC_PROFILE'): o += seg
        i += 2+n
    open(dst, 'wb').write(o)
for k in ['bird', 'moon', 'giraffe', 'deer', 'elephant', 'pier']: strip(S+k+'.jpg', A+'originals/'+k+'.jpg')
strip(S+'family.jpg', A+'photo-family.jpg')
im = cv2.imread(W+'rect/bird.png'); g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32)
ink = cv2.morphologyEx(g, cv2.MORPH_BLACKHAT, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (17, 17))); m = np.zeros(g.shape, np.uint8)
for name, x, y in [('bird_body', 602, 57), ('bird_wing', 1074, 2), ('flower', 0, 0)]:
    c = cv2.imread(W+'cut/'+name+'.png', -1)[..., 3]; h, w = c.shape; m[y:y+h, x:x+w] = np.maximum(m[y:y+h, x:x+w], c)
e = cv2.morphologyEx((m > 127).astype(np.uint8)*255, cv2.MORPH_GRADIENT, np.ones((6, 6), np.uint8)).astype(np.float32)/255
a = np.clip((ink-22)/45, 0, 1)*(cv2.dilate(m, np.ones((7, 7))) > 60); a = np.maximum(a, gaussian_filter(e, 1)*.9)
a *= np.clip(.75+gaussian_filter(np.random.default_rng(1).normal(size=a.shape), 1)*1.1, .3, 1)
cv2.imwrite(A+'sketch-bird.webp', np.dstack([np.full(a.shape, v, np.uint8) for v in (72, 62, 60)]+[(a*255).astype(np.uint8)]), [cv2.IMWRITE_WEBP_QUALITY, 80])
s = cv2.imread(A+'signature.png', -1); s[..., :3] = (26, 22, 20); cv2.imwrite(A+'signature-ink.png', cv2.resize(s, (378, 128), interpolation=cv2.INTER_AREA))
cv2.imwrite(A+'icon.png', cv2.resize(im[20:420, 690:1090], (180, 180), interpolation=cv2.INTER_AREA))
