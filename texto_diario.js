// TEXTOS DIARIOS 2017

const fechaDiaria = document.getElementById("fechaDiaria");
const contenidoDiario = document.getElementById("contenidoDiario");

let diasTextoDiario = [];

async function cargarDatosDiarios() {
  const [
    respuesta2017,
    respuesta2018,
    respuesta2019,
    respuesta2020,
    respuesta2021,
    respuesta2022,
    respuesta2023,
    respuesta2024,
    respuesta2025,
    respuesta2026,
    respuesta2027,
  ] = await Promise.all([
    fetch("textos_diarios/textos_diarios_2017_final.json"),
    fetch("textos_diarios/textos_diarios_2018.json"),
    fetch("textos_diarios/textos_diarios_2019.json"),
    fetch("textos_diarios/textos_diarios_2020.json"),
    fetch("textos_diarios/textos_diarios_2021.json"),
    fetch("textos_diarios/textos_diarios_2022.json"),
    fetch("textos_diarios/textos_diarios_2023.json"),
    fetch("textos_diarios/textos_diarios_2024.json"),
    fetch("textos_diarios/textos_diarios_2025.json"),
    fetch("textos_diarios/textos_diarios_2026.json"),
    fetch("textos_diarios/textos_diarios_2027.json"),
  ]);

  if (
    !respuesta2017.ok ||
    !respuesta2018.ok ||
    !respuesta2019.ok ||
    !respuesta2020.ok ||
    !respuesta2021.ok ||
    !respuesta2022.ok ||
    !respuesta2023.ok ||
    !respuesta2024.ok ||
    !respuesta2025.ok ||
    !respuesta2026.ok ||
    !respuesta2027.ok
  ) {
    throw new Error("No se pudieron encontrar los archivos JSON.");
  }

  const [
    datos2017,
    datos2018,
    datos2019,
    datos2020,
    datos2021,
    datos2022,
    datos2023,
    datos2024,
    datos2025,
    datos2026,
    datos2027,
  ] = await Promise.all([
    respuesta2017.json(),
    respuesta2018.json(),
    respuesta2019.json(),
    respuesta2020.json(),
    respuesta2021.json(),
    respuesta2022.json(),
    respuesta2023.json(),
    respuesta2024.json(),
    respuesta2025.json(),
    respuesta2026.json(),
    respuesta2027.json(),
  ]);

  diasTextoDiario = [
    ...datos2017.dias,
    ...datos2018.dias,
    ...datos2019.dias,
    ...datos2020.dias,
    ...datos2021.dias,
    ...datos2022.dias,
    ...datos2023.dias,
    ...datos2024.dias,
    ...datos2025.dias,
    ...datos2026.dias,
    ...datos2027.dias,
  ];
}


function cargarTextoDiario() {
  const fecha = fechaDiaria.value;

  const parametros = new URLSearchParams(window.location.search);
  const palabraBuscada = parametros.get("buscar") || "";

  const textoEncontrado = diasTextoDiario.find((dia) => dia.fecha === fecha);

  contenidoDiario.innerHTML = "";

  if (!textoEncontrado) {
    contenidoDiario.textContent =
      "No se encontró el texto diario de esta fecha.";
    return;
  }

  function agregarTextoResaltado(elemento, texto) {
    const palabra = palabraBuscada.trim();

    if (!palabra) {
      elemento.textContent = texto;
      return;
    }

    const palabraSinAcentos = palabra
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "");

const equivalencias = {
  a: "[aáàäâ]",
  e: "[eéèëê]",
  i: "[iíìïî]",
  o: "[oóòöô]",
  u: "[uúùüû]",
  n: "[nñ]",
};

const escaparRegex = (valor) =>
  valor.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const patron = [...palabraSinAcentos]
  .map((letra) => equivalencias[letra] || escaparRegex(letra))
  .join("");

const expresion = new RegExp(`(${patron})`, "gi");

    const partes = texto.split(expresion);

    partes.forEach((parte) => {
      if (
  parte.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase() ===
  palabraSinAcentos.toLowerCase()
) {
        const resaltado = document.createElement("mark");
        resaltado.textContent = parte;
        elemento.appendChild(resaltado);
      } else {
        elemento.appendChild(document.createTextNode(parte));
      }
    });
  }

  const titulo = document.createElement("h3");
  titulo.textContent = textoEncontrado.fechaTexto;
  contenidoDiario.appendChild(titulo);

  const versiculo = document.createElement("p");
  agregarTextoResaltado(versiculo, textoEncontrado.textoBiblico);
  contenidoDiario.appendChild(versiculo);

  const explicacion = document.createElement("p");
  agregarTextoResaltado(explicacion, textoEncontrado.explicacion);
  contenidoDiario.appendChild(explicacion);
}


async function iniciarTextosDiarios() {
  contenidoDiario.textContent = "Cargando textos diarios...";

  try {
    await cargarDatosDiarios();

    const parametros = new URLSearchParams(window.location.search);
    const fechaEnlace = parametros.get("fecha");

    if (
      fechaEnlace &&
      diasTextoDiario.some((dia) => dia.fecha === fechaEnlace)
    ) {
      fechaDiaria.value = fechaEnlace;
    }

    fechaDiaria.addEventListener("change", cargarTextoDiario);

    cargarTextoDiario();
  } catch (error) {
    console.error(error);
    contenidoDiario.textContent = "No se pudieron cargar los textos diarios.";
  }
}

iniciarTextosDiarios();
