"""Records every story line in web/story.js with the Kokoro voice model.

Needs: pip install kokoro-onnx soundfile, ffmpeg, and kokoro-v1.0.onnx plus voices-v1.0.bin
from https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0

Usage: python tools/voices.py <folder with the two model files> [--list]
It only records lines that have no file yet, and removes files that no line uses.
"""
import json, os, re, subprocess, sys, tempfile

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'web')
OUT = os.path.join(ROOT, 'voice')
# speaker: (voice, language, speed, pitch, extra ffmpeg filter)
CAST = {
    'Remy': ('am_michael', 'en-us', 0.98, 1, ''),
    'Odette': ('af_bella', 'en-us', 1.05, 1, ''),
    'Nonna Bea': ('bf_isabella', 'en-gb', 1.0, 0.9, ''),
    'Wick': ('am_fenrir', 'en-us', 1.08, 1, ''),
    'Hale': ('bm_george', 'en-gb', 0.95, 1, ''),
    'Rusk': ('am_onyx', 'en-us', 1.0, 1, ''),
    'Bruno': ('am_adam', 'en-us', 1.0, 0.91, ''),
    'Greycoat': ('am_eric', 'en-us', 1.1, 1, ''),
    'Radio': ('af_nova', 'en-us', 1.05, 1, 'highpass=f=350,lowpass=f=3600,'),
}
STR = r"'((?:[^'\\]|\\.)*)'"


def lines():
    src = open(os.path.join(ROOT, 'story.js'), encoding='utf8').read()
    who = '|'.join(CAST)
    found = [(m[1], m[2]) for m in re.finditer(rf"\['({who})', {STR}\]", src)]
    for m in re.finditer(rf"\['({who})', pick\(\[(.*?)\]\)\]", src):
        found += [(m[1], t) for t in re.findall(STR, m[2])]
    total = len(re.findall(rf"\['({who})', (?!#)", src))
    singles = len(re.findall(rf"\['({who})', (?:{STR}|pick\(\[.*?\]\))\]", src))
    if total != singles:
        sys.exit(f'{total - singles} lines are written in a way this script cannot read')
    return list(dict.fromkeys((w, t.replace("\\'", "'")) for w, t in found))


def key(who, text):  # the same sum as voiceKey in web/audio.js
    h = 2166136261
    for c in f'{who}|{text}':
        h = (h ^ ord(c)) * 16777619 & 0xffffffff
    return f'{h:08x}'


def main():
    todo = lines()
    if '--list' in sys.argv:
        for w, t in todo:
            print(key(w, t), w, '|', t)
        return
    import soundfile
    from kokoro_onnx import Kokoro
    model = Kokoro(os.path.join(sys.argv[1], 'kokoro-v1.0.onnx'), os.path.join(sys.argv[1], 'voices-v1.0.bin'))
    os.makedirs(OUT, exist_ok=True)
    keys = {key(w, t): (w, t) for w, t in todo}
    assert len(keys) == len(todo), 'two lines share a key'
    for f in os.listdir(OUT):
        if f[:-4] not in keys:
            os.remove(os.path.join(OUT, f))
    secs = {}
    for k, (w, t) in keys.items():
        path = os.path.join(OUT, k + '.mp3')
        if not os.path.exists(path):
            voice, lang, speed, pitch, extra = CAST[w]
            wav, rate = model.create(t, voice=voice, speed=speed / pitch, lang=lang)
            with tempfile.NamedTemporaryFile(suffix='.wav') as tmp:
                soundfile.write(tmp.name, wav, rate)
                af = f'asetrate={int(rate * pitch)},aresample=24000,{extra}loudnorm=I=-16:TP=-1.5:LRA=11,aresample=24000'
                subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp.name, '-af', af, '-ac', '1', '-b:a', '48k', '-map_metadata', '-1', path], check=True)
        d = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True, check=True)
        secs[k] = round(float(d.stdout), 2)
    with open(os.path.join(ROOT, 'voices.js'), 'w') as f:
        f.write("'use strict';\n// Made by tools/voices.py: the length in seconds of every recorded line in voice/.\nconst VOICES = " + json.dumps(secs, separators=(', ', ': ')) + ';\n')
    print(len(secs), 'lines,', round(sum(secs.values())), 'seconds')


main()
