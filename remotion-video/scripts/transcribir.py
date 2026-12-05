#!/usr/bin/env python3
"""Transcribe un audio con Whisper (faster-whisper) y guarda subtítulos por palabra
en el formato Caption de Remotion (JSON).

Uso:  python3 scripts/transcribir.py public/voz/guion.wav public/voz/guion.json [--modelo small] [--idioma es]

Requisitos (una vez):  python3 -m venv .venv && .venv/bin/pip install faster-whisper
Si el proxy bloquea la descarga del modelo:  HF_HUB_DISABLE_XET=1
"""
import argparse, json
from faster_whisper import WhisperModel

ap = argparse.ArgumentParser()
ap.add_argument('audio'); ap.add_argument('salida')
ap.add_argument('--modelo', default='small'); ap.add_argument('--idioma', default='es')
ap.add_argument('--guion', help='texto original: se usan sus palabras (bien escritas) con los tiempos de Whisper')
a = ap.parse_args()

model = WhisperModel(a.modelo, device='cpu', compute_type='int8')
segments, _ = model.transcribe(a.audio, language=a.idioma, word_timestamps=True, vad_filter=True, beam_size=5)
captions = []
for seg in segments:
    for w in (seg.words or []):
        captions.append({
            'text': (' ' if captions else '') + w.word.strip(),
            'startMs': round(w.start * 1000), 'endMs': round(w.end * 1000),
            'timestampMs': round((w.start + w.end) * 500),
            'confidence': round(w.probability, 3) if w.probability is not None else None,
        })

def alinear_guion(captions, texto):
    """Pone las palabras del guion sobre los tiempos que oyó Whisper (Whisper se equivoca con nombres como Hestía)."""
    import difflib, re, unicodedata
    norm = lambda w: re.sub(r'\W', '', unicodedata.normalize('NFD', w.lower())).encode('ascii', 'ignore').decode()
    guion = texto.split()
    heard = [norm(c['text']) for c in captions]
    want = [norm(w) for w in guion]
    tiempos = [None] * len(guion)
    for blk in difflib.SequenceMatcher(None, want, heard, autojunk=False).get_matching_blocks():
        for k in range(blk.size):
            c = captions[blk.b + k]; tiempos[blk.a + k] = (c['startMs'], c['endMs'])
    ini, fin = captions[0]['startMs'], captions[-1]['endMs']
    i = 0
    while i < len(guion):
        if tiempos[i] is None:
            j = i
            while j < len(guion) and tiempos[j] is None: j += 1
            t0 = tiempos[i - 1][1] if i > 0 else ini
            t1 = tiempos[j][0] if j < len(guion) else fin
            pesos = [max(len(guion[k]), 1) for k in range(i, j)]
            acum = t0
            for k, peso in zip(range(i, j), pesos):
                dur = (t1 - t0) * peso / sum(pesos)
                tiempos[k] = (round(acum), round(acum + dur)); acum += dur
            i = j
        else:
            i += 1
    return [{'text': (' ' if k else '') + w, 'startMs': t[0], 'endMs': t[1], 'timestampMs': round((t[0] + t[1]) / 2), 'confidence': None}
            for k, (w, t) in enumerate(zip(guion, tiempos))]

if a.guion and captions:
    captions = alinear_guion(captions, open(a.guion, encoding='utf-8').read())
json.dump(captions, open(a.salida, 'w'), ensure_ascii=False, indent=1)
print(f'{len(captions)} palabras -> {a.salida}')
