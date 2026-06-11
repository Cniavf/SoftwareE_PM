// 并查集算法模块 - 树形可视化
const UnionFind = {
  id: 'union-find',
  name: '并查集',
  category: 'graph',
  icon: '🤝',
  mode: 'interactive',
  description: '高效处理不相交集合的合并与查询问题。支持插入、删除、合并操作，树形可视化。',

  state: { parent: [], rank: [], n: 0 },

  controls: [
    { id: 'nodeId', type: 'number-input', label: '节点ID', default: 0, min: 0, max: 49 },
    { id: 'a', type: 'number-input', label: '节点A', default: 0, min: 0, max: 49 },
    { id: 'b', type: 'number-input', label: '节点B', default: 1, min: 0, max: 49 },
    {
      id: 'ops', type: 'operations', label: '操作',
      operations: [
        { id: 'init', label: '🔄 初始化', primary: true },
        { id: 'insert', label: '➕ 插入节点' },
        { id: 'remove', label: '➖ 删除节点' },
        { id: 'union', label: '🔗 合并A和B' },
        { id: 'find', label: '🔍 查找A的根' }
      ]
    }
  ],

  initState() {
    this.state = { parent: [], rank: [], n: 0 };
  },

  // 构建树形数据结构用于可视化
  _buildTreeData(highlights) {
    const { parent, n } = this.state;
    const nodes = [];
    const edges = [];
    const existMap = {};

    // 收集存在的节点
    for (let i = 0; i < parent.length; i++) {
      if (parent[i] !== -1) {
        existMap[i] = nodes.length;
        nodes.push(i);
      }
    }

    // 构建边（父 -> 子），用于树形布局
    for (let i = 0; i < parent.length; i++) {
      if (parent[i] !== -1 && parent[i] !== i) {
        const fromIdx = existMap[parent[i]]; // 父节点
        const toIdx = existMap[i];           // 子节点
        if (fromIdx !== undefined && toIdx !== undefined) {
          edges.push([fromIdx, toIdx]);
        }
      }
    }

    // 转换高亮索引
    const hlIndices = highlights.filter(h => existMap[h] !== undefined).map(h => existMap[h]);

    return { nodes, edges, highlights: hlIndices };
  },

  executeOperation(opId, params) {
    const steps = [];
    let stepNum = 0;

    switch (opId) {
      case 'init': {
        this.state.parent = [];
        this.state.rank = [];
        this.state.n = 0;

        steps.push({
          step: ++stepNum, line: 0,
          description: '初始化空并查集',
          variables: { '节点数': 0 },
          data_structure: {
            type: 'tree', name: '并查集',
            data: { nodes: [], edges: [] },
            highlights: [], compare: [], swap: [], sorted: []
          }
        });
        break;
      }

      case 'insert': {
        const id = params.nodeId;
        const { parent, rank, n } = this.state;

        // 如果id已存在
        if (id < parent.length && parent[id] !== -1) {
          const treeData = this._buildTreeData([id]);
          steps.push({
            step: ++stepNum, line: 0,
            description: `节点 ${id} 已存在！`,
            variables: { '节点ID': id },
            data_structure: { type: 'tree', name: '并查集', data: treeData, highlights: treeData.highlights, compare: [], swap: [], sorted: [] }
          });
          break;
        }

        // 扩展数组如果需要
        while (parent.length <= id) {
          parent.push(-1);
          rank.push(0);
        }
        parent[id] = id;
        rank[id] = 0;
        this.state.n = Math.max(this.state.n, id + 1);

        const treeData = this._buildTreeData([id]);
        steps.push({
          step: ++stepNum, line: 0,
          description: `插入节点 ${id}，作为独立集合`,
          variables: { '节点ID': id, '总节点数': this.state.n },
          data_structure: { type: 'tree', name: '并查集', data: treeData, highlights: treeData.highlights, compare: [], swap: [], sorted: [] }
        });
        break;
      }

      case 'remove': {
        const id = params.nodeId;
        const { parent, rank, n } = this.state;

        if (id >= parent.length || parent[id] === -1) {
          steps.push({
            step: ++stepNum, line: 0,
            description: `节点 ${id} 不存在！`,
            variables: {},
            data_structure: { type: 'tree', name: '并查集', data: this._buildTreeData([]), highlights: [], compare: [], swap: [], sorted: [] }
          });
          break;
        }

        // 找到所有直接连接到该节点的子节点
        const children = [];
        for (let i = 0; i < parent.length; i++) {
          if (parent[i] === id && i !== id) {
            children.push(i);
          }
        }

        // 如果是根节点，断开所有子节点
        if (parent[id] === id) {
          for (const child of children) {
            parent[child] = child; // 子节点变成独立根
          }
        } else {
          // 如果不是根，子节点连接到父节点
          const parentId = parent[id];
          for (const child of children) {
            parent[child] = parentId;
          }
        }

        parent[id] = -1; // 标记为已删除
        rank[id] = 0;

        const treeData = this._buildTreeData(children.length > 0 ? children : []);
        steps.push({
          step: ++stepNum, line: 0,
          description: `删除节点 ${id}` + (children.length > 0 ? `，子节点 [${children.join(',')}] 已重新连接` : ''),
          variables: { '删除节点': id, '受影响子节点': children.join(',') || '无' },
          data_structure: { type: 'tree', name: '并查集', data: treeData, highlights: treeData.highlights, compare: [], swap: [], sorted: [] }
        });
        break;
      }

      case 'union': {
        const { parent, rank } = this.state;
        let a = params.a;
        let b = params.b;

        if (a >= parent.length || parent[a] === -1 || b >= parent.length || parent[b] === -1) {
          steps.push({
            step: ++stepNum, line: 0,
            description: `节点不存在，请先插入！`,
            variables: {},
            data_structure: { type: 'tree', name: '并查集', data: this._buildTreeData([]), highlights: [], compare: [], swap: [], sorted: [] }
          });
          break;
        }

        // Find root of a
        let rootA = a;
        const pathA = [a];
        while (parent[rootA] !== rootA) {
          rootA = parent[rootA];
          pathA.push(rootA);
        }
        steps.push({
          step: ++stepNum, line: 0,
          description: `查找 ${a} 的根: ${rootA}，路径: ${pathA.join('→')}`,
          variables: { '节点A': a, '根A': rootA },
          data_structure: { type: 'tree', name: '并查集', data: this._buildTreeData([rootA]), highlights: this._buildTreeData([rootA]).highlights, compare: [], swap: [], sorted: [] }
        });

        // Find root of b
        let rootB = b;
        const pathB = [b];
        while (parent[rootB] !== rootB) {
          rootB = parent[rootB];
          pathB.push(rootB);
        }
        steps.push({
          step: ++stepNum, line: 0,
          description: `查找 ${b} 的根: ${rootB}，路径: ${pathB.join('→')}`,
          variables: { '节点B': b, '根B': rootB },
          data_structure: { type: 'tree', name: '并查集', data: this._buildTreeData([rootB]), highlights: this._buildTreeData([rootB]).highlights, compare: [], swap: [], sorted: [] }
        });

        if (rootA === rootB) {
          steps.push({
            step: ++stepNum, line: 0,
            description: `${a} 和 ${b} 已在同一集合，无需合并`,
            variables: { '共同根': rootA },
            data_structure: { type: 'tree', name: '并查集', data: this._buildTreeData([rootA, rootB]), highlights: this._buildTreeData([rootA, rootB]).highlights, compare: [], swap: [], sorted: [] }
          });
        } else {
          // Union by rank
          if (rank[rootA] < rank[rootB]) {
            parent[rootA] = rootB;
          } else if (rank[rootA] > rank[rootB]) {
            parent[rootB] = rootA;
          } else {
            parent[rootB] = rootA;
            rank[rootA]++;
          }

          steps.push({
            step: ++stepNum, line: 0,
            description: `合并完成！${rootB} → ${rootA}` + (rank[rootA] > rank[rootB] ? `，秩增加为 ${rank[rootA]}` : ''),
            variables: { '合并': `${a}-${b}`, '根A': rootA, '根B': rootB },
            data_structure: { type: 'tree', name: '并查集', data: this._buildTreeData([rootA, rootB]), highlights: this._buildTreeData([rootA, rootB]).highlights, compare: [], swap: [], sorted: [] }
          });
        }
        break;
      }

      case 'find': {
        const { parent } = this.state;
        let a = params.a;

        if (a >= parent.length || parent[a] === -1) {
          steps.push({
            step: ++stepNum, line: 0,
            description: `节点 ${a} 不存在！`,
            variables: {},
            data_structure: { type: 'tree', name: '并查集', data: this._buildTreeData([]), highlights: [], compare: [], swap: [], sorted: [] }
          });
          break;
        }

        const path = [];
        let current = a;
        while (parent[current] !== current) {
          path.push(current);
          current = parent[current];
        }
        path.push(current);

        const treeData = this._buildTreeData(path);
        steps.push({
          step: ++stepNum, line: 0,
          description: `查找 ${a} 的根: ${current}，路径: ${path.join('→')}`,
          variables: { '节点': a, '根': current, '路径': path.join('→') },
          data_structure: { type: 'tree', name: '并查集', data: treeData, highlights: treeData.highlights, compare: [], swap: [], sorted: [] }
        });
        break;
      }
    }

    return steps;
  }
};
