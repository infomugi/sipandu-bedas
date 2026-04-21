import os
import re

files_to_clean = [
    "html/spm-kesehatan.html",
    "html/spm-pendidikan.html",
    "html/spm-perumahan.html",
    "html/spm-pu.html",
    "html/spm-sosial.html",
    "html/spm-trantibum.html",
    "html/verifikasi-berjenjang.html",
    "html/verifikasi-desa.html",
    "html/rtl-dinas.html"
]

for file in files_to_clean:
    if os.path.exists(file):
        with open(file, "r") as f:
            content = f.read()

        # Remove massive inline styles from .btn-primary
        content = re.sub(
            r'(class="btn-primary[^"]*")\s*style="margin-top:2rem;width:100%;padding:0\.9375rem 1\.5rem;border-radius:0\.875rem;border:none;font-weight:700;font-size:0\.875rem;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:0\.5rem;font-family:\'Plus Jakarta Sans\',sans-serif;"',
            r'\1 style="margin-top:2rem;"',
            content
        )

        with open(file, "w") as f:
            f.write(content)
        print(f"Cleaned {file}")
