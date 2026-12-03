import { useEffect, useRef } from "react";

/**
 * Ejecuta `callback` al montar y luego cada `delayMs`, pero solo mientras la
 * pestaña está visible. Con la pestaña oculta el intervalo se detiene (la base
 * no recibe consultas y puede dormirse); al volver a visible hace un refresco
 * inmediato y reanuda el intervalo.
 */
export function useVisibleInterval(callback: () => void, delayMs: number) {
  const savedCallback = useRef(callback);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | null = null;
    const tick = () => savedCallback.current();

    const start = () => {
      if (timer === null) timer = setInterval(tick, delayMs);
    };
    const stop = () => {
      if (timer !== null) {
        clearInterval(timer);
        timer = null;
      }
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        stop();
      } else {
        tick();
        start();
      }
    };

    tick();
    if (document.visibilityState !== "hidden") start();
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [delayMs]);
}
