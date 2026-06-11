// 快速排序算法模块
const QuickSort = {
  id: 'quick-sort',
  name: '快速排序',
  category: 'sorting',
  icon: '⚡',
  mode: 'batch',
  description: '分治法：选择基准元素，将数组分为小于和大于基准的两部分。时间复杂度: 平均O(n log n)',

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
      data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [], swap: [], sorted: [] }
    });

    function quickSort(low, high) {
      if (low < high) {
        const pivotIdx = partition(low, high);
        sorted.push(pivotIdx);
        quickSort(low, pivotIdx - 1);
        quickSort(pivotIdx + 1, high);
      } else if (low === high) {
        sorted.push(low);
      }
    }

    function partition(low, high) {
      const pivot = arr[high];
      let i = low - 1;

      steps.push({
        step: ++stepNum, line: 0,
        description: `选择基准 pivot = arr[${high}] = ${pivot}`,
        variables: { low, high, pivot },
        data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [], swap: [], sorted: [...sorted] }
      });

      for (let j = low; j < high; j++) {
        steps.push({
          step: ++stepNum, line: 0,
          description: `比较 arr[${j}]=${arr[j]} 和 pivot=${pivot}`,
          variables: { i, j, pivot, low, high },
          data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [j, high], swap: [], sorted: [...sorted] }
        });

        if (arr[j] < pivot) {
          i++;
          if (i !== j) {
            [arr[i], arr[j]] = [arr[j], arr[i]];
            steps.push({
              step: ++stepNum, line: 0,
              description: `交换 arr[${i}] 和 arr[${j}]`,
              variables: { i, j },
              data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [], swap: [i, j], sorted: [...sorted] }
            });
          }
        }
      }

      if (i + 1 !== high) {
        [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
        steps.push({
          step: ++stepNum, line: 0,
          description: `将基准 ${pivot} 放到位置 ${i + 1}`,
          variables: { pivot, '位置': i + 1 },
          data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [], swap: [i + 1, high], sorted: [...sorted] }
        });
      }

      return i + 1;
    }

    quickSort(0, n - 1);

    steps.push({
      step: ++stepNum, line: 0,
      description: `排序完成！[${arr.join(', ')}]`,
      variables: {},
      data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [], swap: [], sorted: Array.from({ length: n }, (_, k) => k) }
    });

    return steps;
  }
};
