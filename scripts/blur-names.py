#!/usr/bin/env python3
"""Blur third-party names, emails and avatars in screenshots, using Tesseract word boxes.

Usage: python3 scripts/blur-names.py <in_dir> <out_dir> --names "Manuela,Spiga" --phrases "Truc Anh" \
         [--keep-before "Claire"] [--box "file.jpg:x,y,w,h"]...
Matching is case-insensitive and ignores accents/punctuation. Words containing any --email-domain are blurred too.
"""
import argparse, csv, io, subprocess, sys, unicodedata, re
from pathlib import Path
from PIL import Image, ImageFilter

def norm(s):
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode()
    return re.sub(r'[^a-z0-9@.\-]', '', s.lower())

def ocr_words(img, scale=2):
    big = img.resize((img.width * scale, img.height * scale), Image.LANCZOS)
    buf = io.BytesIO(); big.save(buf, 'PNG')
    out = subprocess.run(['tesseract', 'stdin', 'stdout', '--psm', '11', 'tsv'],
                         input=buf.getvalue(), capture_output=True, check=True).stdout.decode()
    words = []
    for r in csv.DictReader(io.StringIO(out), delimiter='\t', quoting=csv.QUOTE_NONE):
        if r['level'] == '5' and r['text'].strip():
            x, y, w, h = (int(r[k]) // scale for k in ('left', 'top', 'width', 'height'))
            words.append((r['text'], x, y, w, h))
    return words

def blur_box(img, x, y, w, h, pad=4, radius=9):
    box = (max(0, x - pad), max(0, y - pad), min(img.width, x + w + pad), min(img.height, y + h + pad))
    img.paste(img.crop(box).filter(ImageFilter.GaussianBlur(radius)), box)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('in_dir'); ap.add_argument('out_dir')
    ap.add_argument('--names', default='')          # single tokens always blurred
    ap.add_argument('--phrases', default='')        # multi-word sequences, comma separated
    ap.add_argument('--email-domain', action='append', default=[])
    ap.add_argument('--box', action='append', default=[])  # extra fixed regions: file:x,y,w,h
    ap.add_argument('--only', default='')           # comma list of filename substrings to process
    a = ap.parse_args()
    names = {norm(n) for n in a.names.split(',') if n.strip()}
    phrases = [[norm(p) for p in ph.split()] for ph in a.phrases.split(',') if ph.strip()]
    boxes = {}
    for b in a.box:
        f, coords = b.split(':'); boxes.setdefault(f, []).append(tuple(int(v) for v in coords.split(',')))
    out = Path(a.out_dir); out.mkdir(parents=True, exist_ok=True)
    for p in sorted(Path(a.in_dir).glob('*.jpg')):
        if a.only and not any(s in p.name for s in a.only.split(',')):
            continue
        img = Image.open(p).convert('RGB')
        words = ocr_words(img)
        toks = [norm(w[0]) for w in words]
        hit = set()
        for i, tk in enumerate(toks):
            base = tk.strip('.,:;')
            if any(n and n in base for n in names) or any(d in tk for d in a.email_domain):
                hit.add(i)
            for ph in phrases:
                if all(i + k < len(toks) and ph[k] in toks[i + k] for k in range(len(ph))):
                    hit.update(range(i, i + len(ph)))
        for i in sorted(hit):
            blur_box(img, *words[i][1:])
        for bx in boxes.get(p.name, []):
            blur_box(img, *bx, pad=0, radius=12)
        img.save(out / p.name, quality=92)
        print(p.name, 'blurred:', [words[i][0] for i in sorted(hit)], 'boxes:', len(boxes.get(p.name, [])))

if __name__ == '__main__':
    main()
