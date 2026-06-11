// 队列数据结构模块
const QueueDS = {
  id: 'queue',
  name: '队列',
  category: 'data-structures',
  icon: '🚶',
  mode: 'interactive',
  description: '先进先出(FIFO)数据结构。支持入队、出队、查看队首等操作。',

  state: { data: [] },

  controls: [
    { id: 'value', type: 'number-input', label: '入队值', default: 1, min: -99, max: 99 },
    {
      id: 'ops', type: 'operations', label: '操作',
      operations: [
        { id: 'enqueue', label: '📥 入队', primary: true },
        { id: 'dequeue', label: '📤 出队' },
        { id: 'front', label: '👀 查看队首' },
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
          description: `入队元素 ${val}`,
          variables: { '入队值': val, '队列大小': data.length },
          data_structure: { type: 'queue', name: 'queue', data: [...data], highlights: [data.length - 1] }
        });

        steps.push({
          step: ++stepNum, line: 0,
          description: `队列状态: [${data.join(', ')}]`,
          variables: { '队首': data[0], '队尾': val, '队列大小': data.length },
          data_structure: { type: 'queue', name: 'queue', data: [...data], highlights: [] }
        });
        break;
      }

      case 'dequeue': {
        if (data.length === 0) {
          steps.push({
            step: ++stepNum, line: 0,
            description: '队列为空，无法出队',
            variables: { '队列大小': 0 },
            data_structure: { type: 'queue', name: 'queue', data: [], highlights: [] }
          });
          break;
        }

        const val = data[0];
        steps.push({
          step: ++stepNum, line: 0,
          description: `准备出队元素 ${val}`,
          variables: { '队首值': val, '队列大小': data.length },
          data_structure: { type: 'queue', name: 'queue', data: [...data], highlights: [0] }
        });

        data.shift();

        steps.push({
          step: ++stepNum, line: 0,
          description: `出队 ${val}，队列状态: [${data.join(', ')}]`,
          variables: { '出队值': val, '队列大小': data.length },
          data_structure: { type: 'queue', name: 'queue', data: [...data], highlights: [] }
        });
        break;
      }

      case 'front': {
        if (data.length === 0) {
          steps.push({
            step: ++stepNum, line: 0,
            description: '队列为空',
            variables: { '队列大小': 0 },
            data_structure: { type: 'queue', name: 'queue', data: [], highlights: [] }
          });
          break;
        }

        steps.push({
          step: ++stepNum, line: 0,
          description: `队首元素 = ${data[0]}`,
          variables: { '队首': data[0], '队列大小': data.length },
          data_structure: { type: 'queue', name: 'queue', data: [...data], highlights: [0] }
        });
        break;
      }

      case 'clear': {
        this.state = { data: [] };
        steps.push({
          step: ++stepNum, line: 0,
          description: '队列已清空',
          variables: { '队列大小': 0 },
          data_structure: { type: 'queue', name: 'queue', data: [], highlights: [] }
        });
        break;
      }
    }

    return steps;
  }
};
