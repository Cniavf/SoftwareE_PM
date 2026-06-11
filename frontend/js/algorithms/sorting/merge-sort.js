// 归并排序算法模块
const MergeSort = {
  id: 'merge-sort',
  name: '归并排序',
  category: 'sorting',
  icon: '🔀',
  mode: 'batch',
  description: '分治法：递归分割数组，然后合并有序子数组。时间复杂度: O(n log n)',

  controls: [
    { id: 'array', type: 'array-input', label: '输入数组', default: [64, 34, 25, 12, 22, 11, 90], randomizable: true }
  ],

  generateSteps(input) {
    const arr = [...input.array];
    const n = arr.length;
    const steps = [];
    let stepNum = 0;
    const range = (s, e) => Array.from({ length: e - s + 1 }, (_, k) => s + k);

    steps.push({
      step: ++stepNum, line: 0,
      description: `初始数组 [${arr.join(', ')}]`,
      variables: { n },
      data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [], swap: [], sorted: [] }
    });

    function mergeSort(start, end) {
      if (start >= end) return;
      const mid = Math.floor((start + end) / 2);

      steps.push({
        step: ++stepNum, line: 0,
        description: `分割: [${start}..${mid}] 和 [${mid + 1}..${end}]`,
        variables: { start, mid, end },
        data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: range(start, end), compare: [], swap: [], sorted: [] }
      });

      mergeSort(start, mid);
      mergeSort(mid + 1, end);
      merge(start, mid, end);
    }

    function merge(start, mid, end) {
      const left = arr.slice(start, mid + 1);
      const right = arr.slice(mid + 1, end + 1);
      let i = 0, j = 0;

      steps.push({
        step: ++stepNum, line: 0,
        description: `合并 [${left.join(',')}] 和 [${right.join(',')}]`,
        variables: { start, mid, end },
        data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: range(start, end), compare: [], swap: [], sorted: [] }
      });

      while (i < left.length && j < right.length) {
        const srcA = start + i;
        const srcB = mid + 1 + j;
        const pos = start + i + j;
        const prevData = [...arr];

        if (left[i] <= right[j]) {
          arr[pos] = left[i];
          // 当左侧最后一个元素被放置，且右侧恰好还剩1个元素时，合并为一次交换操作
          if (i + 1 >= left.length && j == right.length - 1) {
            arr[pos + 1] = right[j];
            steps.push({
              step: ++stepNum, line: 0,
              description: `移动交换 ${left[i]} 和 ${right[j]}，${left[i]} → 位置 ${pos}，${right[j]} → 位置 ${pos + 1}`,
              variables: { i, j },
              data_structure: { type: 'array', name: 'arr', data: [...arr], prevData, highlights: range(start, end), compare: [srcA, srcB], swap: [pos, pos + 1], sorted: [] }
            });
            i++; j++;
            break;
          }
          steps.push({
            step: ++stepNum, line: 0,
            description: `${left[i]} ≤ ${right[j]}，${left[i]} 移到位置 ${pos}`,
            variables: { i, j },
            data_structure: { type: 'array', name: 'arr', data: [...arr], prevData, highlights: range(start, end), compare: [srcA, srcB], swap: [srcA, pos], sorted: [] }
          });
          i++;
        } else {
          arr[pos] = right[j];
          // 当右侧最后一个元素被放置，且左侧恰好还剩1个元素时，合并为一次交换操作
          if (j + 1 >= right.length && i == left.length - 1) {
            arr[pos + 1] = left[i];
            steps.push({
              step: ++stepNum, line: 0,
              description: `移动交换 ${right[j]} 和 ${left[i]}，${right[j]} → 位置 ${pos}，${left[i]} → 位置 ${pos + 1}`,
              variables: { i, j },
              data_structure: { type: 'array', name: 'arr', data: [...arr], prevData, highlights: range(start, end), compare: [srcA, srcB], swap: [pos, pos + 1], sorted: [] }
            });
            i++; j++;
            break;
          }
          steps.push({
            step: ++stepNum, line: 0,
            description: `${left[i]} > ${right[j]}，${right[j]} 移到位置 ${pos}`,
            variables: { i, j },
            data_structure: { type: 'array', name: 'arr', data: [...arr], prevData, highlights: range(start, end), compare: [srcA, srcB], swap: [srcB, pos], sorted: [] }
          });
          j++;
        }
      }

      while (i < left.length) {
        const srcA = start + i;
        const pos = start + i + j;
        const prevData = [...arr];
        arr[pos] = left[i];
        steps.push({
          step: ++stepNum, line: 0,
          description: `复制剩余 ${left[i]} 到位置 ${pos}`,
          variables: { pos },
          data_structure: { type: 'array', name: 'arr', data: [...arr], prevData, highlights: range(start, end), compare: [], swap: [srcA, pos], sorted: [] }
        });
        i++;
      }

      while (j < right.length) {
        const srcB = mid + 1 + j;
        const pos = start + i + j;
        const prevData = [...arr];
        arr[pos] = right[j];
        steps.push({
          step: ++stepNum, line: 0,
          description: `复制剩余 ${right[j]} 到位置 ${pos}`,
          variables: { pos },
          data_structure: { type: 'array', name: 'arr', data: [...arr], prevData, highlights: range(start, end), compare: [], swap: [srcB, pos], sorted: [] }
        });
        j++;
      }

      steps.push({
        step: ++stepNum, line: 0,
        description: `合并完成 [${arr.slice(start, end + 1).join(',')}]`,
        variables: { start, end },
        data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [], swap: [], sorted: range(start, end) }
      });
    }

    mergeSort(0, n - 1);

    steps.push({
      step: ++stepNum, line: 0,
      description: `排序完成！[${arr.join(', ')}]`,
      variables: {},
      data_structure: { type: 'array', name: 'arr', data: [...arr], highlights: [], compare: [], swap: [], sorted: Array.from({ length: n }, (_, k) => k) }
    });

    return steps;
  }
};
