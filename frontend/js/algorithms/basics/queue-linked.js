// 队列 - 链表实现
const QueueLinked = {
  id: 'queue-linked',
  name: '队列（链表实现）',
  category: 'basics',
  icon: '🏃',
  mode: 'interactive',
  description: '基于链表实现的队列，先进先出(FIFO)。动态扩容，入队出队均为O(1)。',

  state: { data: [] },

  controls: [
    { id: 'value', type: 'number-input', label: '入队值', default: 1, min: -99, max: 99 },
    {
      id: 'ops', type: 'operations', label: '操作',
      operations: [
        { id: 'enqueue', label: '📥 入队', primary: true },
        { id: 'dequeue', label: '📤 出队' },
        { id: 'front', label: '👀 队首' },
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
      case 'enqueue': {
        const val = params.value;
        data.push(val);
        steps.push({
          step: ++stepNum, line: 0,
          description: `链表尾部插入 ${val}`,
          variables: { '入队值': val, '队首': data[0], '队尾': val, '链表长度': data.length },
          data_structure: { type: 'linkedlist', name: 'Queue(Linked)', data: data.map((v, i) => ({ val: v, next: i < data.length - 1 ? i + 1 : -1 })), head: 0, highlights: [data.length - 1] }
        });
        break;
      }
      case 'dequeue': {
        if (data.length === 0) {
          steps.push({ step: ++stepNum, line: 0, description: '队列为空！', variables: {}, data_structure: { type: 'linkedlist', name: 'Queue(Linked)', data: [], head: -1, highlights: [] } });
          break;
        }
        const val = data.shift();
        steps.push({
          step: ++stepNum, line: 0,
          description: `链表头部删除 ${val}`,
          variables: { '出队值': val, '链表长度': data.length },
          data_structure: { type: 'linkedlist', name: 'Queue(Linked)', data: data.map((v, i) => ({ val: v, next: i < data.length - 1 ? i + 1 : -1 })), head: data.length > 0 ? 0 : -1, highlights: [] }
        });
        break;
      }
      case 'front': {
        if (data.length === 0) {
          steps.push({ step: ++stepNum, line: 0, description: '队列为空！', variables: {}, data_structure: { type: 'linkedlist', name: 'Queue(Linked)', data: [], head: -1, highlights: [] } });
          break;
        }
        steps.push({
          step: ++stepNum, line: 0,
          description: `队首(链表头): ${data[0]}`,
          variables: { '队首': data[0], '链表长度': data.length },
          data_structure: { type: 'linkedlist', name: 'Queue(Linked)', data: data.map((v, i) => ({ val: v, next: i < data.length - 1 ? i + 1 : -1 })), head: 0, highlights: [0] }
        });
        break;
      }
      case 'clear': {
        this.state = { data: [] };
        steps.push({ step: ++stepNum, line: 0, description: '队列已清空', variables: {}, data_structure: { type: 'linkedlist', name: 'Queue(Linked)', data: [], head: -1, highlights: [] } });
        break;
      }
    }
    return steps;
  }
};
