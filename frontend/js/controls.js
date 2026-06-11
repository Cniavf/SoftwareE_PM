// Controls Builder - generates UI controls for algorithm inputs
const ControlsBuilder = (() => {
  let currentControls = {};
  let onRunCallback = null;
  let onOperationCallback = null;

  function setCallbacks(onRun, onOperation) {
    onRunCallback = onRun;
    onOperationCallback = onOperation;
  }

  function render(algorithm, container) {
    container.innerHTML = '';
    currentControls = {};

    if (!algorithm || !algorithm.controls) return;

    // Description
    if (algorithm.description) {
      const desc = document.createElement('div');
      desc.className = 'algo-description';
      desc.textContent = algorithm.description;
      container.appendChild(desc);
    }

    // Controls
    const controlsDiv = document.createElement('div');
    controlsDiv.className = 'controls-grid';
    container.appendChild(controlsDiv);

    algorithm.controls.forEach(ctrl => {
      const group = createControl(ctrl, algorithm);
      if (group) controlsDiv.appendChild(group);
    });

    // Action buttons
    const actionsDiv = document.createElement('div');
    actionsDiv.className = 'actions-row';
    container.appendChild(actionsDiv);

    if (algorithm.mode === 'batch') {
      const runBtn = document.createElement('button');
      runBtn.className = 'btn btn-primary btn-run';
      runBtn.textContent = '▶ 运行';
      runBtn.addEventListener('click', () => {
        if (onRunCallback) onRunCallback(collectValues());
      });
      actionsDiv.appendChild(runBtn);
    }
  }

  function createControl(ctrl, algorithm) {
    const group = document.createElement('div');
    group.className = 'control-group';

    const label = document.createElement('label');
    label.textContent = ctrl.label || ctrl.id;
    group.appendChild(label);

    let input;

    switch (ctrl.type) {
      case 'array-input':
        input = document.createElement('input');
        input.type = 'text';
        input.placeholder = '用逗号分隔，如: 64,34,25,12,22,11,90';
        input.value = (ctrl.default || []).join(',');
        input.dataset.controlId = ctrl.id;
        input.dataset.controlType = 'array';
        group.appendChild(input);

        if (ctrl.randomizable !== false) {
          const randBtn = document.createElement('button');
          randBtn.className = 'btn btn-secondary btn-sm';
          randBtn.textContent = '🎲 随机';
          randBtn.addEventListener('click', () => {
            const arr = Array.from({ length: 8 }, () => Math.floor(Math.random() * 90) + 10);
            input.value = arr.join(',');
          });
          group.appendChild(randBtn);
        }
        break;

      case 'number-input':
        input = document.createElement('input');
        input.type = 'number';
        input.value = ctrl.default || 0;
        input.min = ctrl.min;
        input.max = ctrl.max;
        input.dataset.controlId = ctrl.id;
        input.dataset.controlType = 'number';
        group.appendChild(input);
        break;

      case 'text-input':
        input = document.createElement('input');
        input.type = 'text';
        input.value = ctrl.default || '';
        input.placeholder = ctrl.placeholder || '';
        input.dataset.controlId = ctrl.id;
        input.dataset.controlType = 'text';
        group.appendChild(input);
        break;

      case 'select':
        input = document.createElement('select');
        input.dataset.controlId = ctrl.id;
        input.dataset.controlType = 'select';
        (ctrl.options || []).forEach(opt => {
          const option = document.createElement('option');
          option.value = opt.value;
          option.textContent = opt.label;
          if (opt.value === ctrl.default) option.selected = true;
          input.appendChild(option);
        });
        group.appendChild(input);
        break;

      case 'textarea':
        input = document.createElement('textarea');
        input.rows = ctrl.rows || 4;
        input.value = ctrl.default || '';
        input.placeholder = ctrl.placeholder || '';
        input.dataset.controlId = ctrl.id;
        input.dataset.controlType = 'textarea';
        group.appendChild(input);
        break;

      case 'operations':
        const opsDiv = document.createElement('div');
        opsDiv.className = 'operations-grid';
        (ctrl.operations || []).forEach(op => {
          const btn = document.createElement('button');
          btn.className = `btn ${op.primary ? 'btn-primary' : 'btn-secondary'} btn-op`;
          btn.textContent = op.label;
          btn.addEventListener('click', () => {
            if (onOperationCallback) {
              const params = collectValues();
              onOperationCallback(op.id, params);
            }
          });
          opsDiv.appendChild(btn);
        });
        group.appendChild(opsDiv);
        return group; // return early, no single input

      default:
        return null;
    }

    currentControls[ctrl.id] = { element: input, type: ctrl.type };
    return group;
  }

  function collectValues() {
    const values = {};
    Object.entries(currentControls).forEach(([id, { element, type }]) => {
      if (type === 'array-input') {
        values[id] = element.value.split(',').map(s => parseFloat(s.trim())).filter(n => !isNaN(n));
      } else if (type === 'number-input') {
        values[id] = parseFloat(element.value) || 0;
      } else if (type === 'select') {
        values[id] = element.value;
      } else if (type === 'textarea' || type === 'text-input') {
        values[id] = element.value;
      }
    });
    return values;
  }

  return { render, setCallbacks, collectValues };
})();
