#!/usr/bin/env python3
"""Menyiapkan satu foto untuk gulir LMD: web/lmd/NAMA.webp (lebar 1920) dan NAMA-k.webp (lebar 840), tanpa metadata.
Pakai: python3 foto_lmd.py SUMBER NAMA [x0,y0,x1,y1] [gamma] [warna]
Potongan dalam pecahan 0-1; gamma di atas 1 menggelapkan, di bawah 1 menerangkan."""
import io, os, sys
from PIL import Image, ImageCms, ImageEnhance, ImageOps
def olah(sumber, nama, potong=(0, 0, 1, 1), gamma=1.0, warna=1.05):
    im = ImageOps.exif_transpose(Image.open(sumber)); icc = im.info.get('icc_profile')
    if icc:
        try: im = ImageCms.profileToProfile(im, ImageCms.ImageCmsProfile(io.BytesIO(icc)), ImageCms.createProfile('sRGB'), outputMode='RGB')
        except Exception: pass
    im = im.convert('RGB'); W, H = im.size; a, b, c, d = potong
    im = im.crop((int(a * W), int(b * H), int(c * W), int(d * H)))
    im = im.resize((1920, round(im.height * 1920 / im.width)), Image.LANCZOS)
    im = ImageEnhance.Color(im.point([round(255 * (i / 255) ** gamma) for i in range(256)] * 3)).enhance(warna)
    tuju = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'web', 'lmd', nama); bersih = Image.new('RGB', im.size); bersih.paste(im)
    bersih.save(tuju + '.webp', quality=72, method=6)
    bersih.resize((840, round(im.height * 840 / 1920)), Image.LANCZOS).save(tuju + '-k.webp', quality=72, method=6)
    return bersih
if __name__ == '__main__':
    p = sys.argv[1:]; olah(p[0], p[1], tuple(map(float, p[2].split(','))) if len(p) > 2 else (0, 0, 1, 1), float(p[3]) if len(p) > 3 else 1.0, float(p[4]) if len(p) > 4 else 1.05)
