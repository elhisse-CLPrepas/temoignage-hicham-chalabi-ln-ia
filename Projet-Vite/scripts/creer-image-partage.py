from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

racine = Path(__file__).resolve().parents[2]
image = Image.new("RGB", (1200, 630), "#0d2049")
dessin = ImageDraw.Draw(image)
polices = Path("C:/Windows/Fonts")
normal = ImageFont.truetype(str(polices / "segoeui.ttf"), 28)
titre = ImageFont.truetype(str(polices / "segoeuib.ttf"), 56)
logo = Image.open(racine / "logo-LN-IA.png").convert("RGB")
logo.thumbnail((300, 150))
image.paste(logo, (70, 45))
dessin.rectangle((70, 232, 160, 238), fill="#d8b361")
dessin.text((70, 270), "Témoignage pour", font=titre, fill="white")
dessin.text((70, 343), "Hicham Chalabi", font=titre, fill="#e7c57c")
dessin.text((70, 460), "Abderrahman El Hisse", font=normal, fill="white")
dessin.text((70, 510), "Coaching · Pédagogie · Transmission", font=normal, fill="#c4cede")
image.save(racine / "Affiches/partage-temoignage.jpg", quality=93)
