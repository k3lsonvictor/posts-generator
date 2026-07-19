export function extractColorsFromImage(imageSrc: string): Promise<{ primary: string; secondary: string }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";

    const cleanup = () => {
      img.onload = null;
      img.onerror = null;
      img.src = "";
    };

    img.onload = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        cleanup();
        resolve({ primary: "#4f46e5", secondary: "#f59e0b" });
        return;
      }

      const width = 100;
      const height = Math.round((img.height / img.width) * 100) || 100;
      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);

      let imageData: Uint8ClampedArray;
      try {
        imageData = ctx.getImageData(0, 0, width, height).data;
      } catch (e) {
        console.error("Erro ao ler dados da imagem no canvas:", e);
        canvas.width = 0;
        canvas.height = 0;
        cleanup();
        resolve({ primary: "#4f46e5", secondary: "#f59e0b" });
        return;
      }

      const colorCounts: Record<string, { r: number; g: number; b: number; count: number }> = {};

      for (let i = 0; i < imageData.length; i += 4) {
        const r = imageData[i];
        const g = imageData[i + 1];
        const b = imageData[i + 2];
        const a = imageData[i + 3];

        // Skip transparent pixels
        if (a < 100) continue;

        // Skip near white and near black background pixels
        const isWhite = r > 235 && g > 235 && b > 235;
        const isBlack = r < 20 && g < 20 && b < 20;
        if (isWhite || isBlack) continue;

        // Quantize colors to group similar hues
        const qR = Math.round(r / 20) * 20;
        const qG = Math.round(g / 20) * 20;
        const qB = Math.round(b / 20) * 20;
        const key = `${qR},${qG},${qB}`;

        if (!colorCounts[key]) {
          colorCounts[key] = { r: qR, g: qG, b: qB, count: 0 };
        }
        colorCounts[key].count++;
      }

      const sortedColors = Object.values(colorCounts).sort((a, b) => b.count - a.count);

      const toHex = (r: number, g: number, b: number) =>
        "#" + [r, g, b].map((x) => Math.min(255, Math.max(0, x)).toString(16).padStart(2, "0")).join("");

      canvas.width = 0;
      canvas.height = 0;
      cleanup();

      if (sortedColors.length === 0) {
        resolve({ primary: "#4f46e5", secondary: "#f59e0b" });
        return;
      }

      const primaryHex = toHex(sortedColors[0].r, sortedColors[0].g, sortedColors[0].b);

      let secondaryHex = "#f59e0b";
      for (let i = 1; i < sortedColors.length; i++) {
        const dist = Math.abs(sortedColors[i].r - sortedColors[0].r) +
                     Math.abs(sortedColors[i].g - sortedColors[0].g) +
                     Math.abs(sortedColors[i].b - sortedColors[0].b);
        if (dist > 70) {
          secondaryHex = toHex(sortedColors[i].r, sortedColors[i].g, sortedColors[i].b);
          break;
        }
      }

      resolve({ primary: primaryHex, secondary: secondaryHex });
    };

    img.onerror = () => {
      cleanup();
      resolve({ primary: "#4f46e5", secondary: "#f59e0b" });
    };

    img.src = imageSrc;
  });
}
