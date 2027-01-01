import { useEffect, useRef, useState } from 'react';

/**
 * Renders the Brainobrain mascot MP4 centered and cropped to the character,
 * removing the neutral gray studio background via edge-connected flood fill
 * so only the animated toy appears seamlessly over light backgrounds.
 */
const TransparentMascotVideo = ({ src, poster = '/greeny-removebg-preview.png', maxWidth = 280 }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [fallbackMode, setFallbackMode] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return undefined;

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) {
      setFallbackMode(true);
      return undefined;
    }

    const CANVAS_W = 300;
    const CANVAS_H = 294;
    canvas.width = CANVAS_W;
    canvas.height = CANVAS_H;

    // Reusable typed buffers to avoid per-frame allocations
    const totalPixels = CANVAS_W * CANVAS_H;
    const visited = new Uint8Array(totalPixels);
    const isBg = new Uint8Array(totalPixels);
    const queue = new Int32Array(totalPixels);

    let rafId = null;
    let active = true;

    const isNeutralStudioBg = (r, g, b) => {
      const maxC = r > g ? (r > b ? r : b) : (g > b ? g : b);
      const minC = r < g ? (r < b ? r : b) : (g < b ? g : b);
      const sat = maxC - minC;
      const lum = (r + g + b) / 3;
      // Studio backdrop & floor shadow are neutral gray with brightness >= 115
      return sat <= 24 && lum >= 115;
    };

    const renderFrame = () => {
      if (!active) return;

      if (video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0) {
        // Loop only the constant-size dancing segment (0.15s - 5.5s) before the end zoom-in
        if (video.currentTime >= 5.5) {
          video.currentTime = 0.15;
        }
        const vw = video.videoWidth;
        const vh = video.videoHeight;

        // Crop horizontally to center 54% (keeps full outstretched arms, excludes side padding & corner watermark)
        const sx = vw * 0.23;
        const sw = vw * 0.54;
        const sy = vh * 0.03;
        const sh = vh * 0.94;

        ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
        ctx.drawImage(video, sx, sy, sw, sh, 0, 0, CANVAS_W, CANVAS_H);

        const imgData = ctx.getImageData(0, 0, CANVAS_W, CANVAS_H);
        const data = imgData.data;

        visited.fill(0);
        isBg.fill(0);

        let head = 0;
        let tail = 0;

        const trySeed = (idx) => {
          if (visited[idx]) return;
          const p = idx * 4;
          if (isNeutralStudioBg(data[p], data[p + 1], data[p + 2])) {
            visited[idx] = 1;
            isBg[idx] = 1;
            queue[tail++] = idx;
          }
        };

        // Seed flood fill from all 4 edges of the cropped frame
        for (let x = 0; x < CANVAS_W; x++) {
          trySeed(x);
          trySeed((CANVAS_H - 1) * CANVAS_W + x);
        }
        for (let y = 1; y < CANVAS_H - 1; y++) {
          trySeed(y * CANVAS_W);
          trySeed(y * CANVAS_W + (CANVAS_W - 1));
        }

        // BFS flood fill across connected neutral gray background pixels
        while (head < tail) {
          const idx = queue[head++];
          const x = idx % CANVAS_W;
          const y = (idx - x) / CANVAS_W;

          if (x > 0) {
            const left = idx - 1;
            if (!visited[left]) {
              const p = left * 4;
              if (isNeutralStudioBg(data[p], data[p + 1], data[p + 2])) {
                visited[left] = 1;
                isBg[left] = 1;
                queue[tail++] = left;
              }
            }
          }
          if (x < CANVAS_W - 1) {
            const right = idx + 1;
            if (!visited[right]) {
              const p = right * 4;
              if (isNeutralStudioBg(data[p], data[p + 1], data[p + 2])) {
                visited[right] = 1;
                isBg[right] = 1;
                queue[tail++] = right;
              }
            }
          }
          if (y > 0) {
            const up = idx - CANVAS_W;
            if (!visited[up]) {
              const p = up * 4;
              if (isNeutralStudioBg(data[p], data[p + 1], data[p + 2])) {
                visited[up] = 1;
                isBg[up] = 1;
                queue[tail++] = up;
              }
            }
          }
          if (y < CANVAS_H - 1) {
            const down = idx + CANVAS_W;
            if (!visited[down]) {
              const p = down * 4;
              if (isNeutralStudioBg(data[p], data[p + 1], data[p + 2])) {
                visited[down] = 1;
                isBg[down] = 1;
                queue[tail++] = down;
              }
            }
          }
        }

        // Apply transparency and 1px soft edge feathering
        for (let i = 0; i < totalPixels; i++) {
          if (isBg[i]) {
            data[i * 4 + 3] = 0;
          } else {
            const x = i % CANVAS_W;
            const y = (i - x) / CANVAS_W;
            const touchesBg =
              (x > 0 && isBg[i - 1]) ||
              (x < CANVAS_W - 1 && isBg[i + 1]) ||
              (y > 0 && isBg[i - CANVAS_W]) ||
              (y < CANVAS_H - 1 && isBg[i + CANVAS_W]);

            if (touchesBg) {
              const p = i * 4;
              const maxC = Math.max(data[p], data[p + 1], data[p + 2]);
              const minC = Math.min(data[p], data[p + 1], data[p + 2]);
              if (maxC - minC < 36) {
                data[p + 3] = 120;
              }
            }
          }
        }

        ctx.putImageData(imgData, 0, 0);
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    const startPlayback = () => {
      video.play().catch(() => {});
    };

    video.addEventListener('canplay', startPlayback);
    startPlayback();
    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      active = false;
      video.removeEventListener('canplay', startPlayback);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [src]);

  if (fallbackMode) {
    return (
      <img
        src={poster}
        alt="Brainobrain Greeny Mascot"
        style={{
          width: '100%',
          maxWidth: `${maxWidth}px`,
          height: 'auto',
          objectFit: 'contain'
        }}
      />
    );
  }

  return (
    <div style={{ position: 'relative', display: 'inline-block', width: '100%', maxWidth: `${maxWidth}px` }}>
      <video
        ref={videoRef}
        src={src}
        muted
        loop
        autoPlay
        playsInline
        preload="auto"
        onError={() => setFallbackMode(true)}
        style={{
          position: 'absolute',
          width: '1px',
          height: '1px',
          opacity: 0,
          pointerEvents: 'none'
        }}
      />
      <canvas
        ref={canvasRef}
        aria-label="Animated Brainobrain Greeny Mascot"
        style={{
          width: '100%',
          maxWidth: `${maxWidth}px`,
          height: 'auto',
          display: 'block',
          margin: '0 auto',
          filter: 'drop-shadow(0 12px 22px rgba(0,0,0,0.14))'
        }}
      />
    </div>
  );
};

export default TransparentMascotVideo;
