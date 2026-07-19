/**
 * Utilitário para converter imagens com fundo Chroma-Key ou fundo plano em um PNG com fundo transparente real (Canal Alfa).
 */
export async function makeBackgroundTransparent(imageUrl: string): Promise<string> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") {
      return resolve(imageUrl);
    }

    const img = new Image();
    img.crossOrigin = "anonymous";

    const cleanup = () => {
      img.onload = null;
      img.onerror = null;
      img.src = "";
    };

    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        cleanup();
        return resolve(imageUrl);
      }

      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;

      // Amostragem da cor dos cantos (0,0; width-1,0; 0,height-1; width-1,height-1)
      const sampleCorner = (x: number, y: number) => {
        const idx = (y * canvas.width + x) * 4;
        return [data[idx], data[idx + 1], data[idx + 2]];
      };

      const corner1 = sampleCorner(0, 0);
      const corner2 = sampleCorner(canvas.width - 1, 0);
      const corner3 = sampleCorner(0, canvas.height - 1);
      const corner4 = sampleCorner(canvas.width - 1, canvas.height - 1);

      // Usamos o canto (0,0) como referência principal de cor de fundo
      const rBg = corner1[0];
      const gBg = corner1[1];
      const bBg = corner1[2];

      const tolerance = 50;

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        // Diferença em relação à cor do canto de fundo
        const diffR = Math.abs(r - rBg);
        const diffG = Math.abs(g - gBg);
        const diffB = Math.abs(b - bBg);

        // Detecção de Verde Chroma Key (G alto, R e B baixos)
        const isChromaGreen = g > 120 && (g - r) > 30 && (g - b) > 30;
        
        // Detecção de fundo plano uniforme
        const isBgColor = diffR < tolerance && diffG < tolerance && diffB < tolerance;

        if (isChromaGreen || isBgColor) {
          // Transparência total
          data[i + 3] = 0;
        } else {
          // Suavização sutil nas bordas do recorte (anti-aliasing)
          const maxDiff = Math.max(diffR, diffG, diffB);
          if (maxDiff < tolerance + 30 && maxDiff >= tolerance) {
            const alphaRatio = (maxDiff - tolerance) / 30;
            data[i + 3] = Math.floor(255 * alphaRatio);
          }
        }
      }

      ctx.putImageData(imageData, 0, 0);
      const resultDataUrl = canvas.toDataURL("image/png");
      canvas.width = 0;
      canvas.height = 0;
      cleanup();
      resolve(resultDataUrl);
    };

    img.onerror = () => {
      cleanup();
      resolve(imageUrl);
    };
    img.src = imageUrl;
  });
}
