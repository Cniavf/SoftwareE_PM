// 红黑树算法模块 - 手动指定父节点
const RedBlackTree = {
  id: 'red-black-tree',
  name: '红黑树',
  category: 'index',
  icon: '🔴',
  mode: 'interactive',
  description: '自平衡BST，节点分红/黑两色。手动指定父节点插入，父节点填-1表示插入根节点。',

  state: { nodes: [], edges: [], colors: [] },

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
    this.state = { nodes: [], edges: [], colors: [] };
  },

  executeOperation(opId, params) {
    const steps = [];
    let stepNum = 0;

    switch (opId) {
      case 'insert': {
        const val = params.value;
        const parentVal = params.parent;

        if (this.state.nodes.includes(val)) {
          steps.push({ step: ++stepNum, line: 0, description: `值 ${val} 已存在`, variables: { '值': val }, data_structure: { type: 'bst', name: 'RBTree', data: { nodes: [...this.state.nodes], edges: [...this.state.edges], colors: [...this.state.colors] }, highlights: [this.state.nodes.indexOf(val)] } });
          break;
        }

        if (parentVal === -1) {
          if (this.state.nodes.length > 0) {
            steps.push({ step: ++stepNum, line: 0, description: `树已有根节点，请指定父节点`, variables: {}, data_structure: { type: 'bst', name: 'RBTree', data: { nodes: [...this.state.nodes], edges: [...this.state.edges], colors: [...this.state.colors] }, highlights: [] } });
            break;
          }
          this.state.nodes.push(val);
          this.state.colors.push('black');
          steps.push({ step: ++stepNum, line: 0, description: `插入根节点 ${val}（黑色）`, variables: { '值': val, '颜色': '黑色' }, data_structure: { type: 'bst', name: 'RBTree', data: { nodes: [...this.state.nodes], edges: [], colors: [...this.state.colors] }, highlights: [0] } });
          break;
        }

        const parentIdx = this.state.nodes.indexOf(parentVal);
        if (parentIdx === -1) {
          steps.push({ step: ++stepNum, line: 0, description: `父节点 ${parentVal} 不存在`, variables: { '父节点': parentVal }, data_structure: { type: 'bst', name: 'RBTree', data: { nodes: [...this.state.nodes], edges: [...this.state.edges], colors: [...this.state.colors] }, highlights: [] } });
          break;
        }

        const newIdx = this.state.nodes.length;
        this.state.nodes.push(val);
        this.state.colors.push('red');
        this.state.edges.push([parentIdx, newIdx]);

        steps.push({ step: ++stepNum, line: 0, description: `插入 ${val}（红色）为 ${parentVal} 的子节点`, variables: { '插入值': val, '父节点': parentVal, '颜色': '红色' }, data_structure: { type: 'bst', name: 'RBTree', data: { nodes: [...this.state.nodes], edges: [...this.state.edges], colors: [...this.state.colors] }, highlights: [newIdx, parentIdx] } });

        // 检查红黑树性质
        if (this.state.colors[parentIdx] === 'red') {
          steps.push({ step: ++stepNum, line: 0, description: `父节点 ${parentVal} 为红色，需要调整`, variables: { '父节点': parentVal }, data_structure: { type: 'bst', name: 'RBTree', data: { nodes: [...this.state.nodes], edges: [...this.state.edges], colors: [...this.state.colors] }, highlights: [parentIdx, newIdx] } });
        }
        break;
      }

      case 'search': {
        const val = params.value;
        const idx = this.state.nodes.indexOf(val);
        if (idx !== -1) {
          steps.push({ step: ++stepNum, line: 0, description: `找到节点 ${val}（${this.state.colors[idx] === 'red' ? '红' : '黑'}）`, variables: { '搜索值': val, '颜色': this.state.colors[idx] }, data_structure: { type: 'bst', name: 'RBTree', data: { nodes: [...this.state.nodes], edges: [...this.state.edges], colors: [...this.state.colors] }, highlights: [idx] } });
        } else {
          steps.push({ step: ++stepNum, line: 0, description: `未找到 ${val}`, variables: { '搜索值': val }, data_structure: { type: 'bst', name: 'RBTree', data: { nodes: [...this.state.nodes], edges: [...this.state.edges], colors: [...this.state.colors] }, highlights: [] } });
        }
        break;
      }

      case 'clear': {
        this.state = { nodes: [], edges: [], colors: [] };
        steps.push({ step: ++stepNum, line: 0, description: '树已清空', variables: {}, data_structure: { type: 'bst', name: 'RBTree', data: { nodes: [], edges: [], colors: [] }, highlights: [] } });
        break;
      }
    }

    return steps;
  }
};
