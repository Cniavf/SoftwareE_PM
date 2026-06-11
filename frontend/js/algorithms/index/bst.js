// 二叉搜索树 - 手动指定父节点
const BST = {
  id: 'bst',
  name: '二叉搜索树',
  category: 'index',
  icon: '🌳',
  mode: 'interactive',
  description: '二叉搜索树(BST)：手动指定父节点插入。父节点填-1表示插入根节点。',

  state: { nodes: [], edges: [] },

  controls: [
    { id: 'value', type: 'number-input', label: '节点值', default: 5, min: 1, max: 99 },
    { id: 'parent', type: 'number-input', label: '父节点(-1=根)', default: -1, min: -1, max: 99 },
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
        const parentVal = params.parent;

        if (this.state.nodes.includes(val)) {
          steps.push({
            step: ++stepNum, line: 0,
            description: `值 ${val} 已存在`,
            variables: { '值': val },
            data_structure: { type: 'bst', name: 'BST', data: { nodes: [...this.state.nodes], edges: [...this.state.edges] }, highlights: [this.state.nodes.indexOf(val)] }
          });
          break;
        }

        // 插入根节点
        if (parentVal === -1) {
          if (this.state.nodes.length > 0) {
            steps.push({
              step: ++stepNum, line: 0,
              description: `树已有根节点，请指定父节点`,
              variables: {},
              data_structure: { type: 'bst', name: 'BST', data: { nodes: [...this.state.nodes], edges: [...this.state.edges] }, highlights: [] }
            });
            break;
          }
          this.state.nodes.push(val);
          steps.push({
            step: ++stepNum, line: 0,
            description: `插入根节点 ${val}`,
            variables: { '值': val },
            data_structure: { type: 'bst', name: 'BST', data: { nodes: [...this.state.nodes], edges: [] }, highlights: [0] }
          });
          break;
        }

        // 插入子节点
        const parentIdx = this.state.nodes.indexOf(parentVal);
        if (parentIdx === -1) {
          steps.push({
            step: ++stepNum, line: 0,
            description: `父节点 ${parentVal} 不存在`,
            variables: { '父节点': parentVal },
            data_structure: { type: 'bst', name: 'BST', data: { nodes: [...this.state.nodes], edges: [...this.state.edges] }, highlights: [] }
          });
          break;
        }

        const newIdx = this.state.nodes.length;
        this.state.nodes.push(val);
        this.state.edges.push([parentIdx, newIdx]);

        steps.push({
          step: ++stepNum, line: 0,
          description: `插入 ${val} 为 ${parentVal} 的子节点`,
          variables: { '插入值': val, '父节点': parentVal },
          data_structure: { type: 'bst', name: 'BST', data: { nodes: [...this.state.nodes], edges: [...this.state.edges] }, highlights: [newIdx, parentIdx] }
        });
        break;
      }

      case 'search': {
        const val = params.value;
        const idx = this.state.nodes.indexOf(val);
        if (idx !== -1) {
          steps.push({
            step: ++stepNum, line: 0,
            description: `找到节点 ${val}，索引=${idx}`,
            variables: { '搜索值': val, '索引': idx },
            data_structure: { type: 'bst', name: 'BST', data: { nodes: [...this.state.nodes], edges: [...this.state.edges] }, highlights: [idx] }
          });
        } else {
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

        // 找到所有后代节点
        const toRemove = new Set();
        const findDescendants = (i) => {
          toRemove.add(i);
          this.state.edges.forEach(([from, to]) => {
            if (from === i && !toRemove.has(to)) findDescendants(to);
          });
        };
        findDescendants(idx);

        steps.push({
          step: ++stepNum, line: 0,
          description: `删除节点 ${val} 及其 ${toRemove.size - 1} 个后代`,
          variables: { '删除值': val, '删除数': toRemove.size },
          data_structure: { type: 'bst', name: 'BST', data: { nodes: [...this.state.nodes], edges: [...this.state.edges] }, highlights: [...toRemove] }
        });

        // 重新编号
        const removeArr = [...toRemove].sort((a, b) => b - a);
        for (const ri of removeArr) {
          this.state.nodes.splice(ri, 1);
          this.state.edges = this.state.edges.filter(e => e[0] !== ri && e[1] !== ri);
          this.state.edges = this.state.edges.map(e => [
            e[0] > ri ? e[0] - 1 : e[0],
            e[1] > ri ? e[1] - 1 : e[1]
          ]);
        }

        steps.push({
          step: ++stepNum, line: 0,
          description: `删除完成`,
          variables: { '剩余节点': this.state.nodes.length },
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
  }
};
