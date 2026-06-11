// 栈 - 数组实现
const StackArray = {
  id: 'stack-array',
  name: '栈（数组实现）',
  category: 'basics',
  icon: '📚',
  mode: 'interactive',
  description: '基于数组实现的栈，后进先出(LIFO)。支持入栈(push)、出栈(pop)、查看栈顶(peek)操作。',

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
          description: `入栈 ${val}，栈: [${data.join(', ')}]`,
          variables: { '入栈值': val, '栈顶': val, '栈大小': data.length },
          data_structure: { type: 'stack', name: 'Stack', data: [...data], top: data.length - 1, highlights: [data.length - 1] }
        });
        break;
      }
      case 'pop': {
        if (data.length === 0) {
          steps.push({ step: ++stepNum, line: 0, description: '栈为空！', variables: {}, data_structure: { type: 'stack', name: 'Stack', data: [], top: -1, highlights: [] } });
          break;
        }
        const val = data.pop();
        steps.push({
          step: ++stepNum, line: 0,
          description: `出栈 ${val}，栈: [${data.join(', ') || '空'}]`,
          variables: { '出栈值': val, '栈大小': data.length },
          data_structure: { type: 'stack', name: 'Stack', data: [...data], top: data.length - 1, highlights: [] }
        });
        break;
      }
      case 'peek': {
        if (data.length === 0) {
          steps.push({ step: ++stepNum, line: 0, description: '栈为空！', variables: {}, data_structure: { type: 'stack', name: 'Stack', data: [], top: -1, highlights: [] } });
          break;
        }
        steps.push({
          step: ++stepNum, line: 0,
          description: `栈顶元素: ${data[data.length - 1]}`,
          variables: { '栈顶': data[data.length - 1], '栈大小': data.length },
          data_structure: { type: 'stack', name: 'Stack', data: [...data], top: data.length - 1, highlights: [data.length - 1] }
        });
        break;
      }
      case 'clear': {
        this.state = { data: [] };
        steps.push({ step: ++stepNum, line: 0, description: '栈已清空', variables: {}, data_structure: { type: 'stack', name: 'Stack', data: [], top: -1, highlights: [] } });
        break;
      }
    }
    return steps;
  }
};
