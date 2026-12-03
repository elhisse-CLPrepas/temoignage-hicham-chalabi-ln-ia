from pathlib import Path
import json
import subprocess
from html import escape
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.colors import HexColor
import fitz
from PIL import Image, ImageOps, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'output/pdf'
TMP = ROOT / 'tmp/pdfs'
OUT.mkdir(parents=True, exist_ok=True)
TMP.mkdir(parents=True, exist_ok=True)
data = json.loads(subprocess.check_output(
    ['node', '--input-type=module', '-e', "import {ecrans} from './Projet-Vite/src/texte.js'; console.log(JSON.stringify(ecrans))"],
    cwd=ROOT, encoding='utf-8'))
for name, file in [('Sans', 'segoeui.ttf'), ('SansBold', 'segoeuib.ttf'), ('Serif', 'georgia.ttf')]:
    pdfmetrics.registerFont(TTFont(name, 'C:/Windows/Fonts/' + file))
pdfmetrics.registerFontFamily('Sans', normal='Sans', bold='SansBold')
W, H = 960, 540
NAVY, GOLD, INK, CREAM = map(HexColor, ['#081c36', '#bb8d38', '#172a3e', '#faf7f0'])
path = OUT / 'Temoignage-Hicham-Chalabi-LN-IA.pdf'
c = canvas.Canvas(str(path), pagesize=(W,H))
c.setTitle('Témoignage - Abderrahman El Hisse - Hicham Chalabi')
c.setAuthor('Abderrahman El Hisse | LN-IA')

def para(text, x, top, width, size=19, leading=29, color=INK, font='Sans'):
    p = Paragraph(text, ParagraphStyle('p', fontName=font, fontSize=size, leading=leading, textColor=color))
    _, height = p.wrap(width, H)
    assert top-height >= 62, (text, top, height)
    p.drawOn(c, x, top-height)
    return top-height

def poster(file, label):
    c.bookmarkPage(label)
    c.addOutlineEntry(label, label, level=0)
    c.drawImage(str(ROOT / 'Affiches' / file), 0, 0, W, H)
    c.showPage()

poster('01-Ouverture.jpg', 'Ouverture')
groups = [([0], 'Introduction', 'Me présenter'),
          ([1], 'Axe 1', 'La rencontre et le parcours à l’EMC'),
          ([2], 'Axe 2', 'Ce que j’ai appris sur moi'),
          ([3,4], 'Axe 3', 'Écouter, questionner et accompagner'),
          ([5,6], 'Axe 4', 'Former à l’IA et transmettre'),
          ([7], 'Conclusion', 'Remercier et transmettre')]
for n, (indices, label, title) in enumerate(groups, 2):
    c.bookmarkPage(label)
    c.addOutlineEntry(label, label, level=0)
    c.setFillColor(CREAM); c.rect(0,0,W,H,fill=1,stroke=0)
    c.setFillColor(NAVY); c.rect(0,0,196,H,fill=1,stroke=0)
    c.setFillColor(GOLD); c.rect(196,0,4,H,fill=1,stroke=0)
    c.setFont('SansBold',12); c.drawString(27,495,'TÉMOIGNAGE')
    c.setFillColor(HexColor('#ffffff')); c.setFont('Serif',28); c.drawString(27,430,label)
    c.setStrokeColor(GOLD); c.setLineWidth(1); c.line(27,408,163,408)
    c.setFont('Sans',12)
    for y, text in [(367,'Abderrahman'),(348,'El Hisse'),(287,'Pour Monsieur'),(268,'Hicham Chalabi')]:
        c.drawString(27,y,text)
    c.setFillColor(HexColor('#e1bf7c')); c.setFont('Sans',11)
    c.drawString(27,102,'EMC-Maroc')
    c.drawString(27,84,'CS-Maroc')
    c.setFont('Serif',22); c.drawString(27,38,'LN-IA')
    c.setFillColor(GOLD); c.setFont('SansBold',10)
    c.drawString(237,495,'CE QUE LE COACHING A CHANGÉ DANS MA FAÇON D’ENSEIGNER')
    top = para(escape(title),237,455,680,27,34,font='Serif') - 26
    if len(indices) == 1:
        e = data[indices[0]]
        for text in e['texte']:
            top = para(escape(text),237,top,668,20,30)-18
    else:
        for col, idx in enumerate(indices):
            x = 237 + col*350
            e = data[idx]
            y = para(escape(e['titre']),x,top,318,16,22,color=GOLD,font='SansBold')-18
            for text in e['texte']:
                y = para(escape(text),x,y,318,17,25)-16
        c.setStrokeColor(HexColor('#ddd4c2')); c.line(568,85,568,top)
    c.setStrokeColor(HexColor('#ddd4c2')); c.line(237,49,918,49)
    c.setFont('Sans',10); c.setFillColor(INK)
    c.drawString(237,29,'Abderrahman El Hisse  ·  Témoignage')
    c.drawRightString(918,29,f'{n:02d} / 08')
    c.showPage()
poster('02-Cloture.jpg', 'Clôture')
c.save()

doc=fitz.open(path)
assert len(doc)==8
for i, (indices, _, _) in enumerate(groups,1):
    extracted=' '.join(doc[i].get_text().split())
    for idx in indices:
        for text in data[idx]['texte']:
            assert ' '.join(text.split()) in extracted, f'Texte absent page {i+1}'
thumbs=[]
for i, page in enumerate(doc):
    pix=page.get_pixmap(matrix=fitz.Matrix(1.2,1.2), alpha=False)
    pix.save(str(TMP/f'page-{i+1:02d}.png'))
    im=Image.frombytes('RGB',[pix.width,pix.height],pix.samples)
    im.thumbnail((640,360))
    thumbs.append(im)
sheet=Image.new('RGB',(1280,4*390),'#d6d9dd')
draw=ImageDraw.Draw(sheet)
for i, im in enumerate(thumbs):
    x=(i%2)*640; y=(i//2)*390
    sheet.paste(im,(x,y)); draw.text((x+10,y+365),f'Page {i+1}',fill='black')
sheet.save(TMP/'apercu.png')
print(f'PDF créé et textes vérifiés : {path} ({len(doc)} pages)')
