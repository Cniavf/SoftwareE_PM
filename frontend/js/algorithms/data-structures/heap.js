// 堆数据结构模块
const HeapDS = {
  id: 'heap',
  name: '堆',
  category: 'data-structures',
  icon: '🏔️',
  mode: 'interactive',
  description: '最大堆：父节点 >= 子节点。支持插入(上浮)和提取最大值(下沉)操作。',

  state: { data: [] },

  controls: [
    { id: 'value', type: 'number-input', label: '值', default: 5, min: 1, max: 99 },
    {
      id: 'ops', type: 'operations', label: '操作',
      operations: [
        { id: 'insert', label: '📥 插入', primary: true },
        { id: 'extract', label: '📤 提取最大值' },
        { id: 'clear', label: '✖ 清空' }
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
      case 'insert': {
        const val = params.value;
        data.push(val);
        let idx = data.length - 1;

        steps.push({
          step: ++stepNum, line: 0,
          description: `插入 ${val} 到堆末尾`,
          variables: { '插入值': val, '堆大小': data.length },
          data_structure: { type: 'heap', name: 'MaxHeap', data: [...data], highlights: [idx] }
        });

        // 上浮
        while (idx > 0) {
          const parent = Math.floor((idx - 1) / 2);
          steps.push({
            step: ++stepNum, line: 0,
            description: `比较 arr[${idx}]=${data[idx]} 和父节点 arr[${parent}]=${data[parent]}`,
            variables: { idx, parent, '当前值': data[idx], '父节点值': data[parent] },
            data_structure: { type: 'heap', name: 'MaxHeap', data: [...data], highlights: [idx], compare: [idx, parent] }
          });

          if (data[idx] > data[parent]) {
            [data[idx], data[parent]] = [data[parent], data[idx]];
            steps.push({
              step: ++stepNum, line: 0,
              description: `交换 ${data[parent]} 和 ${data[idx]}`,
              variables: { idx, parent },
              data_structure: { type: 'heap', name: 'MaxHeap', data: [...data], highlights: [parent], swap: [idx, parent] }
            });
            idx = parent;
          } else {
            break;
          }
        }

        steps.push({
          step: ++stepNum, line: 0,
          description: `插入完成，堆: [${data.join(', ')}]`,
          variables: { '堆大小': data.length },
          data_structure: { type: 'heap', name: 'MaxHeap', data: [...data], highlights: [] }
        });
        break;
      }

      case 'extract': {
        if (data.length === 0) {
          steps.push({
            step: ++stepNum, line: 0,
            description: '堆为空',
            variables: {},
            data_structure: { type: 'heap', name: 'MaxHeap', data: [], highlights: [] }
          });
          break;
        }

        const max = data[0];
        steps.push({
          step: ++stepNum, line: 0,
          description: `提取最大值 ${max}`,
          variables: { '最大值': max, '堆大小': data.length },
          data_structure: { type: 'heap', name: 'MaxHeap', data: [...data], highlights: [0] }
        });

        data[0] = data[data.length - 1];
        data.pop();

        // 下沉
        let idx = 0;
        while (true) {
          const left = 2 * idx + 1;
          const right = 2 * idx + 2;
          let largest = idx;

          if (left < data.length) {
            steps.push({
              step: ++stepNum, line: 0,
              description: `比较 arr[${idx}]=${data[idx]} 和左子 arr[${left}]=${data[left]}`,
              variables: { idx, left, right },
              data_structure: { type: 'heap', name: 'MaxHeap', data: [...data], highlights: [idx], compare: [idx, left] }
            });
            if (data[left] > data[largest]) largest = left;
          }

          if (right < data.length) {
            steps.push({
              step: ++stepNum, line: 0,
              description: `比较 arr[${largest}]=${data[largest]} 和右子 arr[${right}]=${data[right]}`,
              variables: { idx, left, right, largest },
              data_structure: { type: 'heap', name: 'MaxHeap', data: [...data], highlights: [idx], compare: [largest, right] }
            });
            if (data[right] > data[largest]) largest = right;
          }

          if (largest !== idx) {
            [data[idx], data[largest]] = [data[largest], data[idx]];
            steps.push({
              step: ++stepNum, line: 0,
              description: `交换 arr[${idx}] 和 arr[${largest}]`,
              variables: { idx, largest },
              data_structure: { type: 'heap', name: 'MaxHeap', data: [...data], highlights: [largest], swap: [idx, largest] }
            });
            idx = largest;
          } else {
            break;
          }
        }

        steps.push({
          step: ++stepNum, line: 0,
          description: `提取完成 ${max}，堆: [${data.join(', ')}]`,
          variables: { '提取值': max, '堆大小': data.length },
          data_structure: { type: 'heap', name: 'MaxHeap', data: [...data], highlights: [] }
        });
        break;
      }

      case 'clear': {
        this.state = { data: [] };
        steps.push({
          step: ++stepNum, line: 0,
          description: '堆已清空',
          variables: {},
          data_structure: { type: 'heap', name: 'MaxHeap', data: [], highlights: [] }
        });
        break;
      }
    }

    return steps;
  }
};
