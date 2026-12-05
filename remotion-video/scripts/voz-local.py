#!/usr/bin/env python3
"""Voz sintética local y gratuita (Piper) para borradores. Para la versión final
conviene una voz de más calidad o la voz real de Alex o Fran.

Uso:  python3 scripts/voz-local.py guion.txt public/voz/guion.wav --modelo es_ES-davefx-medium.onnx
Requisitos:  pip install piper-tts  y descargar el modelo .onnx y su .onnx.json de
https://huggingface.co/rhasspy/piper-voices/tree/main/es/es_ES (HF_HUB_DISABLE_XET no aplica a curl).
"""
import argparse, wave
from piper import PiperVoice

ap = argparse.ArgumentParser()
ap.add_argument('texto'); ap.add_argument('salida'); ap.add_argument('--modelo', required=True)
a = ap.parse_args()
voice = PiperVoice.load(a.modelo)
with wave.open(a.salida, 'wb') as wav:
    voice.synthesize_wav(open(a.texto, encoding='utf-8').read().strip(), wav)
print('audio ->', a.salida)
