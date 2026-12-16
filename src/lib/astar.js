/*
A* search over any graph. starts from the start node. isGoal(node) is true when we reach a goal. neighbors(node): [{node, cost}], heuristic(node) - cost from node to nearest goal. key(node) unique string for each node
*/

export function aStar({ start, isGoal, neighbors, heuristic, key }) {
  const frontier = [{ node: start, g: 0, f: heuristic(start) }];
  const bestG = new Map([[key[start], 0]]); //cheapest known cost to each node
  const cameFrom = new Map(); //child key -> parent node
  const explored = []; //order we explore

  while (frontier.length > 0) {
    //take the node with lowest f = g+h
    frontier.sort((a, b) => a.f - b.f);
    const { node, g } = frontier.shift();
    const k = key(node);

    //skip old entries that cheaper path already replaced
    if (g > bestG.get(k)) continue;
    explored.push(node);

    if (isGoal(node)) {
      return { path: buildPath(node, cameFrom, key), cost: g, explored };
    }

    for (const { node: next, cost } of neighbors(node)) {
      const nk = key(next);
      const newG = g + cost;
      if (!bestG.has(nk) || newG < bestG.get(nk)) {
        bestG.set(nk, newG);
        cameFrom.set(nk, node);
        frontier.push({ node: next, g: newG, f: newG + heuristic(next) });
      }
    }
  }
  return { path: null, cost: Infinity, explored }; //no route
}
function buildPath(goal, cameFrom, key) {
  const path = [goal];
  let current = goal;
  while (cameFrom.has(key(current))) {
    current = cameFrom.get(key(current));
    path.unshift(current);
  }
  return path;
}
