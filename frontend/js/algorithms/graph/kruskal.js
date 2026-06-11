// Kruskal最小生成树算法模块
const Kruskal = {
  id: 'kruskal',
  name: 'Kruskal最小生成树',
  category: 'graph',
  icon: '🌿',
  mode: 'batch',
  description: '按边权值排序，依次选择不形成环的最小边。使用并查集判断环。',

  controls: [
    {
      id: 'graph', type: 'textarea', label: '边列表', rows: 5,
      default: 'A B 2\nA C 3\nB C 1\nB D 1\nC D 4',
      placeholder: '格式: 起点 终点 权重 (每行一条边)'
    },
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
    const n = nodes.length;
    const steps = [];
    let stepNum = 0;

    // 构建边列表（带名称）
    const allEdges = edges.map(([ai, bi, w]) => ({
      u: ai, v: bi, weight: w, uName: nodes[ai], vName: nodes[bi]
    }));
    allEdges.sort((a, b) => a.weight - b.weight);

    steps.push({
      step: ++stepNum, line: 0,
      description: `按权值排序所有边: ${allEdges.map(e => `${e.uName}-${e.vName}(${e.weight})`).join(', ')}`,
      variables: { '边数': allEdges.length },
      data_structure: { type: 'graph', name: 'Kruskal MST', directed: isDirected, data: { nodes, edges: [] }, highlights: [] }
    });

    const parent = Array.from({ length: n }, (_, i) => i);
    const rankArr = new Array(n).fill(0);

    function find(x) {
      while (parent[x] !== x) x = parent[x];
      return x;
    }

    const mstEdges = [];
    let totalWeight = 0;

    for (const edge of allEdges) {
      const rootU = find(edge.u);
      const rootV = find(edge.v);

      steps.push({
        step: ++stepNum, line: 0,
        description: `检查边 ${edge.uName}-${edge.vName}(${edge.weight})`,
        variables: { '边': `${edge.uName}-${edge.vName}`, '权值': edge.weight, '根U': nodes[rootU], '根V': nodes[rootV] },
        data_structure: { type: 'graph', name: 'Kruskal MST', directed: isDirected, data: { nodes, edges: mstEdges.map(e => [e.u, e.v, e.weight]) }, highlights: [edge.u, edge.v] }
      });

      if (rootU !== rootV) {
        if (rankArr[rootU] < rankArr[rootV]) {
          parent[rootU] = rootV;
        } else if (rankArr[rootU] > rankArr[rootV]) {
          parent[rootV] = rootU;
        } else {
          parent[rootV] = rootU;
          rankArr[rootU]++;
        }

        mstEdges.push(edge);
        totalWeight += edge.weight;

        steps.push({
          step: ++stepNum, line: 0,
          description: `加入边 ${edge.uName}-${edge.vName}，权值=${edge.weight}，MST权值=${totalWeight}`,
          variables: { '总权值': totalWeight, 'MST边数': mstEdges.length },
          data_structure: { type: 'graph', name: 'Kruskal MST', directed: isDirected, data: { nodes, edges: mstEdges.map(e => [e.u, e.v, e.weight]) }, highlights: [edge.u, edge.v] }
        });
      } else {
        steps.push({
          step: ++stepNum, line: 0,
          description: `跳过，会形成环`,
          variables: {},
          data_structure: { type: 'graph', name: 'Kruskal MST', directed: isDirected, data: { nodes, edges: mstEdges.map(e => [e.u, e.v, e.weight]) }, highlights: [] }
        });
      }

      if (mstEdges.length === n - 1) break;
    }

    steps.push({
      step: ++stepNum, line: 0,
      description: `最小生成树完成！总权值 = ${totalWeight}`,
      variables: { '总权值': totalWeight, '边数': mstEdges.length },
      data_structure: { type: 'graph', name: 'Kruskal MST', directed: isDirected, data: { nodes, edges: mstEdges.map(e => [e.u, e.v, e.weight]) }, highlights: [] }
    });

    return steps;
  }
};
