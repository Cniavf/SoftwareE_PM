// 线性查找算法模块
const LinearSearch = {
  id: 'linear-search',
  name: '线性查找',
  category: 'index',
  icon: '🔎',
  mode: 'batch',
  description: '从头到尾逐个比较，适用于无序表。时间复杂度: O(n)',

  controls: [
    { id: 'array', type: 'array-input', label: '数据表', default: [64, 34, 25, 12, 22, 11, 90], randomizable: true },
    { id: 'target', type: 'number-input', label: '查找值', default: 22, min: 0, max: 99 }
  ],

  generateSteps(input) {
    const arr = [...input.array];
    const target = input.target;
    const n = arr.length;
    const steps = [];
    let stepNum = 0;

    steps.push({
      step: ++stepNum, line: 0,
      description: `在数组中查找 ${target}`,
      variables: { '目标值': target, '数组长度': n },
      data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [], swap: [], sorted: [] }
    });

    for (let i = 0; i < n; i++) {
      steps.push({
        step: ++stepNum, line: 0,
        description: `检查 arr[${i}] = ${arr[i]}`,
        variables: { 'i': i, 'arr[i]': arr[i], '目标值': target },
        data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [i], compare: [i], swap: [], sorted: [] }
      });

      if (arr[i] === target) {
        steps.push({
          step: ++stepNum, line: 0,
          description: `找到目标！arr[${i}] = ${target}`,
          variables: { '位置': i, '比较次数': i + 1 },
          data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [i], compare: [], swap: [], sorted: [] }
        });
        return steps;
      }
    }

    steps.push({
      step: ++stepNum, line: 0,
      description: `未找到 ${target}`,
      variables: { '目标值': target, '比较次数': n },
      data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [], swap: [], sorted: [] }
    });

    return steps;
  }
};
