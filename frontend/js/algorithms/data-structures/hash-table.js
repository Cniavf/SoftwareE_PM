// 哈希表数据结构模块
const HashTableDS = {
  id: 'hash-table',
  name: '哈希表',
  category: 'data-structures',
  icon: '#️⃣',
  mode: 'interactive',
  description: '基于哈希函数的键值存储。使用链地址法处理冲突。',

  state: { buckets: [], size: 7 },

  controls: [
    { id: 'key', type: 'text-input', label: '键(Key)', default: 'apple', placeholder: '输入键名' },
    { id: 'value', type: 'text-input', label: '值(Value)', default: '100', placeholder: '输入值' },
    {
      id: 'ops', type: 'operations', label: '操作',
      operations: [
        { id: 'insert', label: '📥 插入', primary: true },
        { id: 'search', label: '🔍 查找' },
        { id: 'delete', label: '🗑️ 删除' },
        { id: 'clear', label: '✖ 清空' }
      ]
    }
  ],

  initState() {
    this.state = { buckets: Array.from({ length: 7 }, () => []), size: 7 };
  },

  hash(key) {
    let h = 0;
    for (let i = 0; i < key.length; i++) {
      h = (h * 31 + key.charCodeAt(i)) % this.state.size;
    }
    return h;
  },

  executeOperation(opId, params) {
    const steps = [];
    let stepNum = 0;
    const { buckets, size } = this.state;
    const key = params.key || '';
    const value = params.value || '';

    if (!key) {
      steps.push({
        step: ++stepNum, line: 0,
        description: '请输入键',
        variables: {},
        data_structure: { type: 'hashtable', name: 'HashTable', buckets: buckets.map(b => [...b]), size, highlights: [] }
      });
      return steps;
    }

    const h = this.hash(key);

    switch (opId) {
      case 'insert': {
        steps.push({
          step: ++stepNum, line: 0,
          description: `计算 hash("${key}") = ${h}`,
          variables: { key, value, '哈希值': h },
          data_structure: { type: 'hashtable', name: 'HashTable', buckets: buckets.map(b => [...b]), size, highlights: [h] }
        });

        const existing = buckets[h].findIndex(e => e.key === key);
        if (existing !== -1) {
          buckets[h][existing].value = value;
          steps.push({
            step: ++stepNum, line: 0,
            description: `键 "${key}" 已存在，更新值为 "${value}"`,
            variables: { key, value },
            data_structure: { type: 'hashtable', name: 'HashTable', buckets: buckets.map(b => [...b]), size, highlights: [h] }
          });
        } else {
          buckets[h].push({ key, value });
          steps.push({
            step: ++stepNum, line: 0,
            description: `插入 ("${key}", "${value}") 到桶 ${h}`,
            variables: { key, value, '桶索引': h, '链长度': buckets[h].length },
            data_structure: { type: 'hashtable', name: 'HashTable', buckets: buckets.map(b => [...b]), size, highlights: [h] }
          });
        }

        steps.push({
          step: ++stepNum, line: 0,
          description: `插入完成`,
          variables: { '总元素数': buckets.reduce((s, b) => s + b.length, 0) },
          data_structure: { type: 'hashtable', name: 'HashTable', buckets: buckets.map(b => [...b]), size, highlights: [] }
        });
        break;
      }

      case 'search': {
        steps.push({
          step: ++stepNum, line: 0,
          description: `计算 hash("${key}") = ${h}，查找桶 ${h}`,
          variables: { key, '哈希值': h },
          data_structure: { type: 'hashtable', name: 'HashTable', buckets: buckets.map(b => [...b]), size, highlights: [h] }
        });

        const entry = buckets[h].find(e => e.key === key);
        if (entry) {
          steps.push({
            step: ++stepNum, line: 0,
            description: `找到: ("${key}", "${entry.value}")`,
            variables: { key, '值': entry.value },
            data_structure: { type: 'hashtable', name: 'HashTable', buckets: buckets.map(b => [...b]), size, highlights: [h] }
          });
        } else {
          steps.push({
            step: ++stepNum, line: 0,
            description: `未找到键 "${key}"`,
            variables: { key },
            data_structure: { type: 'hashtable', name: 'HashTable', buckets: buckets.map(b => [...b]), size, highlights: [] }
          });
        }
        break;
      }

      case 'delete': {
        steps.push({
          step: ++stepNum, line: 0,
          description: `计算 hash("${key}") = ${h}，定位桶 ${h}`,
          variables: { key, '哈希值': h },
          data_structure: { type: 'hashtable', name: 'HashTable', buckets: buckets.map(b => [...b]), size, highlights: [h] }
        });

        const idx = buckets[h].findIndex(e => e.key === key);
        if (idx !== -1) {
          buckets[h].splice(idx, 1);
          steps.push({
            step: ++stepNum, line: 0,
            description: `删除键 "${key}"`,
            variables: { key },
            data_structure: { type: 'hashtable', name: 'HashTable', buckets: buckets.map(b => [...b]), size, highlights: [h] }
          });
        } else {
          steps.push({
            step: ++stepNum, line: 0,
            description: `未找到键 "${key}"`,
            variables: { key },
            data_structure: { type: 'hashtable', name: 'HashTable', buckets: buckets.map(b => [...b]), size, highlights: [] }
          });
        }
        break;
      }

      case 'clear': {
        this.state = { buckets: Array.from({ length: 7 }, () => []), size: 7 };
        steps.push({
          step: ++stepNum, line: 0,
          description: '哈希表已清空',
          variables: {},
          data_structure: { type: 'hashtable', name: 'HashTable', buckets: this.state.buckets, size: 7, highlights: [] }
        });
        break;
      }
    }

    return steps;
  }
};
