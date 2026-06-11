// AVL树算法模块 - 手动指定父节点
const AVLTree = {
  id: 'avl-tree',
  name: 'AVL树',
  category: 'index',
  icon: '⚖️',
  mode: 'interactive',
  description: '自平衡二叉搜索树。手动指定父节点插入，父节点填-1表示插入根节点。',

  state: { nodes: [], edges: [], heights: [] },

  controls: [
    { id: 'value', type: 'number-input', label: '节点值', default: 5, min: 1, max: 99 },
    { id: 'parent', type: 'number-input', label: '父节点(-1=根)', default: -1, min: -1, max: 99 },
    {
      id: 'ops', type: 'operations', label: '操作',
      operations: [
        { id: 'insert', label: '📥 插入', primary: true },
        { id: 'search', label: '🔍 搜索' },
        { id: 'clear', label: '✖ 清空' }
      ]
    }
  ],

  initState() {
    this.state = { nodes: [], edges: [], heights: [] };
  },

  executeOperation(opId, params) {
    const steps = [];
    let stepNum = 0;

    switch (opId) {
      case 'insert': {
        const val = params.value;
        const parentVal = params.parent;

        if (this.state.nodes.includes(val)) {
          steps.push({ step: ++stepNum, line: 0, description: `值 ${val} 已存在`, variables: { '值': val }, data_structure: { type: 'bst', name: 'AVL', data: { nodes: [...this.state.nodes], edges: [...this.state.edges] }, highlights: [this.state.nodes.indexOf(val)] } });
          break;
        }

        if (parentVal === -1) {
          if (this.state.nodes.length > 0) {
            steps.push({ step: ++stepNum, line: 0, description: `树已有根节点，请指定父节点`, variables: {}, data_structure: { type: 'bst', name: 'AVL', data: { nodes: [...this.state.nodes], edges: [...this.state.edges] }, highlights: [] } });
            break;
          }
          this.state.nodes.push(val);
          this.state.heights.push(0);
          steps.push({ step: ++stepNum, line: 0, description: `插入根节点 ${val}`, variables: { '值': val }, data_structure: { type: 'bst', name: 'AVL', data: { nodes: [...this.state.nodes], edges: [] }, highlights: [0] } });
          break;
        }

        const parentIdx = this.state.nodes.indexOf(parentVal);
        if (parentIdx === -1) {
          steps.push({ step: ++stepNum, line: 0, description: `父节点 ${parentVal} 不存在`, variables: { '父节点': parentVal }, data_structure: { type: 'bst', name: 'AVL', data: { nodes: [...this.state.nodes], edges: [...this.state.edges] }, highlights: [] } });
          break;
        }

        const newIdx = this.state.nodes.length;
        this.state.nodes.push(val);
        this.state.heights.push(0);
        this.state.edges.push([parentIdx, newIdx]);

        steps.push({ step: ++stepNum, line: 0, description: `插入 ${val} 为 ${parentVal} 的子节点`, variables: { '插入值': val, '父节点': parentVal }, data_structure: { type: 'bst', name: 'AVL', data: { nodes: [...this.state.nodes], edges: [...this.state.edges] }, highlights: [newIdx, parentIdx] } });

        // 检查平衡
        let current = parentIdx;
        while (current >= 0) {
          const left = this.state.edges.find(e => e[0] === current && this.state.nodes[e[1]] < this.state.nodes[current]);
          const right = this.state.edges.find(e => e[0] === current && this.state.nodes[e[1]] > this.state.nodes[current]);
          const lh = left ? (this.state.heights[left[1]] || 0) : -1;
          const rh = right ? (this.state.heights[right[1]] || 0) : -1;
          this.state.heights[current] = Math.max(lh, rh) + 1;
          const balance = lh - rh;
          if (Math.abs(balance) > 1) {
            steps.push({ step: ++stepNum, line: 0, description: `节点 ${this.state.nodes[current]} 不平衡，平衡因子=${balance}`, variables: { '节点': this.state.nodes[current], '平衡因子': balance }, data_structure: { type: 'bst', name: 'AVL', data: { nodes: [...this.state.nodes], edges: [...this.state.edges] }, highlights: [current] } });
          }
          const parentEdge = this.state.edges.find(e => e[1] === current);
          current = parentEdge ? parentEdge[0] : -1;
        }
        break;
      }

      case 'search': {
        const val = params.value;
        const idx = this.state.nodes.indexOf(val);
        if (idx !== -1) {
          steps.push({ step: ++stepNum, line: 0, description: `找到节点 ${val}`, variables: { '搜索值': val }, data_structure: { type: 'bst', name: 'AVL', data: { nodes: [...this.state.nodes], edges: [...this.state.edges] }, highlights: [idx] } });
        } else {
          steps.push({ step: ++stepNum, line: 0, description: `未找到 ${val}`, variables: { '搜索值': val }, data_structure: { type: 'bst', name: 'AVL', data: { nodes: [...this.state.nodes], edges: [...this.state.edges] }, highlights: [] } });
        }
        break;
      }

      case 'clear': {
        this.state = { nodes: [], edges: [], heights: [] };
        steps.push({ step: ++stepNum, line: 0, description: '树已清空', variables: {}, data_structure: { type: 'bst', name: 'AVL', data: { nodes: [], edges: [] }, highlights: [] } });
        break;
      }
    }

    return steps;
  }
};
