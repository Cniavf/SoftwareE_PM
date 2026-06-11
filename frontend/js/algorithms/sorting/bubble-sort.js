// 冒泡排序算法模块
const BubbleSort = {
  id: 'bubble-sort',
  name: '冒泡排序',
  category: 'sorting',
  icon: '🔄',
  mode: 'batch',
  description: '重复遍历数组，比较相邻元素并交换，直到没有元素需要交换。时间复杂度: O(n²)',

  controls: [
    {
      id: 'array',
      type: 'array-input',
      label: '输入数组',
      default: [64, 34, 25, 12, 22, 11, 90],
      randomizable: true
    }
  ],

  generateSteps(input) {
    const arr = [...input.array];
    const n = arr.length;
    const steps = [];
    let stepNum = 0;

    // 初始状态
    steps.push({
      step: ++stepNum,
      line: 0,
      description: `初始数组 [${arr.join(', ')}]`,
      variables: { n },
      data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [], swap: [], sorted: [] }
    });

    const sorted = [];

    for (let i = 0; i < n - 1; i++) {
      let swapped = false;

      for (let j = 0; j < n - i - 1; j++) {
        // 比较
        steps.push({
          step: ++stepNum,
          line: 0,
          description: `比较 arr[${j}]=${arr[j]} 和 arr[${j + 1}]=${arr[j + 1]}`,
          variables: { i, j, 'arr[j]': arr[j], 'arr[j+1]': arr[j + 1] },
          data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [j, j + 1], swap: [], sorted: [...sorted] }
        });

        if (arr[j] > arr[j + 1]) {
          // 交换
          [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
          swapped = true;

          steps.push({
            step: ++stepNum,
            line: 0,
            description: `交换 arr[${j}] 和 arr[${j + 1}]`,
            variables: { i, j, 'arr[j]': arr[j], 'arr[j+1]': arr[j + 1] },
            data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [], swap: [j, j + 1], sorted: [...sorted] }
          });
        }
      }

      sorted.unshift(n - i - 1);

      steps.push({
        step: ++stepNum,
        line: 0,
        description: `第 ${i + 1} 轮结束，最大值 ${arr[n - i - 1]} 已就位`,
        variables: { i, swapped },
        data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [], swap: [], sorted: [...sorted] }
      });

      if (!swapped) {
        steps.push({
          step: ++stepNum,
          line: 0,
          description: '本轮无交换，数组已有序',
          variables: { i, swapped },
          data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [], swap: [], sorted: Array.from({ length: n }, (_, k) => k) }
        });
        break;
      }
    }

    // 最终状态
    steps.push({
      step: ++stepNum,
      line: 0,
      description: `排序完成！[${arr.join(', ')}]`,
      variables: {},
      data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [], swap: [], sorted: Array.from({ length: n }, (_, k) => k) }
    });

    return steps;
  }
};
