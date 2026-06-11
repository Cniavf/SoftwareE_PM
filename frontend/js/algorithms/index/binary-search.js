// 二分查找算法模块
const BinarySearch = {
  id: 'binary-search',
  name: '二分查找',
  category: 'index',
  icon: '🎯',
  mode: 'batch',
  description: '在有序表中折半查找，每次排除一半元素。时间复杂度: O(log n)',

  controls: [
    { id: 'array', type: 'array-input', label: '有序表（升序）', default: [11, 12, 22, 25, 34, 64, 90], randomizable: true },
    { id: 'target', type: 'number-input', label: '查找值', default: 25, min: 0, max: 99 }
  ],

  generateSteps(input) {
    const arr = [...input.array].sort((a, b) => a - b); // 确保有序
    const target = input.target;
    const n = arr.length;
    const steps = [];
    let stepNum = 0;

    steps.push({
      step: ++stepNum, line: 0,
      description: `在有序数组中查找 ${target}`,
      variables: { '目标值': target, '数组长度': n },
      data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [], swap: [], sorted: [] }
    });

    let low = 0, high = n - 1;

    while (low <= high) {
      const mid = Math.floor((low + high) / 2);

      steps.push({
        step: ++stepNum, line: 0,
        description: `查找范围 [${low}, ${high}]，中间位置 mid=${mid}，arr[${mid}]=${arr[mid]}`,
        variables: { low, high, mid, 'arr[mid]': arr[mid] },
        data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [mid], compare: [low, high], swap: [], sorted: [] }
      });

      if (arr[mid] === target) {
        steps.push({
          step: ++stepNum, line: 0,
          description: `找到目标！arr[${mid}] = ${target}`,
          variables: { '位置': mid, '比较次数': stepNum - 1 },
          data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [mid], compare: [], swap: [], sorted: [] }
        });
        return steps;
      } else if (arr[mid] < target) {
        steps.push({
          step: ++stepNum, line: 0,
          description: `${arr[mid]} < ${target}，在右半部分查找`,
          variables: { 'arr[mid]': arr[mid], '目标值': target },
          data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [], swap: [], sorted: [] }
        });
        low = mid + 1;
      } else {
        steps.push({
          step: ++stepNum, line: 0,
          description: `${arr[mid]} > ${target}，在左半部分查找`,
          variables: { 'arr[mid]': arr[mid], '目标值': target },
          data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [], swap: [], sorted: [] }
        });
        high = mid - 1;
      }
    }

    steps.push({
      step: ++stepNum, line: 0,
      description: `未找到 ${target}`,
      variables: { '目标值': target },
      data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [], swap: [], sorted: [] }
    });

    return steps;
  }
};
