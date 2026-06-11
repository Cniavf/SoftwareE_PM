// 队列 - 数组实现
const QueueArray = {
  id: 'queue-array',
  name: '队列（数组实现）',
  category: 'basics',
  icon: '🚶',
  mode: 'interactive',
  description: '基于数组实现的队列，先进先出(FIFO)。支持入队(enqueue)、出队(dequeue)操作。',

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
          description: `入队 ${val}，队列: [${data.join(', ')}]`,
          variables: { '入队值': val, '队首': data[0], '队尾': val, '队列大小': data.length },
          data_structure: { type: 'queue', name: 'Queue', data: [...data], highlights: [data.length - 1] }
        });
        break;
      }
      case 'dequeue': {
        if (data.length === 0) {
          steps.push({ step: ++stepNum, line: 0, description: '队列为空！', variables: {}, data_structure: { type: 'queue', name: 'Queue', data: [], highlights: [] } });
          break;
        }
        const val = data.shift();
        steps.push({
          step: ++stepNum, line: 0,
          description: `出队 ${val}，队列: [${data.join(', ') || '空'}]`,
          variables: { '出队值': val, '队列大小': data.length },
          data_structure: { type: 'queue', name: 'Queue', data: [...data], highlights: [] }
        });
        break;
      }
      case 'front': {
        if (data.length === 0) {
          steps.push({ step: ++stepNum, line: 0, description: '队列为空！', variables: {}, data_structure: { type: 'queue', name: 'Queue', data: [], highlights: [] } });
          break;
        }
        steps.push({
          step: ++stepNum, line: 0,
          description: `队首元素: ${data[0]}`,
          variables: { '队首': data[0], '队列大小': data.length },
          data_structure: { type: 'queue', name: 'Queue', data: [...data], highlights: [0] }
        });
        break;
      }
      case 'clear': {
        this.state = { data: [] };
        steps.push({ step: ++stepNum, line: 0, description: '队列已清空', variables: {}, data_structure: { type: 'queue', name: 'Queue', data: [], highlights: [] } });
        break;
      }
    }
    return steps;
  }
};
