import { aStar } from "./astar";
import { lotLayout, W, H, AISLE, PAD, ENTRY } from "./lotLayout";

//node= {id, x, y, spaceId(only on bay nodes)}
export function buildLotGraph(lot, spaces) {
  const { x0, aisles } = lotLayout(lot, spaces);
  const laneX = PAD + ENTRY / 2;
  const nodes = new Map();
  const edges = new Map(); // node id -> neighbor ids

  function addNode(id, x, y, spaceId) {
    nodes.set(id, { id, x, y, spaceId });
    edges.set(id, []);
  }
  function link(a, b) {
    edges.get(a).push(b);
    edges.get(b).push(b);
  }

  aisles.forEach((aisle, a) => {
    const midY = aisle.aisleY + AISLE / 2;

    addNode(`lane-${a}`, laneX, midY);
    if (a > 0) link(`lane-${a - 1}`, `lane-${a}`);

    const columns = Math.max(...aisle.rows.map((row) => row.spaces.length));
    let prev = `lane-${a}`;
    for (let i = 0; i < columns; i++) {
      const id = `aisle-${a}-${i}`;
      addNode(id, x0 + i * W + W / 2, midY);
      link(prev, id);
      prev = id;
    }

    aisle.rows.forEach((row) => {
      row.spaces.forEach((space, i) => {
        addNode(space.id, x0 + i * W + W / 2, row.y + H / 2, space.id);
        link(`aisle-${a}-${i}`, space.id);
      });
    });
  });
  return { nodes, edges, entrance: "lane-0" };
}

//every edge is straight across or straight down, so manhattan = real length
const dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

//run A* from entrance to closest bay that passses isGoalSpace
function findRoute(lot, spaces, isGoalSpace, useHeuristic = true) {
  const { nodes, edges, entrance } = buildLotGraph(lot, spaces);
  const goals = [...nodes.values()].filter(
    (n) => n.spaceId && isGoalSpace(n.spaceId),
  );
  if (goals.length === 0) return null;

  const goalIds = new Set(goals.map((g) => g.id));
  const isGoal = (n) => goalIds.has(n.id);

  const result = aStar({
    start: nodes.get(entrance),
    isGoal,
    neighbors: (n) =>
      edges
        .get(n.id)
        .map((id) => nodes.get(id))
        .filter((m) => !m.spaceId || isGoal(m)) //only enter goal bays
        .map((m) => ({ node: m, cost: dist(n, m) })),
    //distance to the nearest goal; 0 = no heuristic (plain Dijkstra)
    heuristic: (n) =>
      useHeuristic ? Math.min(...goals.map((g) => dist(n, g))) : 0,
    key: (n) => n.id,
  });
  if (!result.path) return null;
  return { ...result, spaceId: result.path.at(-1).spaceId };
}
//route to chosen space
export function routeToSpace(lot, spaces, spaceId) {
  return findRoute(lot, spaces, (id) => id === spaceId);
}
//route to the closest free space(A* decides which one)
export function nearestFreeSpace(lot, spaces, useHeuristic = true) {
  const free = new Set(
    spaces.filter((s) => s.status === "free").map((s) => s.id),
  );
  return findRoute(lot, spaces, (id) => free.has(id), useHeuristic);
}

//Number of nodes in a lot's graph
export function graphSize(lot, spaces) {
  return buildLotGraph(lot, spaces).nodes.size;
}
