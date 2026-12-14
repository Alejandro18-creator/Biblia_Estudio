const listaLibros = document.getElementById("listaLibros");
const textoBiblia = document.getElementById("textoBiblia");
const enlacesTextoDiario = document.getElementById("enlacesTextoDiario");

// Archivos de datos
const rutaBiblia = "biblia_completa.json";
const rutasTextosDiarios = [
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

// Cargar cada JSON una sola vez
let promesaBiblia = null;
let promesaTextosDiarios = null;

// Equivalencias de abreviaturas bíblicas
const aliasLibros = {
  "1 cor": "1 Corintios",
  "1 cron": "1 Crónicas",
  "1 juan": "1 Juan",
  "1 ped": "1 Pedro",
  "1 rey": "1 Reyes",
  "1 sam": "1 Samuel",
  "1 tes": "1 Tesalonicenses",
  "1 tim": "1 Timoteo",
  "2 cor": "2 Corintios",
  "2 cron": "2 Crónicas",
  "2 juan": "2 Juan",
  "2 ped": "2 Pedro",
  "2 rey": "2 Reyes",
  "2 sam": "2 Samuel",
  "2 tes": "2 Tesalonicenses",
  "2 tim": "2 Timoteo",
  "3 juan": "3 Juan",
  amos: "Amós",
  col: "Colosenses",
  dan: "Daniel",
  deut: "Deuteronomio",
  ecl: "Eclesiastés",
  efes: "Efesios",
  esd: "Esdras",
  ezeq: "Ezequiel",
  filip: "Filipenses",
  gal: "Gálatas",
  gen: "Génesis",
  hab: "Habacuc",
  heb: "Hebreos",
  hech: "Hechos",
  is: "Isaías",
  jer: "Jeremías",
  job: "Job",
  joel: "Joel",
  jon: "Jonás",
  jos: "Josué",
  juan: "Juan",
  juec: "Jueces",
  lev: "Levítico",
  luc: "Lucas",
  mal: "Malaquías",
  mar: "Marcos",
  mat: "Mateo",
  miq: "Miqueas",
  neh: "Nehemías",
  num: "Números",
  prov: "Proverbios",
  rev: "Apocalipsis",
  rom: "Romanos",
  rut: "Rut",
  sant: "Santiago",
  sl: "Salmos",
  tito: "Tito",
  zac: "Zacarías",
  ex: "Éxodo",
  jud: "Judas",
};

function normalizarNombre(texto) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\./g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

// Obtener la Biblia completa
async function obtenerBiblia() {
  if (!promesaBiblia) {
    promesaBiblia = fetch(rutaBiblia)
      .then((respuesta) => {
        if (!respuesta.ok) {
          throw new Error("No se encontró biblia_completa.json.");
        }
        return respuesta.json();
      })
      .then((datos) => {
        if (!datos.libros) {
          throw new Error(
            "El archivo de la Biblia no tiene el formato esperado.",
          );
        }
        return datos;
      })
      .catch((error) => {
        promesaBiblia = null;
        throw error;
      });
  }

  return promesaBiblia;
}

// Obtener los textos diarios
async function obtenerTextosDiarios() {
  if (!promesaTextosDiarios) {
    promesaTextosDiarios = Promise.all(
      rutasTextosDiarios.map(async (ruta) => {
        const respuesta = await fetch(ruta);

        if (!respuesta.ok) {
          throw new Error(`No se encontró el archivo: ${ruta}`);
        }

        const datos = await respuesta.json();

        if (!Array.isArray(datos.dias)) {
          throw new Error(`El archivo ${ruta} no tiene el formato esperado.`);
        }

        return datos.dias;
      }),
    )
      .then((resultados) => resultados.flat())
      .catch((error) => {
        promesaTextosDiarios = null;
        throw error;
      });
  }

  return promesaTextosDiarios;
}

// Identificar el libro y capítulo de una referencia
function identificarReferencia(referencia) {
  const coincidencia = String(referencia).match(
    /^(.+?)\s+(\d+)(?:\s*:\s*\d+)?/,
  );

  if (!coincidencia) return null;

  const abreviatura = normalizarNombre(coincidencia[1]);
  const nombreLibro = aliasLibros[abreviatura] || coincidencia[1];

  const libroEncontrado = biblia.find(
    (libro) => normalizarNombre(libro.libro) === normalizarNombre(nombreLibro),
  );

  if (!libroEncontrado) return null;

  let capitulo = Number(coincidencia[2]);

  if (libroEncontrado.capitulos === 1) {
    capitulo = 1;
  }

  return {
    libro: libroEncontrado.libro,
    capitulo,
  };
}

// Mostrar los textos diarios relacionados
async function mostrarEnlacesDiarios(libro, numero) {
  if (!enlacesTextoDiario) return;

  enlacesTextoDiario.hidden = false;
  enlacesTextoDiario.innerHTML = "";

  const titulo = document.createElement("h3");
  titulo.textContent = `Textos diarios relacionados con ${libro.libro} ${numero}`;

  enlacesTextoDiario.appendChild(titulo);

  const mensaje = document.createElement("p");
  mensaje.textContent = "Buscando referencias...";
  enlacesTextoDiario.appendChild(mensaje);

  try {
    const dias = await obtenerTextosDiarios();
    const coincidencias = [];

    dias.forEach((dia) => {
      const referencias = dia.referenciaPrincipal || [];

      const encontradas = [
        ...new Set(
          referencias.filter((referencia) => {
            const resultado = identificarReferencia(referencia);

            return (
              resultado &&
              normalizarNombre(resultado.libro) ===
                normalizarNombre(libro.libro) &&
              resultado.capitulo === numero
            );
          }),
        ),
      ];

      if (encontradas.length > 0) {
        coincidencias.push({
          dia,
          referencias: encontradas,
        });
      }
    });

    enlacesTextoDiario.innerHTML = "";
    enlacesTextoDiario.appendChild(titulo);

    if (coincidencias.length === 0) {
      const sinResultados = document.createElement("p");
      sinResultados.textContent =
        "No se encontraron textos diarios relacionados con este capítulo.";
      enlacesTextoDiario.appendChild(sinResultados);
      return;
    }

    const coincidenciasPorAnio = {};

    coincidencias.forEach((coincidencia) => {
      const anio = coincidencia.dia.fecha.substring(0, 4);

      if (!coincidenciasPorAnio[anio]) {
        coincidenciasPorAnio[anio] = [];
      }

      coincidenciasPorAnio[anio].push(coincidencia);
    });

    Object.keys(coincidenciasPorAnio)
      .sort((a, b) => Number(b) - Number(a))
      .forEach((anio) => {
        const grupo = document.createElement("details");
        grupo.classList.add("grupo-anio");

        const encabezado = document.createElement("summary");
        encabezado.textContent = `${anio} (${coincidenciasPorAnio[anio].length} textos)`;

        grupo.appendChild(encabezado);

        const lista = document.createElement("ul");

        coincidenciasPorAnio[anio].forEach((coincidencia) => {
          const elemento = document.createElement("li");
          const enlace = document.createElement("a");

          enlace.href = `texto_diario.html?fecha=${encodeURIComponent(coincidencia.dia.fecha)}`;

          enlace.textContent = `${coincidencia.dia.fechaTexto} — ${coincidencia.referencias.join(", ")}`;

          elemento.appendChild(enlace);
          lista.appendChild(elemento);
        });

        grupo.appendChild(lista);
        enlacesTextoDiario.appendChild(grupo);
      });
  } catch (error) {
    console.error(error);

    const aviso = document.createElement("p");
    aviso.textContent = "No se pudieron consultar los textos diarios.";
    enlacesTextoDiario.appendChild(aviso);
  }
}

// Crear la lista de libros

biblia.forEach((libro, indice) => {
  // Separador entre las Escrituras Hebreas y las Griegas
  if (libro.libro === "Mateo") {
    const separador = document.createElement("h3");
    separador.textContent = "Escrituras Griegas";
    separador.classList.add("separador-testamento");

    listaLibros.appendChild(separador);
  }

  const elemento = document.createElement("details");

  const titulo = document.createElement("summary");
  titulo.textContent = `${indice + 1}. ${libro.libro}`;

  const capitulos = document.createElement("div");
  capitulos.classList.add("capitulos");

  for (let numero = 1; numero <= libro.capitulos; numero++) {
    const boton = document.createElement("button");
    boton.textContent = numero;
    boton.type = "button";

    boton.addEventListener("click", async () => {
      textoBiblia.textContent = "Cargando capítulo...";

      if (enlacesTextoDiario) {
        enlacesTextoDiario.hidden = true;
      }

      try {
        const datos = await obtenerBiblia();
        const datosLibro = datos.libros[libro.archivo];

        if (!datosLibro) {
          throw new Error("No se encontró el libro.");
        }

        const parrafos = datosLibro.capitulos[String(numero)];

        if (!Array.isArray(parrafos)) {
          throw new Error("No se encontró el capítulo.");
        }

        textoBiblia.innerHTML = "";

        const tituloCapitulo = document.createElement("h3");
        tituloCapitulo.textContent = `${libro.libro} ${numero}`;
        textoBiblia.appendChild(tituloCapitulo);

        parrafos.forEach((contenido) => {
          const parrafo = document.createElement("p");
          parrafo.innerHTML = contenido;
          textoBiblia.appendChild(parrafo);
        });

        if (parrafos.length === 0) {
          textoBiblia.textContent = "No se encontraron los versículos.";
        }

        await mostrarEnlacesDiarios(libro, numero);
      } catch (error) {
        console.error(error);
        textoBiblia.textContent =
          "No se pudo cargar el capítulo desde la Biblia digital.";
      }
    });

    capitulos.appendChild(boton);
  }

  elemento.appendChild(titulo);
  elemento.appendChild(capitulos);
  listaLibros.appendChild(elemento);
});
