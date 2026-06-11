// Dijkstra最短路径算法模块
const Dijkstra = {
  id: 'dijkstra',
  name: 'Dijkstra最短路径',
  category: 'graph',
  icon: '🗺️',
  mode: 'batch',
  description: '计算从起点到所有其他节点的最短路径。适用于非负权图。',

  controls: [
    {
      id: 'graph', type: 'textarea', label: '边列表', rows: 6,
      default: 'A B 4\nA C 1\nB C 2\nB D 1\nC D 5',
      placeholder: '格式: 起点 终点 权重 (每行一条边)'
    },
    { id: 'start', type: 'text-input', label: '起点', default: 'A', placeholder: '起始节点名' },
    {
      id: 'directed', type: 'select', label: '图类型',
      options: [
        { value: 'undirected', label: '无向图' },
        { value: 'directed', label: '有向图' }
      ],
      default: 'undirected'
    }
  ],

  generateSteps(input) {
    const isDirected = input.directed === 'directed';
    const { nodes, edges } = parseEdgeList(input.graph, true, isDirected);
    const graph = buildWeightedAdjList(nodes, edges, isDirected);
    const start = input.start || nodes[0];
    const steps = [];
    let stepNum = 0;

    const dist = {};
    const prev = {};
    const visited = new Set();
    const unvisited = new Set(nodes);

    for (const node of nodes) {
      dist[node] = Infinity;
      prev[node] = null;
    }
    dist[start] = 0;

    steps.push({
      step: ++stepNum, line: 0,
      description: `初始化: 起点 ${start} 距离为 0，其他节点距离为 ∞`,
      variables: { '距离': JSON.stringify(dist) },
      data_structure: { type: 'graph', name: 'Dijkstra', directed: isDirected, data: { nodes, edges }, highlights: [nodes.indexOf(start)] }
    });

    while (unvisited.size > 0) {
      let current = null;
      let minDist = Infinity;
      for (const node of unvisited) {
        if (dist[node] < minDist) {
          minDist = dist[node];
          current = node;
        }
      }

      if (current === null || dist[current] === Infinity) break;

      unvisited.delete(current);
      visited.add(current);

      steps.push({
        step: ++stepNum, line: 0,
        description: `选择节点 ${current}，距离 = ${dist[current]}`,
        variables: { '当前节点': current, '距离': dist[current] },
        data_structure: { type: 'graph', name: 'Dijkstra', directed: isDirected, data: { nodes, edges }, highlights: [nodes.indexOf(current)] }
      });

      for (const { node: neighbor, weight } of (graph[current] || [])) {
        if (visited.has(neighbor)) continue;

        const newDist = dist[current] + weight;

        steps.push({
          step: ++stepNum, line: 0,
          description: `检查 ${current} -> ${neighbor}: ${dist[current]} + ${weight} = ${newDist} vs 当前 ${dist[neighbor] === Infinity ? '∞' : dist[neighbor]}`,
          variables: { '当前节点': current, '邻居': neighbor, '新距离': newDist, '当前距离': dist[neighbor] },
          data_structure: { type: 'graph', name: 'Dijkstra', directed: isDirected, data: { nodes, edges }, highlights: [nodes.indexOf(neighbor)] }
        });

        if (newDist < dist[neighbor]) {
          dist[neighbor] = newDist;
          prev[neighbor] = current;

          steps.push({
            step: ++stepNum, line: 0,
            description: `更新 ${neighbor} 的距离为 ${newDist}，前驱为 ${current}`,
            variables: { '节点': neighbor, '新距离': newDist, '前驱': current },
            data_structure: { type: 'graph', name: 'Dijkstra', directed: isDirected, data: { nodes, edges }, highlights: [nodes.indexOf(neighbor)] }
          });
        }
      }
    }

    const resultStr = nodes.map(n => `${n}:${dist[n] === Infinity ? '∞' : dist[n]}`).join(', ');
    steps.push({
      step: ++stepNum, line: 0,
      description: `最短路径计算完成: ${resultStr}`,
      variables: { '距离': JSON.stringify(dist) },
      data_structure: { type: 'graph', name: 'Dijkstra', directed: isDirected, data: { nodes, edges }, highlights: [] }
    });

    return steps;
  }
};

// 带权邻接表
function buildWeightedAdjList(nodes, edges, directed) {
  const graph = {};
  nodes.forEach(n => graph[n] = []);
  edges.forEach(([ai, bi, w]) => {
    const a = nodes[ai], b = nodes[bi];
    if (a && b) {
      graph[a].push({ node: b, weight: w });
      if (!directed) graph[b].push({ node: a, weight: w });
    }
  });
  return graph;
}
