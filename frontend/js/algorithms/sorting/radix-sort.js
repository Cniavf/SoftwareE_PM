// 基数排序算法模块
const RadixSort = {
  id: 'radix-sort',
  name: '基数排序',
  category: 'sorting',
  icon: '🔟',
  mode: 'batch',
  description: '按位从低位到高位依次排序，使用计数排序作为子程序。时间复杂度: O(d·n)',

  controls: [
    { id: 'array', type: 'array-input', label: '输入数组', default: [170, 45, 75, 90, 802, 24, 2, 66], randomizable: true }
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
    let exp = 1;

    while (Math.floor(max / exp) > 0) {
      steps.push({
        step: ++stepNum, line: 0,
        description: `按第 ${Math.log10(exp) + 1} 位排序 (位权 = ${exp})`,
        variables: { exp, '当前位': Math.log10(exp) + 1 },
        data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [], swap: [], sorted: [] }
      });

      // 计数排序
      const output = new Array(n);
      const count = new Array(10).fill(0);

      // 统计当前位的频率
      for (let i = 0; i < n; i++) {
        const digit = Math.floor(arr[i] / exp) % 10;
        count[digit]++;
      }

      // 累加
      for (let i = 1; i < 10; i++) {
        count[i] += count[i - 1];
      }

      // 构建输出
      for (let i = n - 1; i >= 0; i--) {
        const digit = Math.floor(arr[i] / exp) % 10;
        output[count[digit] - 1] = arr[i];
        count[digit]--;
      }

      for (let i = 0; i < n; i++) {
        arr[i] = output[i];
      }

      steps.push({
        step: ++stepNum, line: 0,
        description: `第 ${Math.log10(exp) + 1} 位排序完成: [${arr.join(', ')}]`,
        variables: { exp },
        data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [], swap: [], sorted: [] }
      });

      exp *= 10;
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
