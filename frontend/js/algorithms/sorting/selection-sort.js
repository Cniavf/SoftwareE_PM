// 选择排序算法模块
const SelectionSort = {
  id: 'selection-sort',
  name: '选择排序',
  category: 'sorting',
  icon: '👆',
  mode: 'batch',
  description: '每次从未排序部分选择最小元素，放到已排序部分的末尾。时间复杂度: O(n²)',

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

    for (let i = 0; i < n - 1; i++) {
      let minIdx = i;

      steps.push({
        step: ++stepNum, line: 0,
        description: `在未排序部分查找最小值，当前最小值 arr[${minIdx}]=${arr[minIdx]}`,
        variables: { i, minIdx, 'arr[minIdx]': arr[minIdx] },
        data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [], swap: [], sorted: [...sorted] }
      });

      for (let j = i + 1; j < n; j++) {
        steps.push({
          step: ++stepNum, line: 0,
          description: `比较 arr[${j}]=${arr[j]} 和当前最小值 arr[${minIdx}]=${arr[minIdx]}`,
          variables: { i, j, minIdx },
          data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [j, minIdx], swap: [], sorted: [...sorted] }
        });

        if (arr[j] < arr[minIdx]) {
          minIdx = j;
          steps.push({
            step: ++stepNum, line: 0,
            description: `更新最小值索引为 ${minIdx}，值为 ${arr[minIdx]}`,
            variables: { i, minIdx, 'arr[minIdx]': arr[minIdx] },
            data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [], swap: [], sorted: [...sorted] }
          });
        }
      }

      if (minIdx !== i) {
        [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
        steps.push({
          step: ++stepNum, line: 0,
          description: `交换 arr[${i}] 和 arr[${minIdx}]`,
          variables: { i, minIdx },
          data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [], swap: [i, minIdx], sorted: [...sorted] }
        });
      }

      sorted.push(i);
      steps.push({
        step: ++stepNum, line: 0,
        description: `第 ${i + 1} 轮结束，arr[${i}]=${arr[i]} 已就位`,
        variables: { i },
        data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [], swap: [], sorted: [...sorted] }
      });
    }

    sorted.push(n - 1);
    steps.push({
      step: ++stepNum, line: 0,
      description: `排序完成！[${arr.join(', ')}]`,
      variables: {},
      data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [], swap: [], sorted: [...sorted] }
    });

    return steps;
  }
};
