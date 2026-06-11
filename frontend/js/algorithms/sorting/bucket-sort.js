// 桶排序算法模块
const BucketSort = {
  id: 'bucket-sort',
  name: '桶排序',
  category: 'sorting',
  icon: '🪣',
  mode: 'batch',
  description: '将元素分配到不同的桶中，分别排序后合并。适用于均匀分布的数据。',

  controls: [
    { id: 'array', type: 'array-input', label: '输入数组', default: [29, 25, 3, 49, 9, 37, 21, 43], randomizable: true }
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
    const min = Math.min(...arr);
    const bucketCount = Math.ceil(Math.sqrt(n));
    const bucketSize = Math.ceil((max - min + 1) / bucketCount);

    const buckets = Array.from({ length: bucketCount }, () => []);

    // 分配到桶
    steps.push({
      step: ++stepNum, line: 0,
      description: `创建 ${bucketCount} 个桶，桶大小 = ${bucketSize}`,
      variables: { bucketCount, bucketSize, min, max },
      data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [], swap: [], sorted: [] }
    });

    for (let i = 0; i < n; i++) {
      const bucketIdx = Math.min(Math.floor((arr[i] - min) / bucketSize), bucketCount - 1);
      buckets[bucketIdx].push(arr[i]);

      steps.push({
        step: ++stepNum, line: 0,
        description: `将 ${arr[i]} 放入桶 ${bucketIdx}`,
        variables: { '元素': arr[i], '桶索引': bucketIdx },
        data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [], swap: [], sorted: [] }
      });
    }

    // 对每个桶排序并合并
    let idx = 0;
    for (let i = 0; i < bucketCount; i++) {
      if (buckets[i].length === 0) continue;

      buckets[i].sort((a, b) => a - b);

      steps.push({
        step: ++stepNum, line: 0,
        description: `桶 ${i} 排序: [${buckets[i].join(', ')}]`,
        variables: { '桶索引': i, '桶内容': buckets[i].join(', ') },
        data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [], swap: [], sorted: [] }
      });

      for (const val of buckets[i]) {
        arr[idx++] = val;
      }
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
