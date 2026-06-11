// 深度优先搜索算法模块
const DFS = {
  id: 'dfs',
  name: '深度优先搜索',
  category: 'graph',
  icon: '🔍',
  mode: 'batch',
  description: '从起点开始，沿着一条路径尽可能深地探索，然后回溯。使用栈实现。',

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
    const stack = [start];
    const visitOrder = [];

    steps.push({
      step: ++stepNum, line: 0,
      description: `从节点 ${start} 开始DFS`,
      variables: { '起点': start, '栈': stack.join(', ') },
      data_structure: { type: 'graph', name: 'DFS', directed: isDirected, data: { nodes, edges }, highlights: [nodes.indexOf(start)] }
    });

    while (stack.length > 0) {
      const current = stack.pop();

      if (visited.has(current)) continue;
      visited.add(current);
      visitOrder.push(current);

      steps.push({
        step: ++stepNum, line: 0,
        description: `访问节点 ${current}`,
        variables: { '当前节点': current, '栈': stack.join(', '), '已访问': visitOrder.join(', ') },
        data_structure: { type: 'graph', name: 'DFS', directed: isDirected, data: { nodes, edges }, highlights: [nodes.indexOf(current)] }
      });

      const neighbors = [...(graph[current] || [])].reverse();
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          stack.push(neighbor);

          steps.push({
            step: ++stepNum, line: 0,
            description: `将邻居 ${neighbor} 压入栈`,
            variables: { '当前节点': current, '邻居': neighbor, '栈': stack.join(', ') },
            data_structure: { type: 'graph', name: 'DFS', directed: isDirected, data: { nodes, edges }, highlights: [nodes.indexOf(neighbor)] }
          });
        }
      }
    }

    steps.push({
      step: ++stepNum, line: 0,
      description: `DFS完成，访问顺序: ${visitOrder.join(' -> ')}`,
      variables: { '已访问': visitOrder.join(', ') },
      data_structure: { type: 'graph', name: 'DFS', directed: isDirected, data: { nodes, edges }, highlights: [] }
    });

    return steps;
  }
};
