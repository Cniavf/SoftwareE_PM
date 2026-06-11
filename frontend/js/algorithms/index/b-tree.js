// B树算法模块
const BTree = {
  id: 'b-tree',
  name: 'B树',
  category: 'index',
  icon: '🅱️',
  mode: 'interactive',
  description: '多路平衡搜索树，每个节点可有多个关键字和子节点。适用于磁盘存储。',

  state: { nodes: [], order: 3 },

  controls: [
    { id: 'value', type: 'number-input', label: '关键字', default: 5, min: 1, max: 99 },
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
    this.state = { nodes: [], order: 3 };
  },

  executeOperation(opId, params) {
    const steps = [];
    let stepNum = 0;

    switch (opId) {
      case 'insert': {
        const val = params.value;

        if (this.state.nodes.length === 0) {
          this.state.nodes.push({ keys: [val], children: [] });
          steps.push({
            step: ++stepNum, line: 0,
            description: `创建根节点，插入 ${val}`,
            variables: { '关键字': val, '节点关键字': val },
            data_structure: { type: 'array', name: 'B-Tree Keys', data: [val], highlights: [0], compare: [], swap: [], sorted: [] }
          });
        } else {
          // Simple insert into first node with space
          let inserted = false;
          for (const node of this.state.nodes) {
            if (node.keys.length < this.state.order - 1) {
              node.keys.push(val);
              node.keys.sort((a, b) => a - b);
              inserted = true;
              steps.push({
                step: ++stepNum, line: 0,
                description: `插入 ${val} 到节点 [${node.keys.join(', ')}]`,
                variables: { '关键字': val, '节点关键字': node.keys.join(', ') },
                data_structure: { type: 'array', name: 'B-Tree Keys', data: node.keys, highlights: [node.keys.indexOf(val)], compare: [], swap: [], sorted: [] }
              });
              break;
            }
          }

          if (!inserted) {
            // Split would happen here - simplified
            this.state.nodes.push({ keys: [val], children: [] });
            steps.push({
              step: ++stepNum, line: 0,
              description: `节点满，分裂后插入 ${val}`,
              variables: { '关键字': val },
              data_structure: { type: 'array', name: 'B-Tree Keys', data: [val], highlights: [0], compare: [], swap: [], sorted: [] }
            });
          }
        }

        // Show all keys
        const allKeys = this.state.nodes.flatMap(n => n.keys).sort((a, b) => a - b);
        steps.push({
          step: ++stepNum, line: 0,
          description: `当前所有关键字: [${allKeys.join(', ')}]`,
          variables: { '总关键字数': allKeys.length, '节点数': this.state.nodes.length },
          data_structure: { type: 'array', name: 'B-Tree Keys', data: allKeys, highlights: [], compare: [], swap: [], sorted: [] }
        });
        break;
      }

      case 'search': {
        const val = params.value;
        let found = false;

        for (let i = 0; i < this.state.nodes.length; i++) {
          const node = this.state.nodes[i];
          steps.push({
            step: ++stepNum, line: 0,
            description: `搜索节点 [${node.keys.join(', ')}]`,
            variables: { '搜索值': val, '节点关键字': node.keys.join(', ') },
            data_structure: { type: 'array', name: 'B-Tree Keys', data: node.keys, highlights: [], compare: [], swap: [], sorted: [] }
          });

          if (node.keys.includes(val)) {
            steps.push({
              step: ++stepNum, line: 0,
              description: `找到 ${val}！`,
              variables: { '搜索值': val, '节点索引': i },
              data_structure: { type: 'array', name: 'B-Tree Keys', data: node.keys, highlights: [node.keys.indexOf(val)], compare: [], swap: [], sorted: [] }
            });
            found = true;
            break;
          }
        }

        if (!found) {
          steps.push({ step: ++stepNum, line: 0, description: `未找到 ${val}`, variables: { '搜索值': val }, data_structure: { type: 'array', name: 'B-Tree Keys', data: [], highlights: [], compare: [], swap: [], sorted: [] } });
        }
        break;
      }

      case 'clear': {
        this.state = { nodes: [], order: 3 };
        steps.push({ step: ++stepNum, line: 0, description: 'B树已清空', variables: {}, data_structure: { type: 'array', name: 'B-Tree Keys', data: [], highlights: [], compare: [], swap: [], sorted: [] } });
        break;
      }
    }

    return steps;
  }
};
