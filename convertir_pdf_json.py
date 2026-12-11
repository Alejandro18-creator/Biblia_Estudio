
import pymupdf as fitz
import re
import json
import calendar
from pathlib import Path

# CAMBIA ESTOS VALORES PARA CADA AÑO
ANIO = 2021
ARCHIVO_PDF = "../pdf_Textos_Diario/es21_S.pdf"
MESES = [
    "enero", "febrero", "marzo", "abril", "mayo", "junio",
    "julio", "agosto", "septiembre", "octubre", "noviembre",
    "diciembre"
]

MES_NUMERO = {mes: numero for numero, mes in enumerate(MESES, start=1)}

patron_fecha = re.compile(
    r"(?im)^\s*(lunes|martes|miércoles|jueves|viernes|sábado|domingo)"
    r"\s+(\d{1,2})\s+de\s+(" + "|".join(MESES) + r")\s*$"
)

def limpiar(texto):
    texto = texto.replace("\u00ad", "")
    texto = re.sub(r"-\s*\n\s*", "", texto)
    texto = re.sub(r"\s*\n\s*", " ", texto)
    texto = re.sub(r"\s+", " ", texto).strip()
    return texto

pdf = Path(ARCHIVO_PDF)

if not pdf.exists():
    raise FileNotFoundError(f"No se encuentra el PDF: {ARCHIVO_PDF}")

documento = fitz.open(pdf)

texto_completo = "\n".join(
    documento[numero].get_text()
    for numero in range(min(8, len(documento)), len(documento))
)

coincidencias = list(patron_fecha.finditer(texto_completo))

if not coincidencias:
    raise ValueError("No se detectaron fechas en el PDF.")

dias = []

for indice, coincidencia in enumerate(coincidencias):
    inicio = coincidencia.end()

    fin = (
        coincidencias[indice + 1].start()
        if indice + 1 < len(coincidencias)
        else len(texto_completo)
    )

    contenido = limpiar(texto_completo[inicio:fin])

    primera_cita = re.search(r"\(([^()]{1,100})\)", contenido)

    if not primera_cita:
        print("REVISAR:", coincidencia.group(0))
        continue

    texto_biblico = limpiar(
        contenido[:primera_cita.end()]
    ).rstrip(".")

    explicacion = limpiar(
        contenido[primera_cita.end():]
    ).lstrip(" .")

    referencia_principal = [
        ref.strip()
        for ref in primera_cita.group(1).split(";")
        if ref.strip()
    ]

    referencias = []

    for grupo in re.findall(r"\(([^()]{1,100})\)", contenido):
        if re.search(r"\d", grupo):
            for ref in grupo.split(";"):
                ref = ref.strip()

                if ref and ref not in referencias:
                    referencias.append(ref)

    dia_semana = coincidencia.group(1).lower()
    numero_dia = int(coincidencia.group(2))
    mes = coincidencia.group(3)
    numero_mes = MES_NUMERO[mes]

    fecha = f"{ANIO}-{numero_mes:02d}-{numero_dia:02d}"

    fecha_texto = (
        f"{dia_semana.capitalize()} {numero_dia} de {mes}"
    )

    dias.append({
        "fecha": fecha,
        "dia": dia_semana,
        "fechaTexto": fecha_texto,
        "fechaEspecial": False,
        "textoBiblico": texto_biblico,
        "referenciaPrincipal": referencia_principal,
        "explicacion": explicacion,
        "referencias": referencias
    })

dias.sort(key=lambda registro: registro["fecha"])

esperados = 366 if calendar.isleap(ANIO) else 365

fechas = [registro["fecha"] for registro in dias]

if len(dias) != esperados:
    raise ValueError(
        f"Se encontraron {len(dias)} días; "
        f"se esperaban {esperados}."
    )

if len(set(fechas)) != len(fechas):
    raise ValueError("Hay fechas repetidas.")

if fechas[0] != f"{ANIO}-01-01" or fechas[-1] != f"{ANIO}-12-31":
    raise ValueError("El primer o último día no coincide.")

resultado = {
    "anio": ANIO,
    "publicacion": f"Examinando las Escrituras diariamente {ANIO}",
    "idioma": "español",
    "estructura": {
        "referenciaPrincipal": "Referencia bíblica principal del texto diario.",
        "referencias": "Referencias bíblicas detectadas en el texto diario."
    },
    "dias": dias
}

archivo_salida = f"textos_diarios_{ANIO}.json"

with open(archivo_salida, "w", encoding="utf-8") as archivo:
    json.dump(resultado, archivo, ensure_ascii=False, indent=2)

print("Proceso terminado.")
print("Año:", ANIO)
print("Días extraídos:", len(dias))
print("Primer día:", dias[0]["fechaTexto"])
print("Último día:", dias[-1]["fechaTexto"])
print("Archivo creado:", archivo_salida)
