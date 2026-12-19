import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { LuCamera, LuScanLine, LuX, LuLoaderCircle } from "react-icons/lu";
import { loadPlateModel, readPlate, WORK_HEIGHT } from "../../lib/plateReader";

const MIN_BOX = 12; // px — smaller drags are ignored

// fractions (0–1) → CSS percentages, so boxes follow the photo at any size
const pct = (b) => ({
  left: `${b.x * 100}%`,
  top: `${b.y * 100}%`,
  width: `${b.w * 100}%`,
  height: `${b.h * 100}%`,
});

export default function PlateScanner({ onPlate }) {
  const { t } = useTranslation();
  const [url, setUrl] = useState(null);
  const [box, setBox] = useState(null); // drawn box, as fractions of the photo (0–1)
  const [start, setStart] = useState(null); // where the drag started
  const [status, setStatus] = useState("idle"); // idle | reading | done | error
  const [result, setResult] = useState(null);
  const imgRef = useRef(null);
  const fileRef = useRef(null);

  //load the CNN in the background so the first read is fast
  useEffect(() => {
    loadPlateModel().catch(() => {});
  }, []);

  //free the old photo from memory when it changes
  useEffect(() => () => url && URL.revokeObjectURL(url), [url]);

  function reset() {
    setBox(null);
    setResult(null);
    setStatus("idle");
  }

  function handleFile(e) {
    const file = e.target.files?.[0];
    e.target.value = ""; // allows picking the same file again
    if (!file) return;
    setUrl(URL.createObjectURL(file));
    reset();
  }

  function clearPhoto() {
    setUrl(null);
    reset();
  }

  // pointer position inside the photo, as a fraction of its size (0–1)
  function point(e) {
    const r = e.currentTarget.getBoundingClientRect();
    return {
      x: Math.min(Math.max(e.clientX - r.left, 0), r.width) / r.width,
      y: Math.min(Math.max(e.clientY - r.top, 0), r.height) / r.height,
    };
  }

  function onPointerDown(e) {
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = point(e);
    setStart(p);
    setBox({ x: p.x, y: p.y, w: 0, h: 0 });
    setResult(null);
    setStatus("idle");
  }

  function onPointerMove(e) {
    if (!start) return;
    const p = point(e);
    setBox({
      x: Math.min(start.x, p.x),
      y: Math.min(start.y, p.y),
      w: Math.abs(p.x - start.x),
      h: Math.abs(p.y - start.y),
    });
  }

  function onPointerUp() {
    setStart(null);
    const img = imgRef.current;
    if (
      box &&
      (box.w * img.clientWidth < MIN_BOX || box.h * img.clientHeight < MIN_BOX)
    ) {
      setBox(null);
    }
  }

  async function handleRead() {
    const img = imgRef.current;
    const nw = img.naturalWidth;
    const nh = img.naturalHeight;
    // fractions → real photo pixels
    const crop = { x: box.x * nw, y: box.y * nh, w: box.w * nw, h: box.h * nh };

    setStatus("reading");
    try {
      const r = await readPlate(img, crop);
      if (!r.plate) {
        setStatus("error");
        return;
      }
      setResult({ ...r, crop, nw, nh });
      setStatus("done");
      onPlate(r.plate);
    } catch (err) {
      console.error(err);
      setStatus("error");
    }
  }

  // character box (crop's work pixels) → fractions of the photo
  function charStyle(b) {
    const { crop, nw, nh } = result;
    const k = crop.h / WORK_HEIGHT;
    return pct({
      x: (crop.x + b.x * k) / nw,
      y: (crop.y + b.y * k) / nh,
      w: (b.w * k) / nw,
      h: (b.h * k) / nh,
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFile}
      />

      {!url ? (
        <button
          type="button"
          onClick={() => fileRef.current.click()}
          className="flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-line bg-soft px-4 py-6 text-sm font-medium text-muted transition hover:border-brand hover:text-brand"
        >
          <LuCamera size={18} /> {t("traffic.scan.upload")}
        </button>
      ) : (
        <>
          <div
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            className="relative mx-auto w-fit cursor-crosshair touch-none select-none overflow-hidden rounded-xl border border-line"
          >
            <img
              ref={imgRef}
              src={url}
              alt=""
              draggable={false}
              className="block max-h-72 max-w-full"
            />

            {box && (
              <div
                className="pointer-events-none absolute rounded border-2 border-accent bg-accent/10"
                style={pct(box)}
              />
            )}

            {status === "done" &&
              result.boxes.map((b, i) => (
                <div
                  key={i}
                  className="pointer-events-none absolute border border-free-fg"
                  style={charStyle(b)}
                />
              ))}
          </div>

          <p className="text-xs text-muted">{t("traffic.scan.hint")}</p>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleRead}
              disabled={!box || !!start || status === "reading"}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-brand px-3 py-2 text-sm font-semibold text-on-brand transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {status === "reading" ? (
                <LuLoaderCircle size={16} className="animate-spin" />
              ) : (
                <LuScanLine size={16} />
              )}
              {t("traffic.scan.read")}
            </button>
            <button
              type="button"
              onClick={() => fileRef.current.click()}
              className="rounded-lg border border-line px-3 py-2 text-sm text-fg transition hover:bg-soft"
            >
              {t("traffic.scan.change")}
            </button>
            <button
              type="button"
              onClick={clearPhoto}
              aria-label={t("traffic.scan.remove")}
              className="rounded-lg border border-line px-2.5 py-2 text-muted transition hover:border-danger hover:text-danger"
            >
              <LuX size={16} />
            </button>
          </div>

          {status === "done" && (
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-muted">{t("traffic.scan.result")}</span>
              {result.chars.map((c, i) => (
                <span
                  key={i}
                  title={`${Math.round(c.confidence * 100)}%`}
                  className={`rounded-md px-1.5 py-0.5 font-mono font-semibold ${
                    c.confidence > 0.8
                      ? "bg-free-bg text-free-fg"
                      : "bg-book-bg text-book-fg"
                  }`}
                >
                  {c.char}
                </span>
              ))}
              {!result.complete && (
                <span className="text-danger">
                  {t("traffic.scan.incomplete")}
                </span>
              )}
            </div>
          )}

          {status === "error" && (
            <p className="text-xs text-danger">{t("traffic.scan.failed")}</p>
          )}
        </>
      )}
    </div>
  );
}
