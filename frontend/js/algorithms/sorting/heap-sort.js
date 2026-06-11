// 堆排序算法模块
const HeapSort = {
  id: 'heap-sort',
  name: '堆排序',
  category: 'sorting',
  icon: '🏔️',
  mode: 'batch',
  description: '利用堆数据结构进行排序：先建最大堆，然后依次取出堆顶元素。时间复杂度: O(n log n)',

  controls: [
    { id: 'array', type: 'array-input', label: '输入数组', default: [64, 34, 25, 12, 22, 11, 90], randomizable: true }
  ],

  generateSteps(input) {
    const arr = [...input.array];
    const n = arr.length;
    const steps = [];
    let stepNum = 0;
    const sorted = [];

    steps.push({
      step: ++stepNum, line: 0,
      description: `初始数组 [${arr.join(', ')}]`,
      variables: { n },
      data_structure: { type: 'heap-sort', name: '堆排序', data: [...arr], highlights: [], compare: [], swap: [], sorted: [] }
    });

    // 建堆
    steps.push({
      step: ++stepNum, line: 0,
      description: '开始建立最大堆',
      variables: {},
      data_structure: { type: 'heap-sort', name: '堆排序', data: [...arr], highlights: [], compare: [], swap: [], sorted: [] }
    });

    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
      heapify(n, i);
    }

    steps.push({
      step: ++stepNum, line: 0,
      description: '最大堆建立完成',
      variables: {},
      data_structure: { type: 'heap-sort', name: '堆排序', data: [...arr], highlights: [], compare: [], swap: [], sorted: [] }
    });

    // 排序
    for (let i = n - 1; i > 0; i--) {
      [arr[0], arr[i]] = [arr[i], arr[0]];
      sorted.push(i);

      steps.push({
        step: ++stepNum, line: 0,
        description: `交换堆顶 arr[0] 和 arr[${i}]，${arr[i]} 已就位`,
        variables: { i, 'arr[0]': arr[0], 'arr[i]': arr[i] },
        data_structure: { type: 'heap-sort', name: '堆排序', data: [...arr], highlights: [], compare: [], swap: [0, i], sorted: [...sorted] }
      });

      heapify(i, 0);
    }

    sorted.push(0);
    steps.push({
      step: ++stepNum, line: 0,
      description: `排序完成！[${arr.join(', ')}]`,
      variables: {},
      data_structure: { type: 'heap-sort', name: '堆排序', data: [...arr], highlights: [], compare: [], swap: [], sorted: [...sorted] }
    });

    function heapify(size, root) {
      let largest = root;
      const left = 2 * root + 1;
      const right = 2 * root + 2;

      if (left < size) {
        steps.push({
          step: ++stepNum, line: 0,
          description: `比较 arr[${largest}]=${arr[largest]} 和左子 arr[${left}]=${arr[left]}`,
          variables: { root, left, right },
          data_structure: { type: 'heap-sort', name: '堆排序', data: [...arr], highlights: [root], compare: [largest, left], swap: [], sorted: [...sorted] }
        });
        if (arr[left] > arr[largest]) largest = left;
      }

      if (right < size) {
        steps.push({
          step: ++stepNum, line: 0,
          description: `比较 arr[${largest}]=${arr[largest]} 和右子 arr[${right}]=${arr[right]}`,
          variables: { root, left, right, largest },
          data_structure: { type: 'heap-sort', name: '堆排序', data: [...arr], highlights: [root], compare: [largest, right], swap: [], sorted: [...sorted] }
        });
        if (arr[right] > arr[largest]) largest = right;
      }

      if (largest !== root) {
        [arr[root], arr[largest]] = [arr[largest], arr[root]];
        steps.push({
          step: ++stepNum, line: 0,
          description: `交换 arr[${root}] 和 arr[${largest}]`,
          variables: { root, largest },
          data_structure: { type: 'heap-sort', name: '堆排序', data: [...arr], highlights: [], compare: [], swap: [root, largest], sorted: [...sorted] }
        });
        heapify(size, largest);
      }
    }

    return steps;
  }
};
