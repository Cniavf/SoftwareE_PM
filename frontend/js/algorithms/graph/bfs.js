// 广度优先搜索算法模块
const BFS = {
  id: 'bfs',
  name: '广度优先搜索',
  category: 'graph',
  icon: '🌊',
  mode: 'batch',
  description: '从起点开始，逐层遍历图的所有节点。使用队列实现。',

  controls: [
    {
      id: 'graph', type: 'textarea', label: '边列表', rows: 5,
      default: 'A B\nA C\nB D\nC D',
      placeholder: '格式: 起点 终点 (每行一条边)'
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
    const { nodes, edges } = parseEdgeList(input.graph, false, isDirected);
    const graph = buildAdjList(nodes, edges, isDirected);
    const start = input.start || nodes[0];
    const steps = [];
    let stepNum = 0;

    const visited = new Set();
    const queue = [start];
    visited.add(start);

    steps.push({
      step: ++stepNum, line: 0,
      description: `从节点 ${start} 开始BFS`,
      variables: { '起点': start, '队列': queue.join(', ') },
      data_structure: { type: 'graph', name: 'BFS', directed: isDirected, data: { nodes, edges }, highlights: [nodes.indexOf(start)] }
    });

    while (queue.length > 0) {
      const current = queue.shift();

      steps.push({
        step: ++stepNum, line: 0,
        description: `访问节点 ${current}`,
        variables: { '当前节点': current, '队列': queue.join(', ') },
        data_structure: { type: 'graph', name: 'BFS', directed: isDirected, data: { nodes, edges }, highlights: [nodes.indexOf(current)] }
      });

      for (const neighbor of (graph[current] || [])) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          queue.push(neighbor);

          steps.push({
            step: ++stepNum, line: 0,
            description: `发现邻居 ${neighbor}，加入队列`,
            variables: { '当前节点': current, '邻居': neighbor, '队列': queue.join(', ') },
            data_structure: { type: 'graph', name: 'BFS', directed: isDirected, data: { nodes, edges }, highlights: [nodes.indexOf(neighbor)] }
          });
        }
      }
    }

    steps.push({
      step: ++stepNum, line: 0,
      description: `BFS完成，访问顺序: ${[...visited].join(' -> ')}`,
      variables: { '已访问': [...visited].join(', ') },
      data_structure: { type: 'graph', name: 'BFS', directed: isDirected, data: { nodes, edges }, highlights: [] }
    });

    return steps;
  }
};

// 统一解析：边列表格式 "a b" 或 "a b c"
function parseEdgeList(text, weighted, directed) {
  const nodeSet = new Set();
  const edges = [];
  const lines = text.trim().split('\n');
  for (const line of lines) {
    const parts = line.trim().split(/\s+/);
    if (parts.length < 2) continue;
    const a = parts[0], b = parts[1];
    const w = parts[2] ? parseFloat(parts[2]) : undefined;
    nodeSet.add(a);
    nodeSet.add(b);
    edges.push([a, b, w]);
  }
  const nodes = [...nodeSet];
  // 转换为索引边
  const idxEdges = edges.map(([a, b, w]) => {
    const ai = nodes.indexOf(a), bi = nodes.indexOf(b);
    return w !== undefined && !isNaN(w) ? [ai, bi, w] : [ai, bi];
  });
  return { nodes, edges: idxEdges };
}

// 从边列表构建邻接表
function buildAdjList(nodes, edges, directed) {
  const graph = {};
  nodes.forEach(n => graph[n] = []);
  edges.forEach(([ai, bi]) => {
    const a = nodes[ai], b = nodes[bi];
    if (a && b) {
      graph[a].push(b);
      if (!directed) graph[b].push(a);
    }
  });
  return graph;
}
