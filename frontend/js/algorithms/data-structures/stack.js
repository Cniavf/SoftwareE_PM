// 栈数据结构模块
const StackDS = {
  id: 'stack',
  name: '栈',
  category: 'data-structures',
  icon: '📚',
  mode: 'interactive',
  description: '后进先出(LIFO)数据结构。支持入栈、出栈、查看栈顶等操作。',

  state: { data: [], top: -1 },

  controls: [
    { id: 'value', type: 'number-input', label: '入栈值', default: 1, min: -99, max: 99 },
    {
      id: 'ops', type: 'operations', label: '操作',
      operations: [
        { id: 'push', label: '📥 入栈', primary: true },
        { id: 'pop', label: '📤 出栈' },
        { id: 'peek', label: '👀 查看栈顶' },
        { id: 'clear', label: '🗑️ 清空' }
      ]
    }
  ],

  initState() {
    this.state = { data: [], top: -1 };
  },

  executeOperation(opId, params) {
    const steps = [];
    let stepNum = 0;
    const { data, top } = this.state;

    switch (opId) {
      case 'push': {
        const val = params.value;
        data.push(val);
        this.state.top = data.length - 1;

        steps.push({
          step: ++stepNum, line: 0,
          description: `入栈元素 ${val}`,
          variables: { '入栈值': val, '栈大小': data.length },
          data_structure: { type: 'stack', name: 'stack', data: [...data], top: data.length - 1, highlights: [data.length - 1] }
        });

        steps.push({
          step: ++stepNum, line: 0,
          description: `栈状态: [${data.join(', ')}]，栈顶 = ${val}`,
          variables: { '栈顶': val, '栈大小': data.length },
          data_structure: { type: 'stack', name: 'stack', data: [...data], top: data.length - 1, highlights: [] }
        });
        break;
      }

      case 'pop': {
        if (data.length === 0) {
          steps.push({
            step: ++stepNum, line: 0,
            description: '栈为空，无法出栈',
            variables: { '栈大小': 0 },
            data_structure: { type: 'stack', name: 'stack', data: [], top: -1, highlights: [] }
          });
          break;
        }

        const val = data[data.length - 1];
        steps.push({
          step: ++stepNum, line: 0,
          description: `准备出栈元素 ${val}`,
          variables: { '栈顶值': val, '栈大小': data.length },
          data_structure: { type: 'stack', name: 'stack', data: [...data], top: data.length - 1, highlights: [data.length - 1] }
        });

        data.pop();
        this.state.top = data.length - 1;

        steps.push({
          step: ++stepNum, line: 0,
          description: `出栈 ${val}，栈状态: [${data.join(', ')}]`,
          variables: { '出栈值': val, '栈大小': data.length },
          data_structure: { type: 'stack', name: 'stack', data: [...data], top: data.length - 1, highlights: [] }
        });
        break;
      }

      case 'peek': {
        if (data.length === 0) {
          steps.push({
            step: ++stepNum, line: 0,
            description: '栈为空',
            variables: { '栈大小': 0 },
            data_structure: { type: 'stack', name: 'stack', data: [], top: -1, highlights: [] }
          });
          break;
        }

        steps.push({
          step: ++stepNum, line: 0,
          description: `栈顶元素 = ${data[data.length - 1]}`,
          variables: { '栈顶': data[data.length - 1], '栈大小': data.length },
          data_structure: { type: 'stack', name: 'stack', data: [...data], top: data.length - 1, highlights: [data.length - 1] }
        });
        break;
      }

      case 'clear': {
        this.state = { data: [], top: -1 };
        steps.push({
          step: ++stepNum, line: 0,
          description: '栈已清空',
          variables: { '栈大小': 0 },
          data_structure: { type: 'stack', name: 'stack', data: [], top: -1, highlights: [] }
        });
        break;
      }
    }

    return steps;
  }
};
