// 链表数据结构模块
const LinkedListDS = {
  id: 'linked-list',
  name: '链表',
  category: 'data-structures',
  icon: '🔗',
  mode: 'interactive',
  description: '线性数据结构，元素通过指针连接。支持头插、尾插、删除、反转等操作。',

  state: { nodes: [], head: -1 },

  controls: [
    { id: 'value', type: 'number-input', label: '节点值', default: 1, min: -99, max: 99 },
    {
      id: 'ops', type: 'operations', label: '操作',
      operations: [
        { id: 'insertHead', label: '📥 头插', primary: true },
        { id: 'insertTail', label: '📥 尾插' },
        { id: 'deleteVal', label: '🗑️ 删除' },
        { id: 'reverse', label: '🔄 反转' },
        { id: 'clear', label: '✖ 清空' }
      ]
    }
  ],

  initState() {
    this.state = { nodes: [], head: -1 };
  },

  executeOperation(opId, params) {
    const steps = [];
    let stepNum = 0;
    const { nodes } = this.state;

    switch (opId) {
      case 'insertHead': {
        const val = params.value;
        nodes.unshift({ val, next: nodes.length > 0 ? 0 : -1 });

        steps.push({
          step: ++stepNum, line: 0,
          description: `在头部插入节点 ${val}`,
          variables: { '插入值': val, '链表长度': nodes.length },
          data_structure: { type: 'linkedlist', name: 'list', data: nodes.map((n, i) => ({ val: n.val, next: i < nodes.length - 1 ? i + 1 : -1 })), head: 0, highlights: [0] }
        });

        steps.push({
          step: ++stepNum, line: 0,
          description: `链表: ${nodes.map(n => n.val).join(' -> ')}`,
          variables: { '链表长度': nodes.length },
          data_structure: { type: 'linkedlist', name: 'list', data: nodes.map((n, i) => ({ val: n.val, next: i < nodes.length - 1 ? i + 1 : -1 })), head: 0, highlights: [] }
        });
        break;
      }

      case 'insertTail': {
        const val = params.value;
        nodes.push({ val, next: -1 });

        steps.push({
          step: ++stepNum, line: 0,
          description: `在尾部插入节点 ${val}`,
          variables: { '插入值': val, '链表长度': nodes.length },
          data_structure: { type: 'linkedlist', name: 'list', data: nodes.map((n, i) => ({ val: n.val, next: i < nodes.length - 1 ? i + 1 : -1 })), head: 0, highlights: [nodes.length - 1] }
        });

        steps.push({
          step: ++stepNum, line: 0,
          description: `链表: ${nodes.map(n => n.val).join(' -> ')}`,
          variables: { '链表长度': nodes.length },
          data_structure: { type: 'linkedlist', name: 'list', data: nodes.map((n, i) => ({ val: n.val, next: i < nodes.length - 1 ? i + 1 : -1 })), head: 0, highlights: [] }
        });
        break;
      }

      case 'deleteVal': {
        const val = params.value;
        const idx = nodes.findIndex(n => n.val === val);

        if (idx === -1) {
          steps.push({
            step: ++stepNum, line: 0,
            description: `未找到值为 ${val} 的节点`,
            variables: { '查找值': val },
            data_structure: { type: 'linkedlist', name: 'list', data: nodes.map((n, i) => ({ val: n.val, next: i < nodes.length - 1 ? i + 1 : -1 })), head: 0, highlights: [] }
          });
          break;
        }

        steps.push({
          step: ++stepNum, line: 0,
          description: `找到节点 ${val}，准备删除`,
          variables: { '删除值': val, '位置': idx },
          data_structure: { type: 'linkedlist', name: 'list', data: nodes.map((n, i) => ({ val: n.val, next: i < nodes.length - 1 ? i + 1 : -1 })), head: 0, highlights: [idx] }
        });

        nodes.splice(idx, 1);

        steps.push({
          step: ++stepNum, line: 0,
          description: `删除完成，链表: ${nodes.map(n => n.val).join(' -> ') || '空'}`,
          variables: { '链表长度': nodes.length },
          data_structure: { type: 'linkedlist', name: 'list', data: nodes.map((n, i) => ({ val: n.val, next: i < nodes.length - 1 ? i + 1 : -1 })), head: nodes.length > 0 ? 0 : -1, highlights: [] }
        });
        break;
      }

      case 'reverse': {
        if (nodes.length === 0) {
          steps.push({
            step: ++stepNum, line: 0,
            description: '链表为空',
            variables: {},
            data_structure: { type: 'linkedlist', name: 'list', data: [], head: -1, highlights: [] }
          });
          break;
        }

        steps.push({
          step: ++stepNum, line: 0,
          description: '开始反转链表',
          variables: { '链表长度': nodes.length },
          data_structure: { type: 'linkedlist', name: 'list', data: nodes.map((n, i) => ({ val: n.val, next: i < nodes.length - 1 ? i + 1 : -1 })), head: 0, highlights: [] }
        });

        nodes.reverse();

        steps.push({
          step: ++stepNum, line: 0,
          description: `反转完成: ${nodes.map(n => n.val).join(' -> ')}`,
          variables: { '链表长度': nodes.length },
          data_structure: { type: 'linkedlist', name: 'list', data: nodes.map((n, i) => ({ val: n.val, next: i < nodes.length - 1 ? i + 1 : -1 })), head: 0, highlights: [] }
        });
        break;
      }

      case 'clear': {
        this.state = { nodes: [], head: -1 };
        steps.push({
          step: ++stepNum, line: 0,
          description: '链表已清空',
          variables: {},
          data_structure: { type: 'linkedlist', name: 'list', data: [], head: -1, highlights: [] }
        });
        break;
      }
    }

    return steps;
  }
};
