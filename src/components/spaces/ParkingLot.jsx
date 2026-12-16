import Car from "./Car";
import { W, H, AISLE, CURB, PAD, lotLayout } from "../../lib/lotLayout";
import { useMemo } from "react";
import { routeToSpace } from "../../lib/lotGraph";

const BAY_FILL = {
  free: "fill-free-bg",
  occupied: "fill-transparent",
  booked: "fill-book-bg",
  vip: "fill-vip-bg",
};
const LABEL_FILL = {
  free: "fill-free-fg",
  occupied: "fill-muted",
  booked: "fill-book-fg",
  vip: "fill-vip-fg",
};

function bayClass(space, isSelected) {
  if (isSelected) return "fill-brand/20";
  if (space.mine) return "fill-brand/15";
  if (space.status === "free") {
    return "fill-free-fg/10 transition-colors duration-150 group-hover:fill-free-fg/25 group-focus-visible:fill-free-fg/25";
  }
  if (space.status === "vip") {
    return "fill-vip-bg transition-colors duration-150 group-hover:fill-vip-fg/20 group-focus-visible:fill-vip-fg/35";
  }
  return BAY_FILL[space.status];
}

function routeLine(path) {
  const pts = path.map((n) => [n.x, n.y]);
  const [lx, ly] = pts.at(-1); //bay center
  const [, py] = pts.at(-2); //aisle point in front of it
  pts[pts.length - 1] = [lx, ly + Math.sign(py - ly) * (H / 2)]; //bay's open edge

  //every segment is straight across or straight down
  let length = 0;
  for (let i = 1; i < pts.length; i++) {
    length +=
      Math.abs(pts[i][0] - pts[i - 1][0]) + Math.abs(pts[i][1] - pts[i - 1][1]);
  }

  return {
    points: pts.map((p) => p.join(",")).join(" "),
    length,
    start: pts[0],
    end: pts.at(-1),
  };
}

export default function ParkingLot({ lot, spaces, selectedId, onPick, label }) {
  const { x0, width, height, aisles } = lotLayout(lot, spaces);
  const route = useMemo(
    () => (selectedId ? routeToSpace(lot, spaces, selectedId) : null),
    [lot, spaces, selectedId],
  );
  const line = route ? routeLine(route.path) : null;

  function handleKey(e, space) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onPick(space.id);
    }
  }

  return (
    <div className="overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="mx-auto h-auto max-h-[calc(100svh-330px)] w-full min-w-140"
        role="group"
        aria-label={label}
      >
        <rect width={width} height={height} rx="12" className="fill-asphalt" />

        {aisles.map((aisle, a) => (
          <g key={a}>
            {a > 0 && (
              <rect
                x={x0}
                y={aisle.top - CURB + 6}
                width={width - x0 - PAD}
                height={CURB - 12}
                rx="7"
                className="fill-curb"
              />
            )}

            {/*aisle centre line + entrance arrow */}
            <line
              x1={x0}
              y1={aisle.aisleY + AISLE / 2}
              x2={width - PAD}
              y2={aisle.aisleY + AISLE / 2}
              className="stroke-aisle-mark"
              strokeWidth="3"
              strokeDasharray="18 14"
            />
            <path
              d={`M${PAD + 6} ${aisle.aisleY + AISLE / 2 - 10} l14 10 l-14 10`}
              className="fill-none stroke-lot-line"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {a === 0 && (
              <text
                x={PAD + 13}
                y={aisle.aisleY + AISLE / 2 - 16}
                textAnchor="middle"
                fontSize="10"
                fontWeight="800"
                letterSpacing="1"
                className="fill-lot-line"
              >
                IN
              </text>
            )}

            {aisle.rows.map((row, r) => (
              <g key={r}>
                {/*back line + dividers */}
                <line
                  x1={x0}
                  y1={row.opensDown ? row.y : row.y + H}
                  x2={x0 + row.spaces.length * W}
                  y2={row.opensDown ? row.y : row.y + H}
                  className="stroke-lot-line"
                  strokeWidth="3"
                />
                {Array.from({ length: row.spaces.length + 1 }, (_, i) => (
                  <line
                    key={i}
                    x1={x0 + i * W}
                    y1={row.y}
                    x2={x0 + i * W}
                    y2={row.y + H}
                    className="stroke-lot-line"
                    strokeWidth="3"
                  />
                ))}

                {row.spaces.map((space, i) => {
                  const x = x0 + i * W;
                  const isFree = space.status === "free";
                  const canPick = isFree || space.status === "vip";
                  const isSelected = space.id === selectedId;
                  //number sits in the aisle, just outside the bay
                  const labelY = row.opensDown ? row.y + H + 15 : row.y - 7;

                  return (
                    <g
                      key={space.id}
                      onClick={() => canPick && onPick(space.id)}
                      onKeyDown={(e) => canPick && handleKey(e, space)}
                      tabIndex={canPick ? 0 : -1}
                      role={canPick ? "button" : undefined}
                      aria-pressed={canPick ? isSelected : undefined}
                      aria-label={space.id}
                      className={
                        canPick ? "group cursor-pointer outline-none" : ""
                      }
                    >
                      <rect
                        x={x + 3}
                        y={row.y + 3}
                        width={W - 6}
                        height={H - 6}
                        rx="4"
                        className={bayClass(space, isSelected)}
                      />

                      {space.status === "occupied" && (
                        <Car x={x} y={row.y} facingUp={!row.opensDown} />
                      )}

                      {space.status === "booked" && !space.mine && (
                        <>
                          <rect
                            x={x + 8}
                            y={row.y + 8}
                            width={W - 16}
                            height={H - 16}
                            rx="4"
                            className="fill-none stroke-book-fg"
                            strokeWidth="2"
                            strokeDasharray="5 4"
                          />
                          <g
                            transform={`translate(${x + W / 2} ${row.y + H / 2})`}
                            className="fill-none stroke-book-fg"
                            strokeWidth="2"
                            strokeLinecap="round"
                          >
                            <circle r="9" />
                            <path d="M0 -4v4l3 2" />
                          </g>
                        </>
                      )}

                      {space.mine && (
                        <>
                          <rect
                            x={x + 8}
                            y={row.y + 8}
                            width={W - 16}
                            height={H - 16}
                            rx="6"
                            className="fill-none stroke-brand"
                            strokeWidth="2"
                          />
                          <g
                            transform={`translate(${x + W / 2} ${row.y + H / 2})`}
                            className="fill-none stroke-brand"
                            strokeWidth="2"
                            strokeLinecap="round"
                          >
                            <circle cy="-4" r="4" />
                            <path d="M-7 9a7 7 0 0 1 14 0" />
                          </g>
                        </>
                      )}

                      {space.status === "vip" && !isSelected && (
                        <text
                          x={x + W / 2}
                          y={row.y + H / 2 + 5}
                          textAnchor="middle"
                          fontSize="13"
                          fontWeight="800"
                          letterSpacing="1"
                          className="fill-vip-fg"
                        >
                          VIP
                        </text>
                      )}

                      {/*hover hint on free bays */}
                      {isFree && !isSelected && (
                        <text
                          x={x + W / 2}
                          y={row.y + H / 2 + 7}
                          textAnchor="middle"
                          fontSize="20"
                          fontWeight="800"
                          className="fill-free-fg opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
                        >
                          P
                        </text>
                      )}

                      {/*selected: inner outline + check badge */}
                      {isSelected && (
                        <>
                          <rect
                            x={x + 8}
                            y={row.y + 8}
                            width={W - 16}
                            height={H - 16}
                            rx="6"
                            className="fill-none stroke-brand"
                            strokeWidth="2"
                          />
                          <g
                            transform={`translate(${x + W / 2} ${row.y + H / 2})`}
                          >
                            <circle r="12" className="fill-brand" />
                            <path
                              d="M-5 0l3.5 3.5L5.5 -4"
                              className="fill-none stroke-on-brand"
                              strokeWidth="2.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </g>
                        </>
                      )}

                      <text
                        x={x + W / 2}
                        y={labelY}
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight="700"
                        className={
                          isSelected || space.mine
                            ? "fill-brand"
                            : LABEL_FILL[space.status]
                        }
                      >
                        {space.id}
                      </text>
                    </g>
                  );
                })}
              </g>
            ))}
          </g>
        ))}
        {line && (
          <g key={selectedId} className="pointer-events-none">
            {/*soft glow under the line */}
            <polyline
              points={line.points}
              strokeDasharray={line.length}
              style={{
                "--route-len": line.length,
                animation: "draw-route 0.7s ease-out both",
              }}
              className="fill-none stroke-accent/25"
              strokeWidth="10"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/*the route itself */}
            <polyline
              points={line.points}
              strokeDasharray={line.length}
              style={{
                "--route-len": line.length,
                animation: "draw-route 0.7s ease-out both",
              }}
              className="fill-none stroke-accent"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/*start point */}
            <circle
              cx={line.start[0]}
              cy={line.start[1]}
              r="7"
              className="fill-accent/25"
            />
            <circle
              cx={line.start[0]}
              cy={line.start[1]}
              r="3.5"
              className="fill-accent"
            />
            {/*end point, shown once the line arrives */}
            <g style={{ animation: "route-pop 0.25s 0.65s ease-out both" }}>
              <circle
                cx={line.end[0]}
                cy={line.end[1]}
                r="7"
                className="fill-accent/25"
              />
              <circle
                cx={line.end[0]}
                cy={line.end[1]}
                r="3.5"
                className="fill-accent"
              />
            </g>
          </g>
        )}
      </svg>
    </div>
  );
}
