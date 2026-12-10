// TEXTOS DIARIOS 2017

const fechaDiaria = document.getElementById("fechaDiaria");
const contenidoDiario = document.getElementById("contenidoDiario");

let diasTextoDiario = [];

async function cargarDatosDiarios() {
  const respuesta = await fetch(
    "textos_diarios/textos_diarios_2017_final.json",
  );

  if (!respuesta.ok) {
    throw new Error("No se encontró el archivo JSON.");
  }

  const datos = await respuesta.json();
  diasTextoDiario = datos.dias;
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

    fechaDiaria.addEventListener("change", cargarTextoDiario);

    cargarTextoDiario();
  } catch (error) {
    console.error(error);
    contenidoDiario.textContent = "No se pudieron cargar los textos diarios.";
  }
}

iniciarTextosDiarios();
