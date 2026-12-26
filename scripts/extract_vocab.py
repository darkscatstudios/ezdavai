# -*- coding: utf-8 -*-
"""Extrae el vocabulario temático del manual «Ruso desde cero» (pp. 22–28).

El PDF es la fuente. Uso: python scripts/extract_vocab.py ruta/al/manual.pdf
(o define la variable de entorno RUSO_PDF). El script normaliza los acentos
combinados que pypdf separa con espacios y divide las dos líneas que el manual
maquetó fusionadas.
"""
from __future__ import annotations

import json
import os
import re
import sys
from pathlib import Path

from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]
PDF = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(os.environ.get("RUSO_PDF", "Ruso_desde_cero.pdf"))
OUT = ROOT / "src" / "data" / "vocab.json"

TOPICS = [
    "Saludos y cortesía",
    "Pronombres y preguntas",
    "Familia y personas",
    "Comida y bebida",
    "Casa y objetos",
    "Ciudad y viajes",
    "Países e idiomas",
    "Tiempo y calendario",
    "Naturaleza, clima y animales",
    "Cuerpo y salud",
    "Ropa y colores",
    "Trabajo y estudios",
    "Adjetivos esenciales",
    "Verbos (imperfectivo / perfectivo)",
    "Palabras de enlace y adverbios",
]
TOPIC_SLUGS = {
    "Saludos y cortesía": "saludos",
    "Pronombres y preguntas": "pronombres",
    "Familia y personas": "familia",
    "Comida y bebida": "comida",
    "Casa y objetos": "casa",
    "Ciudad y viajes": "ciudad",
    "Países e idiomas": "países",
    "Tiempo y calendario": "tiempo",
    "Naturaleza, clima y animales": "naturaleza",
    "Cuerpo y salud": "cuerpo",
    "Ropa y colores": "ropa",
    "Trabajo y estudios": "trabajo",
    "Adjetivos esenciales": "adjetivos",
    "Verbos (imperfectivo / perfectivo)": "verbos",
    "Palabras de enlace y adverbios": "conectores",
}

CYR = re.compile(r"[А-Яа-яЁё]")
LATIN = re.compile(r"[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]")


def normalize_ru(text: str) -> str:
    text = text.strip()
    # pypdf deja «ры ́ ба»: el acento combinado queda entre espacios.
    text = re.sub(r"\s+([\u0301])", r"\1", text)
    text = re.sub(r"([\u0301])\s+", r"\1", text)
    text = re.sub(r"\s{2,}", " ", text)
    return text.strip()


def main() -> int:
    reader = PdfReader(str(PDF))
    # Las páginas 22–28 del manual son los índices 21–27.
    text = "\n".join((reader.pages[i].extract_text() or "") for i in range(21, 28))

    # Dos líneas del PDF contienen dos entradas cada una por un fallo de maquetación.
    text = text.replace(
        "газе́та periódico карти́на cuadro",
        "газе́та periódico\nкарти́на cuadro",
    )
    text = text.replace(
        "ско́рая по́мощь ambulancia боле́ть doler; estar enfermo",
        "ско́рая по́мощь ambulancia\nболе́ть doler; estar enfermo",
    )

    entries = []
    current_topic = None
    for raw in text.splitlines():
        line = raw.strip()
        if not line:
            continue
        if line in TOPICS:
            current_topic = line
            continue
        if not CYR.match(line):
            continue
        if line in {"Ruso desde cero"} or re.fullmatch(r"\d+", line):
            continue
        if current_topic is None:
            raise ValueError(f"Entrada sin tema: {line!r}")

        # La parte rusa llega hasta la primera letra latina.
        m = LATIN.search(line)
        if not m:
            raise ValueError(f"Entrada sin traducción: {line!r}")
        ru_raw = line[: m.start()].strip()
        es = line[m.start() :].strip()
        # pypdf puede partir el acento en la traducción (p. ej. «лю ́ ди»).
        es = normalize_ru(es)
        ru = normalize_ru(ru_raw)
        # Casos concretos que la normalización de acentos deja pegados.
        ru = ru.replace("потому́что", "потому́ что")
        ru = re.sub(r"\s*/\s*", " / ", ru)
        if not ru or not es:
            raise ValueError(f"Entrada incompleta: {line!r}")
        entries.append({"ru": ru, "es": es, "topic": current_topic})

    # Las entradas con «(pl. ...)» contienen una forma rusa entre paréntesis;
    # normalizarlas también es útil para mostrar la ficha.
    for i, entry in enumerate(entries, 1):
        entry["id"] = f"w{i:04d}"
        entry["topicSlug"] = TOPIC_SLUGS[entry["topic"]]

    if len(entries) != 568:
        print(f"AVISO: se esperaban 568 entradas y se obtuvieron {len(entries)}", file=sys.stderr)
        for i, e in enumerate(entries, 1):
            print(i, e["ru"], "|", e["es"], "|", e["topic"])
        return 1

    # Duplicados exactos de la parte rusa: se informan, no se eliminan.
    from collections import Counter

    counts = Counter(e["ru"] for e in entries)
    dupes = {k: v for k, v in counts.items() if v > 1}
    if dupes:
        print("Duplicados de ruso:", dupes, file=sys.stderr)

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(entries, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    topics = Counter(e["topic"] for e in entries)
    print(f"OK: {len(entries)} entradas, {len(topics)} temas -> {OUT}")
    for t in TOPICS:
        print(f"  {topics[t]:3}  {t}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
