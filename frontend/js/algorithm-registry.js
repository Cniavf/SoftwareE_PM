// Algorithm Registry - manages all algorithm modules
const AlgorithmRegistry = (() => {
  const algorithms = {};
  const categories = {
    sorting: { name: '排序算法', icon: '📊', algorithms: [] },
    'data-structures': { name: '数据结构', icon: '🏗️', algorithms: [] },
    graph: { name: '图算法', icon: '🕸️', algorithms: [] }
  };

  function register(algo) {
    if (!algo.id || !algo.name || !algo.category || !algo.generateSteps) {
      console.error('Invalid algorithm module:', algo);
      return;
    }
    algorithms[algo.id] = algo;
    if (categories[algo.category]) {
      categories[algo.category].algorithms.push(algo.id);
    }
  }

  function get(id) {
    return algorithms[id] || null;
  }

  function getAll() {
    return Object.values(algorithms);
  }

  function getByCategory(category) {
    const cat = categories[category];
    if (!cat) return [];
    return cat.algorithms.map(id => algorithms[id]).filter(Boolean);
  }

  function getCategories() {
    return Object.entries(categories).map(([key, val]) => ({
      id: key,
      name: val.name,
      icon: val.icon,
      count: val.algorithms.length
    }));
  }

  return { register, get, getAll, getByCategory, getCategories };
})();
