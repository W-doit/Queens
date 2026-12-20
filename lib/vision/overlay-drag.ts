import { type PointerEvent } from "react";

/** Pasa un puntero de pantalla a píxeles de la foto, con el mismo recorte que el espejo. */
export function overlayImagePoint(
  event: PointerEvent<SVGSVGElement>,
  width: number,
  height: number
) {
  const rect = event.currentTarget.getBoundingClientRect();
  const scale = Math.max(rect.width / width, rect.height / height);
  const visibleW = rect.width / scale;
  const originX = (width - visibleW) / 2;
  return {
    x: originX + (event.clientX - rect.left) / scale,
    y: (event.clientY - rect.top) / scale,
  };
}
