"""Build the standalone Wellness beta with the desktop spatial engine and the approved catalogue."""
import json
import os
import re
import shutil
import subprocess
import tempfile
import zipfile
from pathlib import Path
from verificar_portada import verify

android = Path(__file__).resolve().parent
web = android.parent
workspace = web.parent
legacy = workspace / 'orbital_actual_20261125'
release = Path(os.environ['LOCALAPPDATA']) / 'ORBITAL/wellness/versiones/beta-20261208-biblioteca'
installed = release / web.name
sdk = Path(tempfile.gettempdir()) / 'orbital-android-build'
java = next((sdk / 'jdk').rglob('javac.exe')).parent
jar = next((sdk / 'platform').rglob('android.jar'))
buildtools = next((sdk / 'build').rglob('aapt2.exe')).parent
destination = android / 'Orbital-Wellness-Beta.apk'
picks = json.loads((web / 'biblioteca-aprobada.json').read_text('utf-8-sig'))
catalog = json.loads((installed / 'estudio-catalogo.json').read_text('utf-8-sig'))
metadata = {p['url']: p for p in catalog}
source = (legacy / 'index.html').read_text('utf-8')
bank = json.loads(re.search(r'id="BANCO">(.*?)</script>', source, re.S)[1])
files = {}
rows = []
def resource(src, url):
    if not src.is_file():
        raise FileNotFoundError(src)
    files['wellness-diseno-producto/'+url] = src
    return url
for p in picks:
    identifier = p['id']
    if identifier.startswith('banco/'):
        entry = bank[identifier[6:]]
        info = entry.get('_info', {})
        mode = info.get('modo', 'strikes')
        if p['category'] == 'Instrumentos' or mode in ('sus', 'cont'):
            order = ['sustain_loops', 'strikes', 'notes', 'grains']
        elif mode == 'grains':
            order = ['grains', 'strikes', 'notes', 'sustain_loops']
        else:
            order = ['strikes', 'notes', 'sustain_loops', 'grains']
        sample = next(entry[k][0]['u'] for k in order if entry.get(k))
        url = resource(legacy / sample, 'assets/banco-aprobado/'+sample)
        picture = info.get('img', '')
        if picture and (legacy / picture).is_file():
            photo = resource(legacy / picture, 'assets/banco-aprobado/'+picture)[7:]
        else:
            photo = {'Animales':'bosque-foto.png','Instrumentos':'vista-cuenco.png','Fondos y ambientes':'mar-foto.png'}[p['category']]
    else:
        url = identifier.removeprefix('aprobado/')
        resource(installed / url, url)
        photo = metadata.get(url,{}).get('foto','tonos.webp')
    rows.append({'id':identifier,'nombre':p['label'],'familia':p['family'],'grupo':p['category'],'categoria':'Paisajes' if p['category']=='Fondos y ambientes' else 'Sonidos','url':url,'foto':photo})
music = [p for p in catalog if p['categoria']=='Música']
for t in music:
    resource(installed / t['url'], t['url'])
assert len(rows)==127 and len({r['id'] for r in rows})==127
(web/'biblioteca-movil-resuelta.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding='utf8')
print('Resolved',len(rows),'approved sounds and',len(music),'music tracks',flush=True)
for path in installed.iterdir():
    if path.is_file() and path.suffix in {'.html','.css','.js','.json'} and not path.name.startswith(('revis','seleccion','consola-antigua','biblioteca-original')):
        files['wellness-diseno-producto/'+path.name]=path
for path in (installed/'assets').rglob('*'):
    if path.is_file() and path.relative_to(installed/'assets').parts[0] not in {'estudio','consola-antigua'}:
        files[path.relative_to(release).as_posix()]=path
for path in (release/'prototipos').rglob('*'):
    if path.is_file():
        files[path.relative_to(release).as_posix()]=path
files.pop('wellness-diseno-producto/estudio-catalogo.json',None)
for key in list(files):
    path = workspace / key
    if path.is_file() and path.suffix in {'.js', '.html', '.css'}:
        files[key] = path
for path in (web/'assets/acontecimientos/extremo').glob('*.opus'):
    files[path.relative_to(workspace).as_posix()] = path
entry = web / 'tinta.html'
for identifier in ('volverSeccion', 'musicaPractica', 'portada', 'dial', 'zonaInterior'):
    assert f'id="{identifier}"' in entry.read_text('utf8'), identifier
files['wellness-diseno-producto/index.html'] = entry
songs = json.loads(files['wellness-diseno-producto/assets/healing/canciones.json'].read_text('utf-8-sig'))
for song in songs:
    for track in song['tracks']:
        for chunk in range((track['frames'] + 575999) // 576000):
            relative = f"{track['source']}/{chunk:03}.opus"
            path = legacy / 'audio-web/healing' / relative
            if not path.is_file() or not path.stat().st_size:
                raise FileNotFoundError(path)
            files['musica-healing/' + relative] = path
for name in ['respiracion.js', 'wellness-espejo.js']:
    relative = 'prototipos/wellness_facil/assets/iah-extra/' + name
    files[relative] = workspace / relative
env={**os.environ,'JAVA_HOME':str(java.parent),'PATH':str(java)+';'+os.environ['PATH']}
def run(*args):
    subprocess.run([str(a) for a in args],check=True,env=env)
with tempfile.TemporaryDirectory(prefix='orbital-wellness-apk-') as tmp:
    t=Path(tmp)
    classes=t/'classes'; classes.mkdir()
    run(java/'javac.exe','-encoding','UTF-8','--release','8','-classpath',jar,'-d',classes,android/'WellnessActivity.java')
    run(java/'jar.exe','cf',t/'app.jar','-C',classes,'.')
    run(java/'java.exe','-cp',buildtools/'lib/d8.jar','com.android.tools.r8.D8','--min-api','26','--lib',jar,'--output',t,t/'app.jar')
    run(buildtools/'aapt2.exe','compile','--dir',android/'res','-o',t/'resources.zip')
    run(buildtools/'aapt2.exe','link','-I',jar,'--manifest',android/'AndroidManifest.xml','-o',t/'base.apk',t/'resources.zip')
    with zipfile.ZipFile(t/'base.apk','a') as z:
        z.write(t/'classes.dex','classes.dex')
        z.writestr('assets/wellness-diseno-producto/estudio-catalogo.json',json.dumps(rows+music,ensure_ascii=False).encode('utf8'))
        for name,path in sorted(files.items()):
            compress=zipfile.ZIP_DEFLATED if path.suffix.lower() in {'.html','.js','.json','.css','.svg'} else zipfile.ZIP_STORED
            z.write(path,'assets/'+name,compress_type=compress,compresslevel=2)
    run(buildtools/'zipalign.exe','-f','4',t/'base.apk',t/'aligned.apk')
    key=Path.home()/'.android/orbital-mobile-demo.jks'
    signer=[java/'java.exe','-jar',buildtools/'lib/apksigner.jar']
    run(*signer,'sign','--ks',key,'--ks-pass','pass:android','--v4-signing-enabled','false','--out',t/'signed.apk',t/'aligned.apk')
    run(*signer,'verify',t/'signed.apk')
    verify(t/'signed.apk')
    with zipfile.ZipFile(t/'signed.apk') as z:
        assert all('assets/wellness-diseno-producto/'+r['url'] in z.namelist() for r in rows)
        assert any(n.endswith('espejo-datos.js') for n in z.namelist())
    shutil.move(t/'signed.apk',destination)
print(destination, destination.stat().st_size)
