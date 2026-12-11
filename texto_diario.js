// TEXTOS DIARIOS 2017

const fechaDiaria = document.getElementById("fechaDiaria");
const contenidoDiario = document.getElementById("contenidoDiario");

let diasTextoDiario = [];

async function cargarDatosDiarios() {
  const [respuesta2017, respuesta2018, respuesta2019, respuesta2020] =
    await Promise.all([
      fetch("textos_diarios/textos_diarios_2017_final.json"),
      fetch("textos_diarios/textos_diarios_2018.json"),
      fetch("textos_diarios/textos_diarios_2019.json"),
      fetch("textos_diarios/textos_diarios_2020.json"),
    ]);

  if (
    !respuesta2017.ok ||
    !respuesta2018.ok ||
    !respuesta2019.ok ||
    !respuesta2020.ok
  ) {
    throw new Error("No se pudieron encontrar los archivos JSON.");
  }

  const [datos2017, datos2018, datos2019, datos2020] = await Promise.all([
    respuesta2017.json(),
    respuesta2018.json(),
    respuesta2019.json(),
    respuesta2020.json(),
  ]);

  diasTextoDiario = [
    ...datos2017.dias,
    ...datos2018.dias,
    ...datos2019.dias,
    ...datos2020.dias,
  ];
}

function cargarTextoDiario() {
  const fecha = fechaDiaria.value;

  const textoEncontrado = diasTextoDiario.find((dia) => dia.fecha === fecha);

  contenidoDiario.innerHTML = "";

  if (!textoEncontrado) {
    contenidoDiario.textContent =
      "No se encontró el texto diario de esta fecha.";
    return;
  }

  const titulo = document.createElement("h3");
  titulo.textContent = textoEncontrado.fechaTexto;
  contenidoDiario.appendChild(titulo);

  const versiculo = document.createElement("p");
  versiculo.textContent = textoEncontrado.textoBiblico;
  contenidoDiario.appendChild(versiculo);

  const explicacion = document.createElement("p");
  explicacion.textContent = textoEncontrado.explicacion;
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
