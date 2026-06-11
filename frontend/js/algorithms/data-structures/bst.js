// 二叉搜索树数据结构模块
const BSTDS = {
  id: 'bst',
  name: '二叉搜索树',
  category: 'data-structures',
  icon: '🌳',
  mode: 'interactive',
  description: '二叉搜索树：左子节点 < 父节点 < 右子节点。支持插入、删除、搜索操作。',

  state: { nodes: [], edges: [] },

  controls: [
    { id: 'value', type: 'number-input', label: '节点值', default: 5, min: 1, max: 99 },
    {
      id: 'ops', type: 'operations', label: '操作',
      operations: [
        { id: 'insert', label: '📥 插入', primary: true },
        { id: 'search', label: '🔍 搜索' },
        { id: 'delete', label: '🗑️ 删除' },
        { id: 'clear', label: '✖ 清空' }
      ]
    }
  ],

  initState() {
    this.state = { nodes: [], edges: [] };
  },

  executeOperation(opId, params) {
    const steps = [];
    let stepNum = 0;

    switch (opId) {
      case 'insert': {
        const val = params.value;
        if (this.state.nodes.includes(val)) {
          steps.push({
            step: ++stepNum, line: 0,
            description: `值 ${val} 已存在`,
            variables: { '值': val },
            data_structure: { type: 'bst', name: 'BST', data: { nodes: [...this.state.nodes], edges: [...this.state.edges] }, highlights: [this.state.nodes.indexOf(val)] }
          });
          break;
        }

        if (this.state.nodes.length === 0) {
          this.state.nodes.push(val);
          steps.push({
            step: ++stepNum, line: 0,
            description: `插入根节点 ${val}`,
            variables: { '值': val },
            data_structure: { type: 'bst', name: 'BST', data: { nodes: [...this.state.nodes], edges: [] }, highlights: [0] }
          });
        } else {
          const path = this.findInsertPath(val);
          steps.push({
            step: ++stepNum, line: 0,
            description: `搜索插入位置，路径: ${path.map(i => this.state.nodes[i]).join(' -> ')}`,
            variables: { '插入值': val },
            data_structure: { type: 'bst', name: 'BST', data: { nodes: [...this.state.nodes], edges: [...this.state.edges] }, highlights: path }
          });

          const parentIdx = path[path.length - 1];
          const newIdx = this.state.nodes.length;
          this.state.nodes.push(val);
          this.state.edges.push([parentIdx, newIdx]);

          steps.push({
            step: ++stepNum, line: 0,
            description: `将 ${val} 插入为 ${this.state.nodes[parentIdx]} 的${val < this.state.nodes[parentIdx] ? '左' : '右'}子节点`,
            variables: { '插入值': val, '父节点': this.state.nodes[parentIdx] },
            data_structure: { type: 'bst', name: 'BST', data: { nodes: [...this.state.nodes], edges: [...this.state.edges] }, highlights: [newIdx] }
          });
        }
        break;
      }

      case 'search': {
        const val = params.value;
        const path = this.findSearchPath(val);
        const found = this.state.nodes.includes(val);

        for (let i = 0; i < path.length; i++) {
          steps.push({
            step: ++stepNum, line: 0,
            description: `访问节点 ${this.state.nodes[path[i]]}，${this.state.nodes[path[i]] === val ? '找到目标！' : (val < this.state.nodes[path[i]] ? '向左搜索' : '向右搜索')}`,
            variables: { '搜索值': val, '当前节点': this.state.nodes[path[i]] },
            data_structure: { type: 'bst', name: 'BST', data: { nodes: [...this.state.nodes], edges: [...this.state.edges] }, highlights: [path[i]] }
          });
        }

        if (!found) {
          steps.push({
            step: ++stepNum, line: 0,
            description: `未找到值 ${val}`,
            variables: { '搜索值': val },
            data_structure: { type: 'bst', name: 'BST', data: { nodes: [...this.state.nodes], edges: [...this.state.edges] }, highlights: [] }
          });
        }
        break;
      }

      case 'delete': {
        const val = params.value;
        const idx = this.state.nodes.indexOf(val);

        if (idx === -1) {
          steps.push({
            step: ++stepNum, line: 0,
            description: `未找到值 ${val}`,
            variables: { '删除值': val },
            data_structure: { type: 'bst', name: 'BST', data: { nodes: [...this.state.nodes], edges: [...this.state.edges] }, highlights: [] }
          });
          break;
        }

        steps.push({
          step: ++stepNum, line: 0,
          description: `找到节点 ${val}，准备删除`,
          variables: { '删除值': val },
          data_structure: { type: 'bst', name: 'BST', data: { nodes: [...this.state.nodes], edges: [...this.state.edges] }, highlights: [idx] }
        });

        this.removeNode(idx);

        steps.push({
          step: ++stepNum, line: 0,
          description: `删除完成，树节点: [${this.state.nodes.join(', ')}]`,
          variables: { '节点数': this.state.nodes.length },
          data_structure: { type: 'bst', name: 'BST', data: { nodes: [...this.state.nodes], edges: [...this.state.edges] }, highlights: [] }
        });
        break;
      }

      case 'clear': {
        this.state = { nodes: [], edges: [] };
        steps.push({
          step: ++stepNum, line: 0,
          description: '树已清空',
          variables: {},
          data_structure: { type: 'bst', name: 'BST', data: { nodes: [], edges: [] }, highlights: [] }
        });
        break;
      }
    }

    return steps;
  },

  findInsertPath(val) {
    const path = [];
    let current = 0;
    while (true) {
      path.push(current);
      if (val < this.state.nodes[current]) {
        const leftChild = this.state.edges.find(e => e[0] === current && this.state.nodes[e[1]] < this.state.nodes[current]);
        if (leftChild) {
          current = leftChild[1];
        } else {
          break;
        }
      } else {
        const rightChild = this.state.edges.find(e => e[0] === current && this.state.nodes[e[1]] > this.state.nodes[current]);
        if (rightChild) {
          current = rightChild[1];
        } else {
          break;
        }
      }
    }
    return path;
  },

  findSearchPath(val) {
    const path = [];
    let current = 0;
    while (current !== undefined && current < this.state.nodes.length) {
      path.push(current);
      if (this.state.nodes[current] === val) break;
      if (val < this.state.nodes[current]) {
        const leftChild = this.state.edges.find(e => e[0] === current && this.state.nodes[e[1]] < this.state.nodes[current]);
        current = leftChild ? leftChild[1] : undefined;
      } else {
        const rightChild = this.state.edges.find(e => e[0] === current && this.state.nodes[e[1]] > this.state.nodes[current]);
        current = rightChild ? rightChild[1] : undefined;
      }
    }
    return path;
  },

  removeNode(idx) {
    // 简化删除：移除节点并重建树
    const val = this.state.nodes[idx];
    this.state.nodes.splice(idx, 1);
    // 重建边
    this.state.edges = this.state.edges.filter(e => e[0] !== idx && e[1] !== idx);
    // 重新映射索引
    this.state.edges = this.state.edges.map(e => [
      e[0] > idx ? e[0] - 1 : e[0],
      e[1] > idx ? e[1] - 1 : e[1]
    ]);
  }
};
