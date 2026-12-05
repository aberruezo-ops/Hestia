# remotion-video

Vídeos de Hestía con Remotion. Composiciones: `HestiaReel` (reel de las tres Hestías) y `ConVoz` (vídeo con voz en off, subtítulos palabra a palabra y la H del apartamento).

## Instalación

```bash
cd remotion-video && npm install
```

## Vídeo con voz, paso a paso

1. **Guion** en un `.txt` (de tú, sin exclamaciones, solo hechos de `strategy/redes/hechos-y-ventajas.md`).
2. **Voz**: la real de Alex o Fran (grabada en `public/voz/guion.wav`) o una sintética:
   - borrador gratis y local: `python3 scripts/voz-local.py guion.txt public/voz/guion.wav --modelo es_ES-davefx-medium.onnx` (Piper, `pip install piper-tts`);
   - versión final: voz de mayor calidad (por ejemplo Higgsfield, con coste en créditos).
3. **Subtítulos**: `python3 scripts/transcribir.py public/voz/guion.wav public/voz/guion.json --guion guion.txt`
   (Whisper da los tiempos; `--guion` pone las palabras bien escritas, por ejemplo «Hestía»). Requiere `pip install faster-whisper`; si el proxy bloquea el modelo, `HF_HUB_DISABLE_XET=1`.
4. **Props** (`props.json`): `{ "fondo": "assets/foto-o-video", "audio": "voz/guion.wav", "subtitulos": <contenido de guion.json>, "apt": "mar" }`
   (`apt`: `mar`, `thalassa`, `salinas` o `teal`; `fondo` es una ruta dentro de `public/`).
5. **Render**: `REMOTION_ID=ConVoz REMOTION_PROPS=props.json REMOTION_OUT=salida.mp4 node render.mjs`
   (`REMOTION_FRAMES=0-59` renderiza solo unos fotogramas para probar).

La duración sale sola del audio (más 1,2 s de cola). Para enviarlo por WhatsApp, comprimir después con ffmpeg (`-crf 28`, 720p) como en los vídeos de llegada.

## Notas

- Las skills de Remotion (`.claude/skills/remotion-markup`, `remotion-captions`, `remotion-license`) vienen del repo oficial `remotion-dev/skills`.
- Licencia: Remotion es gratis para particulares y empresas pequeñas; confirmar en `remotion-license` si Hestía entra en el tramo gratuito antes de usarlo comercialmente.
