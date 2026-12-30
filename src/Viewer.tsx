import { useEffect, useRef } from "react";
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { vertexShader, background, glass } from "./glass";
import { scents } from "./data";

// Left, top, right and bottom of the glass body, then the cap's top edge.
const bounds = [
  [1016, 386, 1369, 692, 264],
  [992, 364, 1379, 712, 225],
  [991, 376, 1356, 705, 247],
  [960, 357, 1394, 727, 213],
];
export default function Viewer({
  id,
  unavailable,
}: {
  id: number;
  unavailable: () => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const context = useRef<T.WebGLRenderer | null>(null);
  useEffect(
    () => () => {
      context.current?.dispose();
      context.current = null;
    },
    [],
  );
  useEffect(() => {
    const el = host.current!,
      image = el.parentElement!.querySelector("img.active") as HTMLImageElement;
    const [left, top, right, bottom, cap] = bounds[id];
    const w = right - left,
      h = bottom - top,
      cx = left + w / 2,
      cy = top + h / 2;
    const frameW = w + 120,
      frameH = bottom - cap + 110;
    let renderer: T.WebGLRenderer;
    try {
      renderer = context.current ??= new T.WebGLRenderer({
        alpha: true,
        antialias: true,
      });
    } catch {
      unavailable();
      return;
    }
    const scene = new T.Scene(),
      camera = new T.OrthographicCamera(
        -frameW / 2,
        frameW / 2,
        cy - cap,
        cy - bottom - 110,
        1,
        1700,
      );
    camera.position.z = 900;
    const photo = new T.Texture(image),
      plate = new T.TextureLoader().load(
        "plate" + id + ".webp",
        () => {
          ready = true;
          draw();
        },
        undefined,
        () => {
          if (!done) unavailable();
        },
      );
    let ready = false,
      loaded = false,
      done = false;
    photo.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    photo.flipY = plate.flipY = false;
    image
      .decode()
      .then(() => {
        photo.needsUpdate = true;
        loaded = true;
        draw();
      })
      .catch(() => {
        if (!done) unavailable();
      });
    const uniforms = {
      photo: { value: photo },
      plate: { value: plate },
      size: { value: new T.Vector2(w, h) },
      center: { value: new T.Vector2(cx, cy) },
      angle: { value: 0 },
      extent: { value: w / 2 },
      kind: { value: id },
    };
    const radius = w * 0.15;
    const body = new T.Mesh(
      new RoundedBoxGeometry(w, h, w * 0.55, 16, radius),
      new T.ShaderMaterial({ vertexShader, fragmentShader: glass, uniforms }),
    );
    const bg = new T.Mesh(
      new T.PlaneGeometry(frameW, frameH),
      new T.ShaderMaterial({
        vertexShader,
        fragmentShader: background,
        uniforms,
        transparent: true,
        depthWrite: false,
      }),
    );
    bg.position.set(0, cy - cap - frameH / 2, -300);
    scene.add(bg, body);
    const canvas = renderer.domElement;
    canvas.style.opacity = "0";
    el.append(canvas);
    let degrees = 0,
      raf = 0,
      start = 0,
      initial = 0;
    function draw() {
      if (done || !ready || !loaded) return;
      const a = (degrees * Math.PI) / 180;
      body.rotation.y = uniforms.angle.value = a;
      uniforms.extent.value =
        radius +
        Math.abs(Math.cos(a)) * (w / 2 - radius) +
        Math.abs(Math.sin(a)) * (w * 0.275 - radius);
      renderer.render(scene, camera);
      canvas.style.opacity = String(
        Math.min(1, Math.abs(Math.sin(a / 2)) * 26),
      );
      el.setAttribute(
        "aria-valuenow",
        String(Math.round(((degrees % 360) + 360) % 360)),
      );
    }
    function layout() {
      const W = image.clientWidth,
        H = image.clientHeight,
        style = getComputedStyle(image);
      const scale = Math.max(W / 1672, H / 941),
        sx = style.objectFit === "fill" ? W / 1672 : scale,
        sy = style.objectFit === "fill" ? H / 941 : scale;
      const ox = parseFloat(style.objectPosition) / 100;
      Object.assign(el.style, {
        left:
          image.offsetLeft +
          (W - 1672 * sx) * ox +
          (cx - frameW / 2) * sx +
          "px",
        top: image.offsetTop + (H - 941 * sy) / 2 + cap * sy + "px",
        width: frameW * sx + "px",
        height: frameH * sy + "px",
        transform: style.transform,
        transformOrigin:
          W * ox -
          (W - 1672 * sx) * ox -
          (cx - frameW / 2) * sx +
          "px " +
          (470.5 - cap) * sy +
          "px",
      });
      renderer.setPixelRatio(Math.min(Math.max(1.5, devicePixelRatio), 2));
      renderer.setSize(frameW * sx, frameH * sy, false);
      draw();
    }
    const observer = new ResizeObserver(layout);
    observer.observe(image);
    layout();
    function animate(delta: number) {
      cancelAnimationFrame(raf);
      const origin = degrees,
        t = performance.now();
      function step(now: number) {
        const progress = matchMedia("(prefers-reduced-motion: reduce)").matches
          ? 1
          : Math.min(1, (now - t) / 550);
        degrees = origin + delta * (1 - (1 - progress) ** 3);
        draw();
        if (progress < 1) raf = requestAnimationFrame(step);
      }
      step(t);
    }
    el.onpointerdown = (e) => {
      if (!e.isPrimary) return;
      cancelAnimationFrame(raf);
      el.setPointerCapture(e.pointerId);
      start = e.clientX;
      initial = degrees;
    };
    el.onpointermove = (e) => {
      if (el.hasPointerCapture(e.pointerId)) {
        degrees =
          initial +
          ((e.clientX - start) * 190) / el.getBoundingClientRect().width;
        draw();
      }
    };
    el.onpointerup = (e) => {
      if (el.hasPointerCapture(e.pointerId) && Math.abs(e.clientX - start) < 3)
        animate(40);
    };
    el.onkeydown = (e) => {
      const delta: Record<string, number> = {
        ArrowRight: 15,
        ArrowLeft: -15,
        Home: Math.round(degrees / 360) * 360 - degrees,
        Enter: 45,
        " ": 45,
        End: 180 - (degrees % 360),
      };
      if (e.key in delta) {
        e.preventDefault();
        cancelAnimationFrame(raf);
        degrees += delta[e.key];
        draw();
      }
    };

    const turn = () => {
      el.focus({ preventScroll: true });
      animate(45);
    };
    el.addEventListener("turn", turn);
    canvas.addEventListener("webglcontextlost", unavailable);
    return () => {
      done = true;
      observer.disconnect();
      cancelAnimationFrame(raf);
      el.removeEventListener("turn", turn);
      canvas.removeEventListener("webglcontextlost", unavailable);
      canvas.remove();
      for (const mesh of [bg, body]) {
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
      photo.dispose();
      plate.dispose();
    };
  }, [id, unavailable]);
  return (
    <div
      ref={host}
      className="bottle"
      role="slider"
      aria-label={
        "Rotate " +
        scents[id].name +
        " bottle. Use arrow keys or Home to reset."
      }
      aria-valuemin={0}
      aria-valuemax={360}
      aria-valuenow={0}
      tabIndex={0}
      onTouchStart={(e) => e.stopPropagation()}
      onTouchEnd={(e) => e.stopPropagation()}
    />
  );
}
