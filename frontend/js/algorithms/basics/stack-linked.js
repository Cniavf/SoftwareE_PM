// 栈 - 链表实现
const StackLinked = {
  id: 'stack-linked',
  name: '栈（链表实现）',
  category: 'basics',
  icon: '📝',
  mode: 'interactive',
  description: '基于链表实现的栈，后进先出(LIFO)。动态扩容，无需预分配大小。',

  state: { data: [] },

  controls: [
    { id: 'value', type: 'number-input', label: '入栈值', default: 1, min: -99, max: 99 },
    {
      id: 'ops', type: 'operations', label: '操作',
      operations: [
        { id: 'push', label: '📥 入栈', primary: true },
        { id: 'pop', label: '📤 出栈' },
        { id: 'peek', label: '👀 栈顶' },
        { id: 'clear', label: '🗑️ 清空' }
      ]
    }
  ],

  initState() {
    this.state = { data: [] };
  },

  executeOperation(opId, params) {
    const steps = [];
    let stepNum = 0;
    const { data } = this.state;

    switch (opId) {
      case 'push': {
        const val = params.value;
        data.push(val);
        steps.push({
          step: ++stepNum, line: 0,
          description: `链表头部插入 ${val}`,
          variables: { '入栈值': val, '栈顶': val, '链表长度': data.length },
          data_structure: { type: 'linkedlist', name: 'Stack(Linked)', data: data.map((v, i) => ({ val: v, next: i > 0 ? i - 1 : -1 })).reverse(), head: data.length - 1, highlights: [data.length - 1] }
        });
        break;
      }
      case 'pop': {
        if (data.length === 0) {
          steps.push({ step: ++stepNum, line: 0, description: '栈为空！', variables: {}, data_structure: { type: 'linkedlist', name: 'Stack(Linked)', data: [], head: -1, highlights: [] } });
          break;
        }
        const val = data.pop();
        steps.push({
          step: ++stepNum, line: 0,
          description: `链表头部删除 ${val}`,
          variables: { '出栈值': val, '链表长度': data.length },
          data_structure: { type: 'linkedlist', name: 'Stack(Linked)', data: data.map((v, i) => ({ val: v, next: i > 0 ? i - 1 : -1 })).reverse(), head: data.length > 0 ? data.length - 1 : -1, highlights: [] }
        });
        break;
      }
      case 'peek': {
        if (data.length === 0) {
          steps.push({ step: ++stepNum, line: 0, description: '栈为空！', variables: {}, data_structure: { type: 'linkedlist', name: 'Stack(Linked)', data: [], head: -1, highlights: [] } });
          break;
        }
        steps.push({
          step: ++stepNum, line: 0,
          description: `栈顶(链表头): ${data[data.length - 1]}`,
          variables: { '栈顶': data[data.length - 1], '链表长度': data.length },
          data_structure: { type: 'linkedlist', name: 'Stack(Linked)', data: data.map((v, i) => ({ val: v, next: i > 0 ? i - 1 : -1 })).reverse(), head: data.length - 1, highlights: [data.length - 1] }
        });
        break;
      }
      case 'clear': {
        this.state = { data: [] };
        steps.push({ step: ++stepNum, line: 0, description: '栈已清空', variables: {}, data_structure: { type: 'linkedlist', name: 'Stack(Linked)', data: [], head: -1, highlights: [] } });
        break;
      }
    }
    return steps;
  }
};
