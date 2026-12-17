
const palabraBuscar = document.getElementById("palabraBuscar");
const btnBuscar = document.getElementById("btnBuscar");
const estadoBusqueda = document.getElementById("estadoBusqueda");
const resultadosBusqueda = document.getElementById("resultadosBusqueda");

// Archivos de textos diarios
const archivosTextosDiarios = [
  "textos_diarios/textos_diarios_2017_final.json",
  "textos_diarios/textos_diarios_2018.json",
  "textos_diarios/textos_diarios_2019.json",
  "textos_diarios/textos_diarios_2020.json",
  "textos_diarios/textos_diarios_2021.json",
  "textos_diarios/textos_diarios_2022.json",
  "textos_diarios/textos_diarios_2023.json",
  "textos_diarios/textos_diarios_2024.json",
  "textos_diarios/textos_diarios_2025.json",
  "textos_diarios/textos_diarios_2026.json",
  "textos_diarios/textos_diarios_2027.json",
];

let todosLosTextos = [];

function normalizarTexto(texto) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

async function cargarTodosLosTextos() {
  estadoBusqueda.textContent = "Cargando textos diarios...";
  btnBuscar.disabled = true;

  try {
    const respuestas = await Promise.all(
      archivosTextosDiarios.map((archivo) => fetch(archivo)),
    );

    const respuestaIncorrecta = respuestas.findIndex(
      (respuesta) => !respuesta.ok,
    );

    if (respuestaIncorrecta !== -1) {
      throw new Error(
        `No se pudo cargar: ${archivosTextosDiarios[respuestaIncorrecta]}`,
      );
    }

    const datos = await Promise.all(
      respuestas.map((respuesta) => respuesta.json()),
    );

    todosLosTextos = datos.flatMap((anio) => anio.dias || []);

    estadoBusqueda.textContent =
      `Se cargaron ${todosLosTextos.length} textos diarios.`;
  } catch (error) {
    console.error(error);
    estadoBusqueda.textContent =
      "No se pudieron cargar todos los textos diarios. Revisa los archivos JSON.";
  } finally {
    btnBuscar.disabled = false;
  }
}

function buscarTextos() {
  const palabra = normalizarTexto(palabraBuscar.value.trim());

  resultadosBusqueda.innerHTML = "";

  if (!palabra) {
    estadoBusqueda.textContent = "Escribe una palabra para buscar.";
    return;
  }

  const encontrados = todosLosTextos.filter((dia) => {
    const contenido = [
      dia.textoBiblico || "",
      dia.explicacion || "",
    ].join(" ");

    return normalizarTexto(contenido).includes(palabra);
  });

  if (encontrados.length === 0) {
    estadoBusqueda.textContent =
      "No se encontraron textos diarios con esa palabra.";
    return;
  }

  estadoBusqueda.textContent =
    `Se encontraron ${encontrados.length} resultados.`;

  encontrados.sort((a, b) => b.fecha.localeCompare(a.fecha));

  encontrados.forEach((dia) => {
    const tarjeta = document.createElement("article");
    tarjeta.classList.add("resultado-texto");

    const titulo = document.createElement("h3");
    titulo.textContent = dia.fechaTexto;

    const anio = document.createElement("p");
    anio.textContent = `Año: ${dia.fecha.substring(0, 4)}`;

    const versiculo = document.createElement("p");
    versiculo.textContent = dia.textoBiblico;

    const enlace = document.createElement("a");
    const parametros = new URLSearchParams({
  fecha: dia.fecha,
  buscar: palabraBuscar.value.trim(),
});

enlace.href = `texto_diario.html?${parametros.toString()}`;
    enlace.textContent = "Abrir texto diario";

    tarjeta.appendChild(titulo);
    tarjeta.appendChild(anio);
    tarjeta.appendChild(versiculo);
    tarjeta.appendChild(enlace);

    resultadosBusqueda.appendChild(tarjeta);
  });
}

btnBuscar.addEventListener("click", buscarTextos);

palabraBuscar.addEventListener("keydown", (evento) => {
  if (evento.key === "Enter") {
    buscarTextos();
  }
});

cargarTodosLosTextos();
