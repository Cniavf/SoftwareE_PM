// Main Application Controller
(function () {
  let visualizer = null;
  let player = null;
  let currentAlgorithm = null;

  // Algorithm registry
  const ALGORITHMS = {};

  function register(algo) {
    ALGORITHMS[algo.id] = algo;
  }

  // Get algorithm ID from URL
  function getAlgorithmId() {
    const params = new URLSearchParams(window.location.search);
    return params.get('id');
  }

  // Initialize algorithm
  function initAlgorithm() {
    const algoId = getAlgorithmId();
    if (!algoId || !ALGORITHMS[algoId]) {
      document.getElementById('algo-controls').innerHTML = '<div class="placeholder-text">未找到算法: ' + (algoId || '未知') + '</div>';
      return;
    }

    currentAlgorithm = ALGORITHMS[algoId];
    document.title = `AlgoViz - ${currentAlgorithm.name}`;
    document.getElementById('algo-title').textContent = `${currentAlgorithm.icon} ${currentAlgorithm.name}`;

    // Initialize state for interactive algorithms
    if (currentAlgorithm.mode === 'interactive' && currentAlgorithm.initState) {
      currentAlgorithm.initState();
    }

    // Render controls
    const controlsContainer = document.getElementById('algo-controls');
    ControlsBuilder.render(currentAlgorithm, controlsContainer);

    // Set callbacks
    ControlsBuilder.setCallbacks(runAlgorithm, executeOperation);

    // Update description
    document.getElementById('description-bar').innerHTML = `<span>${currentAlgorithm.description}</span>`;
  }

  // Run batch algorithm
  function runAlgorithm(values) {
    if (!currentAlgorithm || currentAlgorithm.mode !== 'batch') return;

    try {
      const steps = currentAlgorithm.generateSteps(values);
      if (steps && steps.length > 0) {
        player.load(steps);
        document.getElementById('btn-play').textContent = '▶';
        document.getElementById('step-slider').max = steps.length - 1;
        // 更新AI聊天上下文
        if (typeof AIChat !== 'undefined') {
          AIChat.setContext(currentAlgorithm.name, steps[0], steps);
        }
      }
    } catch (err) {
      showError('算法执行出错: ' + err.message);
      console.error(err);
    }
  }

  // Execute interactive operation
  function executeOperation(opId, params) {
    if (!currentAlgorithm || currentAlgorithm.mode !== 'interactive') return;

    try {
      const steps = currentAlgorithm.executeOperation(opId, params);
      if (steps && steps.length > 0) {
        player.appendSteps(steps);
        // 跳到最新步骤并更新UI
        player.last();
        document.getElementById('step-slider').max = player.steps.length - 1;
        document.getElementById('step-slider').value = player.currentIndex;
        // 更新AI聊天上下文
        if (typeof AIChat !== 'undefined') {
          const lastStep = steps[steps.length - 1];
          AIChat.setContext(currentAlgorithm.name, lastStep, player.steps);
        }
      }
    } catch (err) {
      showError('操作执行出错: ' + err.message);
      console.error(err);
    }
  }

  // Initialize visualizer
  function initVisualizer() {
    visualizer = new AlgoVisualizer('#viz-canvas');
  }

  // Initialize player
  function initPlayer() {
    player = new AnimationPlayer();

    player.onStepChange = (step, index, total) => {
      if (step) {
        visualizer.render(step);
        updateDescription(step);
        updateVariables(step.variables);
        // 更新AI聊天上下文
        if (typeof AIChat !== 'undefined') {
          AIChat.setContext(currentAlgorithm ? currentAlgorithm.name : '', step, player.steps);
        }
      }
      updateStepInfo(index, total);
      updateSlider(index, total);
    };

    document.getElementById('btn-play').addEventListener('click', () => {
      const playing = player.togglePlay();
      document.getElementById('btn-play').textContent = playing ? '⏸' : '▶';
    });
    document.getElementById('btn-next').addEventListener('click', () => player.next());
    document.getElementById('btn-prev').addEventListener('click', () => player.prev());
    document.getElementById('btn-first').addEventListener('click', () => player.first());
    document.getElementById('btn-last').addEventListener('click', () => player.last());
    document.getElementById('btn-reset').addEventListener('click', () => {
      player.stop();
      visualizer.clear();
      document.getElementById('btn-play').textContent = '▶';
      document.getElementById('var-tbody').innerHTML = '';
      document.getElementById('description-bar').innerHTML = `<span>${currentAlgorithm ? currentAlgorithm.description : ''}</span>`;
      document.getElementById('step-info').textContent = '0 / 0';
      document.getElementById('step-slider').value = 0;
      document.getElementById('step-slider').max = 0;

      // Re-init interactive algorithms
      if (currentAlgorithm && currentAlgorithm.mode === 'interactive' && currentAlgorithm.initState) {
        currentAlgorithm.initState();
      }
    });

    const slider = document.getElementById('step-slider');
    slider.addEventListener('input', () => player.goTo(parseInt(slider.value)));

    document.getElementById('speed-select').addEventListener('change', (e) => {
      player.setSpeed(parseInt(e.target.value));
    });
  }

  function updateDescription(step) {
    const bar = document.getElementById('description-bar');
    bar.innerHTML = `<span>${step.description}</span>`;
  }

  function updateVariables(vars) {
    const tbody = document.getElementById('var-tbody');
    tbody.innerHTML = '';
    if (!vars) return;
    Object.entries(vars).forEach(([name, value]) => {
      const tr = document.createElement('tr');
      const displayVal = typeof value === 'object' ? JSON.stringify(value) : String(value);
      tr.innerHTML = `<td class="var-name">${name}</td><td class="var-value">${displayVal}</td>`;
      tbody.appendChild(tr);
    });
  }

  function updateStepInfo(index, total) {
    document.getElementById('step-info').textContent =
      total > 0 ? (index + 1) + ' / ' + total : '0 / 0';
  }

  function updateSlider(index, total) {
    const slider = document.getElementById('step-slider');
    slider.max = Math.max(total - 1, 0);
    slider.value = index;
  }

  function showError(msg) {
    const toast = document.createElement('div');
    toast.className = 'error-toast';
    toast.textContent = msg;
    toast.addEventListener('click', () => toast.remove());
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 5000);
  }

  // Register all algorithms
  function registerAll() {
    // 基础
    if (typeof StackArray !== 'undefined') register(StackArray);
    if (typeof StackLinked !== 'undefined') register(StackLinked);
    if (typeof QueueArray !== 'undefined') register(QueueArray);
    if (typeof QueueLinked !== 'undefined') register(QueueLinked);

    // 排序
    if (typeof BubbleSort !== 'undefined') register(BubbleSort);
    if (typeof SelectionSort !== 'undefined') register(SelectionSort);
    if (typeof InsertionSort !== 'undefined') register(InsertionSort);
    if (typeof ShellSort !== 'undefined') register(ShellSort);
    if (typeof MergeSort !== 'undefined') register(MergeSort);
    if (typeof QuickSort !== 'undefined') register(QuickSort);
    if (typeof BucketSort !== 'undefined') register(BucketSort);
    if (typeof CountingSort !== 'undefined') register(CountingSort);
    if (typeof RadixSort !== 'undefined') register(RadixSort);
    if (typeof HeapSort !== 'undefined') register(HeapSort);

    // 图算法
    if (typeof UnionFind !== 'undefined') register(UnionFind);
    if (typeof BFS !== 'undefined') register(BFS);
    if (typeof DFS !== 'undefined') register(DFS);
    if (typeof Dijkstra !== 'undefined') register(Dijkstra);
    if (typeof Prim !== 'undefined') register(Prim);
    if (typeof Floyd !== 'undefined') register(Floyd);
    if (typeof Kruskal !== 'undefined') register(Kruskal);

    // 索引
    if (typeof LinearSearch !== 'undefined') register(LinearSearch);
    if (typeof BinarySearch !== 'undefined') register(BinarySearch);
    if (typeof BST !== 'undefined') register(BST);
    if (typeof AVLTree !== 'undefined') register(AVLTree);
    if (typeof RedBlackTree !== 'undefined') register(RedBlackTree);
    if (typeof BTree !== 'undefined') register(BTree);
    if (typeof BPlusTree !== 'undefined') register(BPlusTree);
  }

  // Initialize
  document.addEventListener('DOMContentLoaded', () => {
    registerAll();
    initVisualizer();
    initPlayer();
    initAlgorithm();
  });
})();
