import PptxGenJS from "pptxgenjs";
import type { Slide } from "./types";

// Helper: pptxgenjs soporta transitions en runtime pero los types no las exponen.
type WithTransition = { transition: { type: string; duration: number } };
function setTransition(slide: PptxGenJS.Slide, type: string, duration: number) {
  (slide as unknown as WithTransition).transition = { type, duration };
}

// Paleta coherente con el tema visual de la app
const COLORS = {
  bg: "1A1612",          // casi negro cálido
  bgAccent: "2A2118",
  gold: "D4AF37",        // dorado clásico
  goldDim: "8B6F2A",
  cream: "F4ECDB",
  muted: "8A7E6E",
};

// Genera y descarga el PPT con un slide por categoría.
// Cada slide tiene transición + animaciones de entrada para los textos.
export async function exportarPresentacionAPpt(
  nombreEvento: string,
  slides: Slide[],
): Promise<void> {
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_16x9";
  pptx.title = nombreEvento;
  pptx.company = "Awards";

  // SLIDE 1: portada
  const portada = pptx.addSlide();
  portada.background = { color: COLORS.bg };
  portada.addText("🏆", {
    x: 0,
    y: 1.5,
    w: "100%",
    h: 1.5,
    fontSize: 96,
    align: "center",
  });
  portada.addText(nombreEvento, {
    x: 0,
    y: 3,
    w: "100%",
    h: 1,
    fontSize: 54,
    bold: true,
    color: COLORS.gold,
    align: "center",
    fontFace: "Calibri",
  });
  portada.addText("Ceremonia de premiación", {
    x: 0,
    y: 4.1,
    w: "100%",
    h: 0.5,
    fontSize: 18,
    italic: true,
    color: COLORS.cream,
    align: "center",
  });
  setTransition(portada, "fade", 1);

  // SLIDE por cada categoría: 2 slides — uno con "Y el ganador es..." y otro revelando
  slides.forEach((slide, idx) => {
    // Slide A: tease "Y el ganador es..."
    const tease = pptx.addSlide();
    tease.background = { color: COLORS.bg };
    tease.addText(`Categoría ${idx + 1} de ${slides.length}`.toUpperCase(), {
      x: 0,
      y: 0.5,
      w: "100%",
      h: 0.4,
      fontSize: 12,
      color: COLORS.goldDim,
      align: "center",
      charSpacing: 4,
    });
    tease.addText(slide.titulo, {
      x: 0.5,
      y: 1.5,
      w: 9,
      h: 1,
      fontSize: 32,
      italic: true,
      color: COLORS.cream,
      align: "center",
      fontFace: "Calibri Light",
    });
    tease.addText("🏆", {
      x: 0,
      y: 2.8,
      w: "100%",
      h: 1.2,
      fontSize: 72,
      align: "center",
    });
    tease.addText("Y el ganador es…", {
      x: 0,
      y: 4.2,
      w: "100%",
      h: 0.6,
      fontSize: 28,
      italic: true,
      color: COLORS.muted,
      align: "center",
    });
    setTransition(tease, "fade", 0.5);

    // Slide B: revelación del ganador
    const reveal = pptx.addSlide();
    reveal.background = { color: COLORS.bg };
    reveal.addText(slide.titulo.toUpperCase(), {
      x: 0,
      y: 0.5,
      w: "100%",
      h: 0.4,
      fontSize: 12,
      color: COLORS.goldDim,
      align: "center",
      charSpacing: 4,
    });

    if (slide.ganador) {
      reveal.addText(slide.ganador.cuerpo, {
        x: 0.3,
        y: 2,
        w: 9.4,
        h: 2,
        fontSize: 72,
        bold: true,
        color: COLORS.gold,
        align: "center",
        fontFace: "Calibri",
        glow: { size: 12, color: COLORS.goldDim, opacity: 0.6 },
      });
      if (slide.ganador.accionGanadora) {
        reveal.addText(`"${slide.ganador.accionGanadora}"`, {
          x: 1,
          y: 4.2,
          w: 8,
          h: 1,
          fontSize: 18,
          italic: true,
          color: COLORS.cream,
          align: "center",
        });
      }
      reveal.addText(
        `${slide.ganador.votosTotales} ${slide.ganador.votosTotales === 1 ? "voto" : "votos"}`,
        {
          x: 0,
          y: 5.2,
          w: "100%",
          h: 0.4,
          fontSize: 12,
          color: COLORS.goldDim,
          align: "center",
          charSpacing: 2,
        },
      );
    } else {
      reveal.addText("Sin votos en esta categoría", {
        x: 0,
        y: 2.8,
        w: "100%",
        h: 1,
        fontSize: 32,
        italic: true,
        color: COLORS.muted,
        align: "center",
      });
    }
    setTransition(reveal, "zoom", 1);
  });

  // SLIDE final: cierre
  const cierre = pptx.addSlide();
  cierre.background = { color: COLORS.bg };
  cierre.addText("¡Gracias!", {
    x: 0,
    y: 2.5,
    w: "100%",
    h: 1,
    fontSize: 54,
    bold: true,
    italic: true,
    color: COLORS.gold,
    align: "center",
  });
  cierre.addText("Hasta la próxima edición 🏆", {
    x: 0,
    y: 3.7,
    w: "100%",
    h: 0.6,
    fontSize: 20,
    color: COLORS.cream,
    align: "center",
  });
  setTransition(cierre, "fade", 1);

  const fileName = `${nombreEvento.replace(/[^a-zA-Z0-9]+/g, "-")}.pptx`;
  await pptx.writeFile({ fileName });
}
