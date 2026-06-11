// 计数排序算法模块
const CountingSort = {
  id: 'counting-sort',
  name: '计数排序',
  category: 'sorting',
  icon: '🔢',
  mode: 'batch',
  description: '统计每个元素出现次数，适用于范围不大的非负整数排序。时间复杂度: O(n+k)',

  controls: [
    { id: 'array', type: 'array-input', label: '输入数组', default: [4, 2, 2, 8, 3, 3, 1], randomizable: true }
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

    const max = Math.max(...arr);
    const count = new Array(max + 1).fill(0);

    // 统计频率
    steps.push({
      step: ++stepNum, line: 0,
      description: `创建计数数组，范围 [0, ${max}]`,
      variables: { max },
      data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [], swap: [], sorted: [] }
    });

    for (let i = 0; i < n; i++) {
      count[arr[i]]++;
      steps.push({
        step: ++stepNum, line: 0,
        description: `统计 ${arr[i]}，计数[${arr[i]}] = ${count[arr[i]]}`,
        variables: { '元素': arr[i], '计数': count[arr[i]] },
        data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [], swap: [], sorted: [] }
      });
    }

    // 累加计数
    for (let i = 1; i <= max; i++) {
      count[i] += count[i - 1];
    }

    steps.push({
      step: ++stepNum, line: 0,
      description: `累加计数完成: [${count.join(', ')}]`,
      variables: { '计数数组': count.join(', ') },
      data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [], swap: [], sorted: [] }
    });

    // 构建输出数组
    const output = new Array(n);
    for (let i = n - 1; i >= 0; i--) {
      output[count[arr[i]] - 1] = arr[i];
      count[arr[i]]--;
    }

    for (let i = 0; i < n; i++) {
      arr[i] = output[i];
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
