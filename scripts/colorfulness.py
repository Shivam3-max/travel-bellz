# Prints a colourfulness score (Hasler & Süsstrunk) for an image; low values = grayscale/dull.
import sys
from PIL import Image
import numpy as np
im = Image.open(sys.argv[1]).convert('RGB').resize((200, 120))
a = np.asarray(im).astype(float)
R, G, B = a[..., 0], a[..., 1], a[..., 2]
rg = R - G; yb = 0.5 * (R + G) - B
score = np.sqrt(rg.std() ** 2 + yb.std() ** 2) + 0.3 * np.sqrt(rg.mean() ** 2 + yb.mean() ** 2)
bright = a.mean()
print(f"{score:.1f} {bright:.0f}")
