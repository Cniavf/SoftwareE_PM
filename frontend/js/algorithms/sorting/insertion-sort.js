// 插入排序算法模块
const InsertionSort = {
  id: 'insertion-sort',
  name: '插入排序',
  category: 'sorting',
  icon: '📥',
  mode: 'batch',
  description: '将每个元素插入到已排序部分的正确位置。时间复杂度: O(n²)',

  controls: [
    { id: 'array', type: 'array-input', label: '输入数组', default: [64, 34, 25, 12, 22, 11, 90], randomizable: true }
  ],

  generateSteps(input) {
    const arr = [...input.array];
    const n = arr.length;
    const steps = [];
    let stepNum = 0;

    steps.push({
      step: ++stepNum, line: 0,
      description: `初始数组 [${arr.join(', ')}]`,
      variables: { n },
      data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [], swap: [], sorted: [0] }
    });

    const sorted = [0];

    for (let i = 1; i < n; i++) {
      const key = arr[i];
      let j = i - 1;

      steps.push({
        step: ++stepNum, line: 0,
        description: `取出 arr[${i}]=${key}，准备插入`,
        variables: { i, key, j },
        data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [], swap: [], sorted: [...sorted] }
      });

      while (j >= 0 && arr[j] > key) {
        steps.push({
          step: ++stepNum, line: 0,
          description: `arr[${j}]=${arr[j]} > ${key}，右移`,
          variables: { i, j, key, 'arr[j]': arr[j] },
          data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [j, j + 1], swap: [], sorted: [...sorted] }
        });

        arr[j + 1] = arr[j];
        steps.push({
          step: ++stepNum, line: 0,
          description: `arr[${j}] 右移到 arr[${j + 1}]`,
          variables: { i, j, key },
          data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [], swap: [], sorted: [...sorted] }
        });

        j--;
      }

      arr[j + 1] = key;
      sorted.push(i);
      sorted.sort((a, b) => a - b);

      steps.push({
        step: ++stepNum, line: 0,
        description: `将 ${key} 插入到位置 ${j + 1}`,
        variables: { i, key, '插入位置': j + 1 },
        data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [], swap: [], sorted: [...sorted] }
      });
    }

    steps.push({
      step: ++stepNum, line: 0,
      description: `排序完成！[${arr.join(', ')}]`,
      variables: {},
      data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [], swap: [], sorted: Array.from({ length: n }, (_, k) => k) }
    });

    return steps;
  }
};
