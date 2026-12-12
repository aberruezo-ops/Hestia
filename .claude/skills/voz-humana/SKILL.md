---
name: voz-humana
description: Quita de un texto en español las señales de que lo ha escrito una IA y lo deja con voz humana y concreta. Úsala siempre que escribas o revises copy, correos, posts, descripciones de anuncios, mensajes a huéspedes o textos de la web de Hestía, y cuando el usuario diga "que no parezca IA", "suena a robot", "humaniza esto" o "revisa el tono". Basada en la página de Wikipedia «Signs of AI writing» (en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing), adaptada al español y a las reglas de marca de Hestía.
---

# Voz humana

Qué delata a una IA no es una palabra suelta, es que **alisa lo concreto en frases genéricas que valdrían para cualquier cosa**. El arreglo casi nunca es cambiar una palabra por un sinónimo: es poner el hecho concreto que falta (una distancia, una hora, un nombre, un número verificado) o borrar la frase.

Se suma a `VOZ-DE-MARCA.md` y a las reglas de estilo de `CLAUDE.md` (siempre de tú, sin exclamaciones, sin guion largo, sin superlativos sin prueba). Si algo choca, mandan esas.

## Cómo aplicarla

1. Escribe o lee el texto y marca cada frase que coincida con la lista de abajo.
2. Para cada una, elige: **borrar** (si no dice nada), **sustituir por un hecho** (de `strategy/redes/hechos-y-ventajas.md`, de `prices.json` o de `reviews.json`) o **decir lo mismo en llano**.
3. Nunca inventes el hecho para rellenar. Si no lo tienes, borra la frase o pregunta.
4. Repasa el resultado con la lista final.

## Patrones a quitar

**Importancia hinchada.** Frases que elevan un detalle a símbolo: «es un testimonio de», «desempeña un papel crucial», «deja una huella imborrable», «refleja la importancia de», «marca un hito», «un referente en». Para un apartamento o una playa: di qué hay, no qué representa.

**Análisis superficial con gerundio al final.** Una frase correcta y, pegada detrás, «destacando…», «subrayando…», «reflejando…», «consolidándose como…», «contribuyendo a…». Corta en el punto antes del gerundio.

**Atribuciones vagas.** «Los expertos coinciden», «muchos viajeros opinan», «es sabido que». Cita la fuente concreta (una reseña literal de `reviews.json` con su autor) o quítalo.

**Cierre en forma de esquema.** «Desafíos y perspectivas de futuro», «en conclusión», «en definitiva», «en resumen» seguidos de una repetición del texto. Termina cuando hayas dicho lo último útil.

**Evitar el verbo «ser/estar/tener».** «Se erige como», «constituye», «alberga», «cuenta con», «se presenta como», «ofrece una experiencia». Escribe «es», «está», «tiene».

**Paralelismo negativo.** «No se trata de X, se trata de Y», «no es solo X, sino también Y», «más que X, Y», «no X, no Y, solo Z». Di Y directamente.

**Regla de tres.** Tres adjetivos o tres frases cortas por inercia («tranquilo, luminoso y acogedor»). Deja el que tenga un dato detrás o pon dos.

**Vocabulario de IA.** Va cambiando con el modelo y la época; la lista actual en español: «crucial», «clave», «fundamental», «pivotal», «sumérgete», «descubre», «explora», «potenciar», «fomentar», «destacar», «cabe destacar», «en el vertiginoso mundo de», «en el panorama actual», «un abanico de», «un sinfín de», «tapiz», «vibrante», «inigualable», «inolvidable», «experiencia única», «oasis», «paraíso». No es que cada palabra esté prohibida; es que su densidad delata. Sustituir una por su sinónimo suele dejar el mismo defecto: reescribe la idea.

**Comunicación con el usuario pegada en el texto.** «Espero que esto te ayude», «¿Quieres que lo adapte?», «Aquí tienes», «Claro, ...», avisos de «como modelo de lenguaje», marcadores como `[nombre]` sin rellenar en un texto final.

**Cautelas de relleno.** «Es importante tener en cuenta que», «conviene recordar», «cabe señalar», «sin embargo, es esencial». Quita el preámbulo y di lo que sigue.

## Estilo y formato

- Títulos en minúscula de frase, no «Cada Palabra En Mayúscula».
- Negrita solo donde un lector con prisa la necesite, no en media docena de palabras por párrafo.
- Listas con «cabecera: explicación» en todas las líneas, solo si de verdad es una lista.
- Sin emojis al inicio de títulos o viñetas (también lo prohíbe `CLAUDE.md`).
- Comillas y apóstrofos rectos en el código y los datos; en el texto, las españolas «» cuando toca.
- Sin guion largo (raya, U+2014): coma, dos puntos, paréntesis o punto. El guion corto (–) vale para rangos.

## Qué sí suena humano

- Una frase corta y otra larga, sin ritmo fijo (el tope de 8 a 20 palabras por frase en todo el texto es una señal).
- Un dato que solo conoce quien estuvo ahí: «a 300 o 400 metros, unos cinco minutos a pie», «la llegada es autónoma desde las 15:00».
- Opinión o límite honestos: «Mar no tiene pistas de pádel».
- Preferir «porque» y «pero» a los conectores de relleno («además», «asimismo», «por otro lado»).
- Tu propia lista: cuando el usuario te pase tres textos suyos, anota sus giros, el largo de sus frases y cómo empieza y cierra, y añádelos aquí como «Voz de Alex y Fran».

## Lista final (antes de entregar)

- [ ] ¿Cada afirmación se puede comprobar en una fuente del proyecto?
- [ ] ¿Alguna frase valdría igual para otro alojamiento? Si sí, concreta o borra.
- [ ] ¿Hay gerundios decorativos al final de frases?
- [ ] ¿Hay «no es X, es Y», tríadas o cierres en esquema?
- [ ] ¿De tú, sin exclamaciones, sin guion largo, sin superlativos sin prueba?
- [ ] ¿Se entiende leído en voz alta como lo diría una persona al teléfono?

## Límites

- No hay detector fiable: un texto limpio de estos patrones puede seguir siendo de IA, y uno humano puede tener alguno. Trátalos como señales, no como prueba.
- No inventes datos para darle «naturalidad». Una frase honesta y plana vale más que una vívida y falsa.
