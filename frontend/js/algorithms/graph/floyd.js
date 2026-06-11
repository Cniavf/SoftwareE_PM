// Floyd最短路径算法模块
const Floyd = {
  id: 'floyd',
  name: 'Floyd最短路径',
  category: 'graph',
  icon: '🌐',
  mode: 'batch',
  description: '计算所有顶点对之间的最短路径。时间复杂度: O(V³)',

  controls: [
    {
      id: 'graph', type: 'textarea', label: '边列表', rows: 4,
      default: 'A B 3\nA C 8\nB D 1\nC D 2',
      placeholder: '格式: 起点 终点 权重 (每行一条边)'
    },
    {
      id: 'directed', type: 'select', label: '图类型',
      options: [
        { value: 'undirected', label: '无向图' },
        { value: 'directed', label: '有向图' }
      ],
      default: 'directed'
    }
  ],

  generateSteps(input) {
    const isDirected = input.directed === 'directed';
    const { nodes, edges } = parseEdgeList(input.graph, true, isDirected);
    const graph = buildWeightedAdjList(nodes, edges, isDirected);
    const n = nodes.length;
    const steps = [];
    let stepNum = 0;

    const INF = Infinity;
    const dist = Array.from({ length: n }, () => Array(n).fill(INF));
    for (let i = 0; i < n; i++) dist[i][i] = 0;

    for (const [node, neighbors] of Object.entries(graph)) {
      const u = nodes.indexOf(node);
      for (const { node: neighbor, weight } of neighbors) {
        const v = nodes.indexOf(neighbor);
        dist[u][v] = weight;
      }
    }

    steps.push({
      step: ++stepNum, line: 0,
      description: '初始化距离矩阵',
      variables: { '节点': nodes.join(', ') },
      data_structure: { type: 'graph', name: 'Floyd', directed: isDirected, data: { nodes, edges }, highlights: [] }
    });

    for (let k = 0; k < n; k++) {
      steps.push({
        step: ++stepNum, line: 0,
        description: `以 ${nodes[k]} 为中间节点更新距离`,
        variables: { '中间节点': nodes[k], 'k': k },
        data_structure: { type: 'graph', name: 'Floyd', directed: isDirected, data: { nodes, edges }, highlights: [k] }
      });

      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
          if (dist[i][k] + dist[k][j] < dist[i][j]) {
            const oldDist = dist[i][j] === INF ? '∞' : dist[i][j];
            dist[i][j] = dist[i][k] + dist[k][j];

            steps.push({
              step: ++stepNum, line: 0,
              description: `更新 ${nodes[i]}->${nodes[j]}: ${oldDist} -> ${dist[i][j]}`,
              variables: { '从': nodes[i], '到': nodes[j], '新距离': dist[i][j] },
              data_structure: { type: 'graph', name: 'Floyd', directed: isDirected, data: { nodes, edges }, highlights: [i, j] }
            });
          }
        }
      }
    }

    let resultStr = nodes.map((nd, i) => `${nd}: ${dist[0].map((d, j) => d === INF ? '∞' : d).join(',')}`).join(' | ');
    steps.push({
      step: ++stepNum, line: 0,
      description: `所有最短路径计算完成`,
      variables: { '结果': resultStr },
      data_structure: { type: 'graph', name: 'Floyd', directed: isDirected, data: { nodes, edges }, highlights: [] }
    });

    return steps;
  }
};
