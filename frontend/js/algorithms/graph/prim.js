// Prim最小生成树算法模块
const Prim = {
  id: 'prim',
  name: 'Prim最小生成树',
  category: 'graph',
  icon: '🌲',
  mode: 'batch',
  description: '贪心算法，从一个顶点开始逐步扩展，每次选择权值最小的边。',

  controls: [
    {
      id: 'graph', type: 'textarea', label: '边列表', rows: 5,
      default: 'A B 2\nA C 3\nB C 1\nB D 1\nC D 4',
      placeholder: '格式: 起点 终点 权重 (每行一条边)'
    },
    { id: 'start', type: 'text-input', label: '起点', default: 'A', placeholder: '起始节点' },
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

    const inMST = new Set();
    const mstEdges = [];
    inMST.add(start);

    steps.push({
      step: ++stepNum, line: 0,
      description: `从节点 ${start} 开始构建最小生成树`,
      variables: { '起点': start },
      data_structure: { type: 'graph', name: 'Prim MST', directed: isDirected, data: { nodes, edges }, highlights: [nodes.indexOf(start)] }
    });

    while (inMST.size < nodes.length) {
      let minEdge = null;
      let minWeight = Infinity;

      for (const node of inMST) {
        for (const { node: neighbor, weight } of (graph[node] || [])) {
          if (!inMST.has(neighbor) && weight < minWeight) {
            minEdge = { from: node, to: neighbor, weight };
            minWeight = weight;
          }
        }
      }

      if (!minEdge) break;

      inMST.add(minEdge.to);
      mstEdges.push([nodes.indexOf(minEdge.from), nodes.indexOf(minEdge.to), minEdge.weight]);

      steps.push({
        step: ++stepNum, line: 0,
        description: `选择边 ${minEdge.from}-${minEdge.to}，权值=${minEdge.weight}`,
        variables: { '边': `${minEdge.from}-${minEdge.to}`, '权值': minEdge.weight, 'MST节点数': inMST.size },
        data_structure: { type: 'graph', name: 'Prim MST', directed: isDirected, data: { nodes, edges: [...mstEdges] }, highlights: [nodes.indexOf(minEdge.to)] }
      });
    }

    const totalWeight = mstEdges.reduce((s, e) => s + e[2], 0);
    steps.push({
      step: ++stepNum, line: 0,
      description: `最小生成树完成！总权值 = ${totalWeight}`,
      variables: { '总权值': totalWeight, '边数': mstEdges.length },
      data_structure: { type: 'graph', name: 'Prim MST', directed: isDirected, data: { nodes, edges: [...mstEdges] }, highlights: [] }
    });

    return steps;
  }
};
