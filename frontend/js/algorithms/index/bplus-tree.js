// B+树算法模块
const BPlusTree = {
  id: 'bplus-tree',
  name: 'B+树',
  category: 'index',
  icon: '➕',
  mode: 'interactive',
  description: 'B树的变体，所有数据存储在叶子节点，叶子节点通过链表连接。数据库索引常用。',

  state: { nodes: [], leaves: [], order: 3 },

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
    this.state = { nodes: [], leaves: [], order: 3 };
  },

  executeOperation(opId, params) {
    const steps = [];
    let stepNum = 0;

    switch (opId) {
      case 'insert': {
        const val = params.value;

        if (this.state.leaves.length === 0) {
          this.state.leaves.push({ keys: [val], next: null });
          steps.push({
            step: ++stepNum, line: 0,
            description: `创建叶子节点，插入 ${val}`,
            variables: { '关键字': val },
            data_structure: { type: 'array', name: 'B+ Leaf', data: [val], highlights: [0], compare: [], swap: [], sorted: [] }
          });
        } else {
          // Insert into last leaf with space
          let inserted = false;
          for (const leaf of this.state.leaves) {
            if (leaf.keys.length < this.state.order - 1) {
              leaf.keys.push(val);
              leaf.keys.sort((a, b) => a - b);
              inserted = true;
              steps.push({
                step: ++stepNum, line: 0,
                description: `插入 ${val} 到叶子 [${leaf.keys.join(', ')}]`,
                variables: { '关键字': val, '叶子关键字': leaf.keys.join(', ') },
                data_structure: { type: 'array', name: 'B+ Leaf', data: leaf.keys, highlights: [leaf.keys.indexOf(val)], compare: [], swap: [], sorted: [] }
              });
              break;
            }
          }

          if (!inserted) {
            this.state.leaves.push({ keys: [val], next: null });
            steps.push({
              step: ++stepNum, line: 0,
              description: `叶子满，创建新叶子插入 ${val}`,
              variables: { '关键字': val },
              data_structure: { type: 'array', name: 'B+ Leaf', data: [val], highlights: [0], compare: [], swap: [], sorted: [] }
            });
          }
        }

        // Show all leaf keys
        const allKeys = this.state.leaves.flatMap(l => l.keys).sort((a, b) => a - b);
        steps.push({
          step: ++stepNum, line: 0,
          description: `当前所有关键字: [${allKeys.join(', ')}]`,
          variables: { '总关键字数': allKeys.length, '叶子数': this.state.leaves.length },
          data_structure: { type: 'array', name: 'B+ Leaf', data: allKeys, highlights: [], compare: [], swap: [], sorted: [] }
        });
        break;
      }

      case 'search': {
        const val = params.value;
        let found = false;

        for (let i = 0; i < this.state.leaves.length; i++) {
          const leaf = this.state.leaves[i];
          steps.push({
            step: ++stepNum, line: 0,
            description: `搜索叶子 [${leaf.keys.join(', ')}]`,
            variables: { '搜索值': val, '叶子关键字': leaf.keys.join(', ') },
            data_structure: { type: 'array', name: 'B+ Leaf', data: leaf.keys, highlights: [], compare: [], swap: [], sorted: [] }
          });

          if (leaf.keys.includes(val)) {
            steps.push({
              step: ++stepNum, line: 0,
              description: `找到 ${val}！`,
              variables: { '搜索值': val, '叶子索引': i },
              data_structure: { type: 'array', name: 'B+ Leaf', data: leaf.keys, highlights: [leaf.keys.indexOf(val)], compare: [], swap: [], sorted: [] }
            });
            found = true;
            break;
          }
        }

        if (!found) {
          steps.push({ step: ++stepNum, line: 0, description: `未找到 ${val}`, variables: {}, data_structure: { type: 'array', name: 'B+ Leaf', data: [], highlights: [], compare: [], swap: [], sorted: [] } });
        }
        break;
      }

      case 'clear': {
        this.state = { nodes: [], leaves: [], order: 3 };
        steps.push({ step: ++stepNum, line: 0, description: 'B+树已清空', variables: {}, data_structure: { type: 'array', name: 'B+ Leaf', data: [], highlights: [], compare: [], swap: [], sorted: [] } });
        break;
      }
    }

    return steps;
  }
};
