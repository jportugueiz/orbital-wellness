"""Check the startup contract against files inside the actual Wellness APK."""
from html.parser import HTMLParser
from pathlib import PurePosixPath
from zipfile import ZipFile
import posixpath
import sys

class Shell(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.scripts = []
        self.routes = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if "id" in a:
            self.ids.add(a["id"])
        if "data-abrir" in a:
            self.routes.append(a["data-abrir"])
        if tag == "script" and a.get("src"):
            self.scripts.append(a["src"])

def verify(apk):
    root = PurePosixPath("assets/wellness-diseno-producto")
    with ZipFile(apk) as archive:
        shell = Shell()
        shell.feed(archive.read(str(root / "index.html")).decode("utf-8-sig"))
        missing = {"volverSeccion","musicaPractica","zonaInterior","portada","guide","dial"} - shell.ids
        if missing:
            raise ValueError(f"Portada incompatible, faltan {sorted(missing)}")
        for path in shell.scripts + ["practica.html","assets/healing/canciones.json"]:
            archive.getinfo(posixpath.normpath(str(root / path)))
        expected = ["estudio","healing","bano","yoga","chakras","mudras","instrumentos","alma","respiracion","universo"]
        for name in ("index.html", "tinta.html", "mineral.html"):
            layout = Shell()
            layout.feed(archive.read(str(root / name)).decode("utf-8-sig"))
            if layout.routes != expected:
                raise ValueError(f"Orden de portada incorrecto en {name}: {layout.routes}")
        print(f"Portada APK verificada: {len(shell.routes)} accesos y {len(shell.scripts)} scripts")

if __name__ == "__main__":
    verify(sys.argv[1])
