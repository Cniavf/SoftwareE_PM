// 希尔排序算法模块
const ShellSort = {
  id: 'shell-sort',
  name: '希尔排序',
  category: 'sorting',
  icon: '🐚',
  mode: 'batch',
  description: '改进的插入排序，通过分组递减间隔进行排序。时间复杂度: O(n^1.3)',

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
      data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [], swap: [], sorted: [] }
    });

    let gap = Math.floor(n / 2);
    while (gap > 0) {
      steps.push({
        step: ++stepNum, line: 0,
        description: `当前间隔 gap = ${gap}`,
        variables: { gap },
        data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [], swap: [], sorted: [] }
      });

      for (let i = gap; i < n; i++) {
        let j = i;

        while (j >= gap && arr[j - gap] > arr[j]) {
          // 高亮比较的两个元素
          steps.push({
            step: ++stepNum, line: 0,
            description: `比较 arr[${j - gap}]=${arr[j - gap]} > arr[${j}]=${arr[j]}，交换`,
            variables: { j, gap, 'arr[j]': arr[j], 'arr[j-gap]': arr[j - gap] },
            data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [j, j - gap], swap: [], sorted: [] }
          });

          // 交换并动画
          [arr[j], arr[j - gap]] = [arr[j - gap], arr[j]];
          steps.push({
            step: ++stepNum, line: 0,
            description: `交换 arr[${j}] 和 arr[${j - gap}]`,
            variables: { j, gap },
            data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [], swap: [j, j - gap], sorted: [] }
          });

          j -= gap;
        }
      }

      gap = Math.floor(gap / 2);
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
