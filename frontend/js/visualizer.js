class AlgoVisualizer {
  constructor(svgSelector) {
    this.svg = d3.select(svgSelector);
    this.width = 800;
    this.height = 500;
    this.margin = { top: 60, right: 40, bottom: 40, left: 40 };
    this.svg.attr("viewBox", `0 0 ${this.width} ${this.height}`);
    this.transitionDuration = 300;
    this.swapDuration = 400;
    this.currentStep = null;
    this._lastRenderedDS = null;
    this._isAnimating = false;
  }

  clear() {
    this.svg.selectAll("*").remove();
    this._lastRenderedDS = null;
  }

  render(step) {
    if (!step || !step.data_structure) return;
    if (this._isAnimating) return; // skip if swap animation in progress

    this.currentStep = step;
    const ds = step.data_structure;
    const type = ds.type || "array";

    // For array type with swap, animate instead of clear+redraw
    if ((type === "array" || type === "sorted_array") && (ds.swap || []).length === 2) {
      this._animateSwap(ds, step.variables);
      return;
    }

    // For heap-sort with swap, animate
    if (type === "heap-sort" && (ds.swap || []).length === 2) {
      this._animateHeapSortSwap(ds, step.variables);
      return;
    }

    this.clear();
    switch (type) {
      case "array":
      case "sorted_array":
        this.renderArray(ds, step.variables); break;
      case "stack":
        this.renderStack(ds); break;
      case "queue":
        this.renderQueue(ds); break;
      case "linkedlist":
        this.renderLinkedList(ds); break;
      case "tree":
      case "bst":
        this.renderTree(ds); break;
      case "heap":
        this.renderHeap(ds); break;
      case "heap-sort":
        this.renderHeapSort(ds); break;
      case "graph":
        this.renderGraph(ds); break;
      case "hashtable":
        this.renderHashTable(ds); break;
      default:
        this.renderArray(ds, step.variables);
    }
  }

  // Animate heap-sort swap: table cells and tree nodes slide to each other's positions
  _animateHeapSortSwap(ds, variables) {
    const swap = ds.swap;
    const [idxA, idxB] = swap;
    const oldDS = this._lastRenderedDS;
    if (!oldDS) {
      this.clear();
      this.renderHeapSort(ds);
      return;
    }

    this._isAnimating = true;
    const duration = this.swapDuration;
    const n = ds.data.length;
    const cellW = Math.min(60, (this.width - 60) / n);
    const tableX = (this.width - n * cellW) / 2;
    const tableY = 10;
    const cellH = 36;
    const dx = (idxB - idxA) * cellW;

    // 给元素添加 data-idx 标记以便精确查找
    const tableGroup = this.svg.select("g");

    // 给数值行的 rect 和 text 打标
    tableGroup.selectAll("rect").each(function () {
      const el = d3.select(this);
      const y = +el.attr("y");
      const x = +el.attr("x");
      if (y === tableY + 5 + cellH / 2) {
        const idx = Math.round((x - tableX) / cellW);
        el.attr("data-idx", idx).attr("data-role", "val-rect");
      }
    });
    tableGroup.selectAll("text").each(function () {
      const el = d3.select(this);
      const x = +el.attr("x");
      const y = +el.attr("y");
      if (Math.abs(y - (tableY + 5 + cellH * 3 / 4 + 1)) < 3 && x >= tableX && x <= tableX + n * cellW) {
        const idx = Math.round(((x - cellW / 2) - tableX) / cellW);
        el.attr("data-idx", idx).attr("data-role", "val-text");
      }
    });

    // 给树节点打标
    const treeTop = tableY + cellH + 40;
    const levels = Math.ceil(Math.log2(n + 1));
    const levelH = Math.min(70, (this.height - treeTop - 40) / Math.max(levels, 1));
    function nodePos(i) {
      const level = Math.floor(Math.log2(i + 1));
      const posInLevel = i - (Math.pow(2, level) - 1);
      const nodesInLevel = Math.pow(2, level);
      const spacing = (800 - 80) / (nodesInLevel + 1);
      return { x: 40 + spacing * (posInLevel + 1), y: treeTop + level * levelH };
    }
    const pA = nodePos(idxA), pB = nodePos(idxB);

    tableGroup.selectAll("circle").each(function () {
      const el = d3.select(this);
      const cx = +el.attr("cx"), cy = +el.attr("cy");
      for (let i = 0; i < n; i++) {
        const p = nodePos(i);
        if (Math.abs(cx - p.x) < 1 && Math.abs(cy - p.y) < 1) {
          el.attr("data-idx", i).attr("data-role", "tree-circle");
          break;
        }
      }
    });
    tableGroup.selectAll("text").each(function () {
      const el = d3.select(this);
      if (el.attr("data-role")) return; // 已标记
      const x = +el.attr("x"), y = +el.attr("y");
      for (let i = 0; i < n; i++) {
        const p = nodePos(i);
        if (Math.abs(x - p.x) < 1 && Math.abs(y - (p.y + 2)) < 3) {
          el.attr("data-idx", i).attr("data-role", "tree-text");
          break;
        }
      }
    });

    // 高亮
    tableGroup.selectAll('[data-idx="' + idxA + '"],[data-idx="' + idxB + '"]')
      .filter('[data-role="val-rect"],[data-role="tree-circle"]')
      .attr("fill", "#fd79a8").attr("stroke", "#fff").attr("stroke-width", 2);

    // 平移动画
    const selA = tableGroup.selectAll('[data-idx="' + idxA + '"]');
    const selB = tableGroup.selectAll('[data-idx="' + idxB + '"]');

    selA.transition().duration(duration).attr("transform", `translate(${dx}, 0)`);
    selB.transition().duration(duration).attr("transform", `translate(${-dx}, 0)`);

    // 动画结束后重绘
    selB.transition().duration(duration).on("end", () => {
      this._isAnimating = false;
      this._lastRenderedDS = ds;
      this.clear();
      this.renderHeapSort(ds);
    });
    // 兜底：如果 end 事件没触发
    setTimeout(() => {
      if (this._isAnimating) {
        this._isAnimating = false;
        this._lastRenderedDS = ds;
        this.clear();
        this.renderHeapSort(ds);
      }
    }, duration + 100);
  }

  // Animate swap without clearing — operate on existing DOM elements
  _animateSwap(ds, variables) {
    const swap = ds.swap;
    const [idxA, idxB] = swap;
    const newData = ds.data || [];
    const prevData = ds.prevData || null;
    const oldDS = this._lastRenderedDS;
    if (!oldDS) {
      this.clear();
      this.renderArray(ds, variables);
      return;
    }

    const oldData = oldDS.data || [];
    if (oldData.length !== newData.length) {
      this.clear();
      this.renderArray(ds, variables);
      return;
    }

    this._isAnimating = true;

    const x = d3.scaleBand()
      .domain(newData.map((_, i) => i))
      .range([this.margin.left, this.width - this.margin.right])
      .padding(0.15);
    const dx = x(idxB) - x(idxA);
    const duration = this.swapDuration;

    const mainG = this.svg.select("g.bars-group");
    const barGroups = mainG.selectAll("g.bar");

    const groupA = barGroups.filter((_, i) => i === idxA);
    const groupB = barGroups.filter((_, i) => i === idxB);

    // Determine if this is a real swap or a placement (merge sort)
    // Real swap: both positions exchange values. Placement: only one position changes.
    const isRealSwap = prevData ? (prevData[idxA] === newData[idxB] && prevData[idxB] === newData[idxA]) : true;

    // Highlight swap bars
    groupA.select("rect").attr("fill", "#fd79a8").attr("stroke", "#fff").attr("stroke-width", 2);
    groupB.select("rect").attr("fill", "#fd79a8").attr("stroke", "#fff").attr("stroke-width", 2);

    if (isRealSwap) {
      // True swap: both bars move to each other's positions
      groupA.transition().duration(duration)
        .attr("transform", `translate(${dx}, 0)`);
      groupB.transition().duration(duration)
        .attr("transform", `translate(${-dx}, 0)`)
        .on("end", () => {
          this._isAnimating = false;
          this._lastRenderedDS = ds;
          this._updateBarsAfterSwap(ds, variables, idxA, idxB);
        });
    } else {
      // Placement: only source bar moves to destination
      const src = idxA;
      const dst = idxB;
      const groupSrc = barGroups.filter((_, i) => i === src);
      groupSrc.transition().duration(duration)
        .attr("transform", `translate(${dx}, 0)`)
        .on("end", () => {
          this._isAnimating = false;
          this._lastRenderedDS = ds;
          this._updateBarsAfterSwap(ds, variables, idxA, idxB);
        });
    }
  }

  // After swap animation, update bars to reflect final data without clearing
  _updateBarsAfterSwap(ds, variables, idxA, idxB) {
    const data = ds.data || [];
    const prevData = ds.prevData || null;
    const highlights = ds.highlights || [];
    const compare = ds.compare || [];
    const sorted = ds.sorted || [];
    const maxVal = Math.max(...data.map(v => Math.abs(v)), 1);
    const barScale = d3.scaleLinear()
      .domain([0, maxVal])
      .range([0, this.height - this.margin.top - this.margin.bottom - 40]);
    const x = d3.scaleBand()
      .domain(data.map((_, i) => i))
      .range([this.margin.left, this.width - this.margin.right])
      .padding(0.15);

    const mainG = this.svg.select("g.bars-group");
    const barGroups = mainG.selectAll("g.bar");

    // Remove all pointer labels and redraw them
    mainG.selectAll("g.pointer-label").remove();
    this._drawPointers(mainG, variables, data.length, x);

    // For swapped indices, use prevData to get the correct swapped values
    const swapValues = {};
    if (prevData) {
      swapValues[idxA] = prevData[idxB];
      swapValues[idxB] = prevData[idxA];
    }

    // Update each bar to final state
    const self = this;
    barGroups.each(function (d, i) {
      const g = d3.select(this);
      g.attr("transform", "translate(0,0)");
      const val = (swapValues[i] !== undefined) ? swapValues[i] : data[i];
      g.select("rect")
        .attr("x", x(i))
        .attr("y", self.height - self.margin.bottom - barScale(Math.abs(val)))
        .attr("height", barScale(Math.abs(val)))
        .attr("fill", () => {
          if (sorted.includes(i)) return "#55efc4";
          if (highlights.includes(i)) return "#a29bfe";
          if (compare.includes(i)) return "#74b9ff";
          return "#6c5ce7";
        })
        .attr("stroke", highlights.includes(i) ? "#fff" : "none");
      g.select("text.val-text").text(val);
    });
  }

  // Draw pointer labels (reusable)
  _drawPointers(g, variables, dataLength, x) {
    const pointers = this._getPointers(variables, dataLength);
    const pointerGroups = {};
    pointers.forEach(p => {
      if (!pointerGroups[p.index]) pointerGroups[p.index] = [];
      pointerGroups[p.index].push(p);
    });

    Object.entries(pointerGroups).forEach(([idx, ptrs]) => {
      const i = parseInt(idx);
      const xPos = x(i) + x.bandwidth() / 2;
      const baseY = this.margin.top - 10;

      ptrs.forEach((p, pi) => {
        const yOff = baseY - pi * 22;
        const label = `${p.name}=${p.value}`;
        const lbl = g.append("g").attr("class", "pointer-label");
        lbl.append("polygon")
          .attr("points", `${xPos - 6},${yOff - 12} ${xPos + 6},${yOff - 12} ${xPos},${yOff - 4}`)
          .attr("fill", p.color);
        lbl.append("text")
          .attr("x", xPos).attr("y", yOff - 15)
          .attr("text-anchor", "middle")
          .attr("fill", p.color)
          .attr("font-size", "11px")
          .attr("font-weight", "bold")
          .text(label);
      });
    });
  }

  // Extract pointer positions from variables
  _getPointers(variables, dataLength) {
    if (!variables) return [];
    const pointers = [];
    const pointerNames = {
      'i': '#fd79a8',
      'j': '#74b9ff',
      'k': '#a29bfe',
      'min': '#e17055',
      'minIdx': '#e17055',
      'max': '#00b894',
      'left': '#fdcb6e',
      'right': '#fdcb6e',
      'low': '#fdcb6e',
      'high': '#e17055',
      'mid': '#a29bfe',
      'pivot': '#fd79a8',
      'start': '#00b894',
      'end': '#e17055',
      'root': '#fd79a8',
      'parent': '#a29bfe',
      'idx': '#74b9ff',
      'current': '#ffeaa7'
    };

    for (const [name, color] of Object.entries(pointerNames)) {
      if (variables[name] !== undefined && typeof variables[name] === 'number') {
        const val = variables[name];
        if (val >= 0 && val < dataLength) {
          pointers.push({ name, index: val, value: val, color });
        }
      }
    }
    return pointers;
  }

  renderArray(ds, variables) {
    const data = ds.data || [];
    const highlights = ds.highlights || [];
    const compare = ds.compare || [];
    const swap = ds.swap || [];
    const sorted = ds.sorted || [];
    const phase = ds.phase || null;
    const keyInfo = ds.key || null;
    if (!data.length) return;

    this._lastRenderedDS = ds;

    const maxVal = Math.max(...data.map(v => Math.abs(v)), 1);
    const barScale = d3.scaleLinear()
      .domain([0, maxVal])
      .range([0, this.height - this.margin.top - this.margin.bottom - 40]);
    const x = d3.scaleBand()
      .domain(data.map((_, i) => i))
      .range([this.margin.left, this.width - this.margin.right])
      .padding(0.15);

    const g = this.svg.append("g").attr("class", "bars-group");

    // Draw pointers
    this._drawPointers(g, variables, data.length, x);

    // Determine which index is "extracted" (empty gap)
    const extractedIdx = (phase && keyInfo && phase !== 'insert') ? keyInfo.index : -1;

    // bars
    const bars = g.selectAll(".bar")
      .data(data)
      .enter()
      .append("g")
      .attr("class", "bar");

    // Determine which indices are actively involved
    const activeIndices = new Set([...compare, ...swap, ...highlights]);

    bars.append("rect")
      .attr("x", (_, i) => x(i))
      .attr("y", d => this.height - this.margin.bottom - barScale(Math.abs(d)))
      .attr("width", x.bandwidth())
      .attr("height", d => barScale(Math.abs(d)))
      .attr("rx", 4)
      .attr("fill", (d, i) => {
        if (i === extractedIdx) return "#2d2d44";
        if (swap.includes(i)) return "#fd79a8";
        if (compare.includes(i)) return "#74b9ff";
        if (highlights.includes(i)) return "#a29bfe";
        if (sorted.includes(i)) return "#55efc4";
        return "#6c5ce7";
      })
      .attr("stroke", (d, i) => {
        if (i === extractedIdx) return "#555";
        if (swap.includes(i)) return "#fff";
        if (highlights.includes(i)) return "#fff";
        return "none";
      })
      .attr("stroke-width", 2)
      .attr("opacity", (d, i) => {
        if (i === extractedIdx) return 0.3;
        if (activeIndices.has(i)) return 1;
        if (sorted.includes(i)) return 0.5;
        return 0.3;
      });

    bars.append("text")
      .attr("class", "val-text")
      .attr("x", (_, i) => x(i) + x.bandwidth() / 2)
      .attr("y", this.height - this.margin.bottom - 6)
      .attr("text-anchor", "middle")
      .attr("fill", (d, i) => i === extractedIdx ? "#555" : "#fff")
      .attr("font-size", "13px")
      .attr("font-weight", "bold")
      .attr("opacity", (d, i) => {
        if (i === extractedIdx) return 0.3;
        if (activeIndices.has(i)) return 1;
        if (sorted.includes(i)) return 0.5;
        return 0.3;
      })
      .text(d => d);

    // index labels
    bars.append("text")
      .attr("class", "idx-text")
      .attr("x", (_, i) => x(i) + x.bandwidth() / 2)
      .attr("y", this.height - this.margin.bottom + 18)
      .attr("text-anchor", "middle")
      .attr("fill", "#a0a0c0")
      .attr("font-size", "11px")
      .text((_, i) => `[${i}]`);

    // Floating key element
    if (phase && keyInfo && phase !== 'insert') {
      const keyX = x(keyInfo.index) + x.bandwidth() / 2;
      const keyY = this.margin.top + 10;
      const keyH = barScale(Math.abs(keyInfo.value));

      const keyG = g.append("g").attr("class", "floating-key");
      keyG.append("rect")
        .attr("x", keyX - x.bandwidth() / 2)
        .attr("y", keyY - keyH)
        .attr("width", x.bandwidth())
        .attr("height", keyH)
        .attr("rx", 4)
        .attr("fill", "#fd79a8")
        .attr("stroke", "#fff")
        .attr("stroke-width", 2);
      keyG.append("text")
        .attr("x", keyX)
        .attr("y", keyY - 6)
        .attr("text-anchor", "middle")
        .attr("fill", "#fff")
        .attr("font-size", "13px")
        .attr("font-weight", "bold")
        .text(keyInfo.value);
      keyG.append("text")
        .attr("x", keyX)
        .attr("y", keyY - keyH - 6)
        .attr("text-anchor", "middle")
        .attr("fill", "#fd79a8")
        .attr("font-size", "11px")
        .text("key");
    }

    // Key display on the left side (for algorithms like insertion sort)
    if (variables && variables.key !== undefined && !phase) {
      const keyVal = variables.key;
      const keyH = barScale(Math.abs(keyVal));
      const keyW = x.bandwidth();
      const keyX = this.margin.left - keyW - 12;
      const keyY = this.height - this.margin.bottom - keyH;

      g.append("rect")
        .attr("x", keyX)
        .attr("y", keyY)
        .attr("width", keyW)
        .attr("height", keyH)
        .attr("rx", 4)
        .attr("fill", "#fd79a8")
        .attr("stroke", "#fff")
        .attr("stroke-width", 2);

      g.append("text")
        .attr("x", keyX + keyW / 2)
        .attr("y", keyY + keyH / 2 + 1)
        .attr("text-anchor", "middle")
        .attr("dominant-baseline", "middle")
        .attr("fill", "#fff")
        .attr("font-size", "13px")
        .attr("font-weight", "bold")
        .text(keyVal);

      g.append("text")
        .attr("x", keyX + keyW / 2)
        .attr("y", this.height - this.margin.bottom + 18)
        .attr("text-anchor", "middle")
        .attr("fill", "#fd79a8")
        .attr("font-size", "11px")
        .attr("font-weight", "bold")
        .text("key");
    }

    // Gap display on the left side (for shell sort)
    if (variables && variables.gap !== undefined && !phase) {
      const gapVal = variables.gap;
      const gapW = x.bandwidth();
      const gapX = this.margin.left - gapW - 12;
      const gapH = barScale(Math.abs(gapVal));
      const gapY = this.height - this.margin.bottom - gapH;

      g.append("rect")
        .attr("x", gapX)
        .attr("y", gapY)
        .attr("width", gapW)
        .attr("height", gapH)
        .attr("rx", 4)
        .attr("fill", "#00b894")
        .attr("stroke", "#fff")
        .attr("stroke-width", 2);

      g.append("text")
        .attr("x", gapX + gapW / 2)
        .attr("y", gapY + gapH / 2 + 1)
        .attr("text-anchor", "middle")
        .attr("dominant-baseline", "middle")
        .attr("fill", "#fff")
        .attr("font-size", "13px")
        .attr("font-weight", "bold")
        .text(gapVal);

      g.append("text")
        .attr("x", gapX + gapW / 2)
        .attr("y", this.height - this.margin.bottom + 18)
        .attr("text-anchor", "middle")
        .attr("fill", "#00b894")
        .attr("font-size", "11px")
        .attr("font-weight", "bold")
        .text("gap");
    }
  }

  renderStack(ds) {
    const data = ds.data || [];
    const topIdx = ds.top !== undefined ? ds.top : data.length - 1;
    const highlights = ds.highlights || [];
    const cellW = 100, cellH = 40;
    const startY = this.height - this.margin.bottom - cellH;
    const cx = this.width / 2;

    const g = this.svg.append("g");
    g.append("text").attr("x", cx).attr("y", 28).attr("text-anchor", "middle")
      .attr("fill", "#a29bfe").attr("font-size", "16px").attr("font-weight", "bold")
      .text(ds.name || "Stack");

    data.forEach((val, i) => {
      const yPos = startY - i * cellH;
      const isTop = i === topIdx;
      const isHL = highlights.includes(i);
      g.append("rect")
        .attr("x", cx - cellW / 2).attr("y", yPos)
        .attr("width", cellW).attr("height", cellH - 2)
        .attr("rx", 4)
        .attr("fill", isHL ? "#ffeaa7" : isTop ? "#fd79a8" : "#6c5ce7")
        .attr("stroke", isTop ? "#fff" : "none").attr("stroke-width", 2);
      g.append("text")
        .attr("x", cx).attr("y", yPos + cellH / 2 + 1)
        .attr("text-anchor", "middle").attr("dominant-baseline", "middle")
        .attr("fill", "#fff").attr("font-size", "14px").attr("font-weight", "bold")
        .text(val);
    });

    if (topIdx >= 0 && topIdx < data.length) {
      g.append("text")
        .attr("x", cx + cellW / 2 + 16).attr("y", startY - topIdx * cellH + cellH / 2)
        .attr("fill", "#fd79a8").attr("font-size", "12px")
        .text("← top");
    }
  }

  renderQueue(ds) {
    const data = ds.data || [];
    const highlights = ds.highlights || [];
    const cellW = 80, cellH = 50;
    const startX = this.margin.left + 30;
    const cy = this.height / 2;

    const g = this.svg.append("g");
    g.append("text").attr("x", this.width / 2).attr("y", 28).attr("text-anchor", "middle")
      .attr("fill", "#a29bfe").attr("font-size", "16px").attr("font-weight", "bold")
      .text(ds.name || "Queue");

    data.forEach((val, i) => {
      const xPos = startX + i * (cellW + 6);
      const isHL = highlights.includes(i);
      g.append("rect")
        .attr("x", xPos).attr("y", cy - cellH / 2)
        .attr("width", cellW).attr("height", cellH)
        .attr("rx", 4)
        .attr("fill", isHL ? "#ffeaa7" : "#6c5ce7")
        .attr("stroke", i === 0 ? "#fd79a8" : "none").attr("stroke-width", 2);
      g.append("text")
        .attr("x", xPos + cellW / 2).attr("y", cy + 2)
        .attr("text-anchor", "middle").attr("dominant-baseline", "middle")
        .attr("fill", "#fff").attr("font-size", "14px").attr("font-weight", "bold")
        .text(val);
    });

    if (data.length > 0) {
      g.append("text").attr("x", startX + cellW / 2).attr("y", cy + cellH / 2 + 18)
        .attr("text-anchor", "middle").attr("fill", "#fd79a8").attr("font-size", "12px").text("front →");
      g.append("text").attr("x", startX + (data.length - 1) * (cellW + 6) + cellW / 2).attr("y", cy + cellH / 2 + 18)
        .attr("text-anchor", "middle").attr("fill", "#00b894").attr("font-size", "12px").text("← rear");
    }
  }

  renderLinkedList(ds) {
    const data = ds.data || [];
    const highlights = ds.highlights || [];
    const headIdx = ds.head !== undefined ? ds.head : 0;
    const cellW = 80, cellH = 44, gap = 30;
    const startX = this.margin.left + 20;
    const cy = this.height / 2;

    const g = this.svg.append("g");
    g.append("text").attr("x", this.width / 2).attr("y", 28).attr("text-anchor", "middle")
      .attr("fill", "#a29bfe").attr("font-size", "16px").attr("font-weight", "bold")
      .text(ds.name || "Linked List");

    data.forEach((node, i) => {
      const xPos = startX + i * (cellW + gap);
      const isHL = highlights.includes(i);
      g.append("rect")
        .attr("x", xPos).attr("y", cy - cellH / 2)
        .attr("width", cellW).attr("height", cellH)
        .attr("rx", 6)
        .attr("fill", isHL ? "#ffeaa7" : i === headIdx ? "#fd79a8" : "#6c5ce7")
        .attr("stroke", "#fff").attr("stroke-width", 1.5);
      g.append("text")
        .attr("x", xPos + cellW / 2).attr("y", cy + 2)
        .attr("text-anchor", "middle").attr("dominant-baseline", "middle")
        .attr("fill", "#fff").attr("font-size", "14px").attr("font-weight", "bold")
        .text(node.val !== undefined ? node.val : node);

      if (node.next !== undefined && node.next !== -1 && i < data.length - 1) {
        g.append("line")
          .attr("x1", xPos + cellW).attr("y1", cy)
          .attr("x2", xPos + cellW + gap).attr("y2", cy)
          .attr("stroke", "#a29bfe").attr("stroke-width", 2)
          .attr("marker-end", "url(#arrow)");
      }
    });

    // arrow marker
    this.svg.append("defs").append("marker")
      .attr("id", "arrow").attr("viewBox", "0 0 10 10")
      .attr("refX", 10).attr("refY", 5)
      .attr("markerWidth", 8).attr("markerHeight", 8)
      .attr("orient", "auto")
      .append("path").attr("d", "M 0 0 L 10 5 L 0 10 z").attr("fill", "#a29bfe");

    if (headIdx >= 0) {
      g.append("text").attr("x", startX + cellW / 2).attr("y", cy - cellH / 2 - 10)
        .attr("text-anchor", "middle").attr("fill", "#fd79a8").attr("font-size", "12px").text("head");
    }
  }

  renderTree(ds) {
    const nodes = ds.data?.nodes || ds.data || [];
    const edges = ds.data?.edges || [];
    const highlights = ds.highlights || [];
    if (!nodes.length) return;

    const g = this.svg.append("g");
    g.append("text").attr("x", this.width / 2).attr("y", 28).attr("text-anchor", "middle")
      .attr("fill", "#a29bfe").attr("font-size", "16px").attr("font-weight", "bold")
      .text(ds.name || "Tree");

    const nodeR = 22;
    const positions = this._treeLayout(nodes, edges);

    // edges
    edges.forEach(([from, to]) => {
      const p1 = positions[from], p2 = positions[to];
      if (p1 && p2) {
        g.append("line")
          .attr("x1", p1.x).attr("y1", p1.y)
          .attr("x2", p2.x).attr("y2", p2.y)
          .attr("stroke", "#3d3d5c").attr("stroke-width", 2);
      }
    });

    // nodes
    positions.forEach((pos, i) => {
      if (!pos) return;
      const isHL = highlights.includes(i);
      g.append("circle")
        .attr("cx", pos.x).attr("cy", pos.y).attr("r", nodeR)
        .attr("fill", isHL ? "#ffeaa7" : "#6c5ce7")
        .attr("stroke", "#fff").attr("stroke-width", 1.5);
      g.append("text")
        .attr("x", pos.x).attr("y", pos.y + 2)
        .attr("text-anchor", "middle").attr("dominant-baseline", "middle")
        .attr("fill", "#fff").attr("font-size", "13px").attr("font-weight", "bold")
        .text(nodes[i]);
    });
  }

  renderHeap(ds) {
    const data = ds.data || [];
    const highlights = ds.highlights || [];
    if (!data.length) return;

    const g = this.svg.append("g");
    g.append("text").attr("x", this.width / 2).attr("y", 28).attr("text-anchor", "middle")
      .attr("fill", "#a29bfe").attr("font-size", "16px").attr("font-weight", "bold")
      .text(ds.name || "Heap");

    const levels = Math.ceil(Math.log2(data.length + 1));
    const levelH = Math.min(70, (this.height - 80) / levels);
    const nodeR = 20;
    const positions = [];

    data.forEach((val, i) => {
      const level = Math.floor(Math.log2(i + 1));
      const posInLevel = i - (Math.pow(2, level) - 1);
      const nodesInLevel = Math.pow(2, level);
      const spacing = (this.width - 80) / (nodesInLevel + 1);
      positions.push({
        x: 40 + spacing * (posInLevel + 1),
        y: 50 + level * levelH
      });
    });

    // edges
    data.forEach((_, i) => {
      const left = 2 * i + 1, right = 2 * i + 2;
      if (left < data.length) {
        g.append("line").attr("x1", positions[i].x).attr("y1", positions[i].y)
          .attr("x2", positions[left].x).attr("y2", positions[left].y)
          .attr("stroke", "#3d3d5c").attr("stroke-width", 2);
      }
      if (right < data.length) {
        g.append("line").attr("x1", positions[i].x).attr("y1", positions[i].y)
          .attr("x2", positions[right].x).attr("y2", positions[right].y)
          .attr("stroke", "#3d3d5c").attr("stroke-width", 2);
      }
    });

    // nodes
    data.forEach((val, i) => {
      const isHL = highlights.includes(i);
      g.append("circle").attr("cx", positions[i].x).attr("cy", positions[i].y).attr("r", nodeR)
        .attr("fill", isHL ? "#ffeaa7" : "#6c5ce7")
        .attr("stroke", "#fff").attr("stroke-width", 1.5);
      g.append("text").attr("x", positions[i].x).attr("y", positions[i].y + 2)
        .attr("text-anchor", "middle").attr("dominant-baseline", "middle")
        .attr("fill", "#fff").attr("font-size", "13px").attr("font-weight", "bold")
        .text(val);
    });
  }

  renderHeapSort(ds) {
    const data = ds.data || [];
    const highlights = ds.highlights || [];
    const compare = ds.compare || [];
    const swap = ds.swap || [];
    const sorted = ds.sorted || [];
    if (!data.length) return;

    const g = this.svg.append("g");
    const n = data.length;

    // 顶部数组表格（放大）
    const tableY = 10;
    const cellW = Math.min(60, (this.width - 60) / n);
    const cellH = 36;
    const tableX = (this.width - n * cellW) / 2;

    // 标题
    g.append("text").attr("x", this.width / 2).attr("y", tableY)
      .attr("text-anchor", "middle").attr("fill", "#a29bfe").attr("font-size", "14px").attr("font-weight", "bold")
      .text(ds.name || "堆排序");

    // 下标行
    for (let i = 0; i < n; i++) {
      const x = tableX + i * cellW;
      g.append("rect").attr("x", x).attr("y", tableY + 5).attr("width", cellW).attr("height", cellH / 2)
        .attr("fill", "#1e1e2e").attr("stroke", "#3d3d5c").attr("stroke-width", 1);
      g.append("text").attr("x", x + cellW / 2).attr("y", tableY + 5 + cellH / 4 + 1)
        .attr("text-anchor", "middle").attr("dominant-baseline", "middle")
        .attr("fill", "#a29bfe").attr("font-size", "11px").text(i);
    }

    // 数值行
    for (let i = 0; i < n; i++) {
      const x = tableX + i * cellW;
      let fill = "#2d2d44";
      if (sorted.includes(i)) fill = "#55efc4";
      else if (swap.includes(i)) fill = "#fd79a8";
      else if (compare.includes(i)) fill = "#74b9ff";
      else if (highlights.includes(i)) fill = "#ffeaa7";

      g.append("rect").attr("x", x).attr("y", tableY + 5 + cellH / 2).attr("width", cellW).attr("height", cellH / 2)
        .attr("fill", fill).attr("stroke", "#fff").attr("stroke-width", 1);
      g.append("text").attr("x", x + cellW / 2).attr("y", tableY + 5 + cellH * 3 / 4 + 1)
        .attr("text-anchor", "middle").attr("dominant-baseline", "middle")
        .attr("fill", "#fff").attr("font-size", "13px").attr("font-weight", "bold")
        .text(data[i]);
    }

    // 二叉树（下移）
    const treeTop = tableY + cellH + 40;
    const levels = Math.ceil(Math.log2(n + 1));
    const levelH = Math.min(70, (this.height - treeTop - 40) / Math.max(levels, 1));
    const nodeR = 22;
    const positions = [];

    data.forEach((_, i) => {
      const level = Math.floor(Math.log2(i + 1));
      const posInLevel = i - (Math.pow(2, level) - 1);
      const nodesInLevel = Math.pow(2, level);
      const spacing = (this.width - 80) / (nodesInLevel + 1);
      positions.push({
        x: 40 + spacing * (posInLevel + 1),
        y: treeTop + level * levelH
      });
    });

    // 边
    data.forEach((_, i) => {
      const left = 2 * i + 1, right = 2 * i + 2;
      if (left < n) {
        g.append("line").attr("x1", positions[i].x).attr("y1", positions[i].y)
          .attr("x2", positions[left].x).attr("y2", positions[left].y)
          .attr("stroke", "#3d3d5c").attr("stroke-width", 2);
      }
      if (right < n) {
        g.append("line").attr("x1", positions[i].x).attr("y1", positions[i].y)
          .attr("x2", positions[right].x).attr("y2", positions[right].y)
          .attr("stroke", "#3d3d5c").attr("stroke-width", 2);
      }
    });

    // 节点
    data.forEach((val, i) => {
      let fill = "#6c5ce7";
      if (sorted.includes(i)) fill = "#55efc4";
      else if (swap.includes(i)) fill = "#fd79a8";
      else if (compare.includes(i)) fill = "#74b9ff";
      else if (highlights.includes(i)) fill = "#ffeaa7";

      g.append("circle").attr("cx", positions[i].x).attr("cy", positions[i].y).attr("r", nodeR)
        .attr("fill", fill).attr("stroke", "#fff").attr("stroke-width", 1.5);
      g.append("text").attr("x", positions[i].x).attr("y", positions[i].y + 2)
        .attr("text-anchor", "middle").attr("dominant-baseline", "middle")
        .attr("fill", "#fff").attr("font-size", "13px").attr("font-weight", "bold")
        .text(val);
    });
  }

  renderGraph(ds) {
    const nodes = ds.nodes || ds.data?.nodes || [];
    const edges = ds.edges || ds.data?.edges || [];
    const highlights = ds.highlights || [];
    const directed = ds.directed !== undefined ? ds.directed : true;
    if (!nodes.length) return;

    const g = this.svg.append("g");
    g.append("text").attr("x", this.width / 2).attr("y", 28).attr("text-anchor", "middle")
      .attr("fill", "#a29bfe").attr("font-size", "16px").attr("font-weight", "bold")
      .text((ds.name || "Graph") + (directed ? " (有向)" : " (无向)"));

    // Arrow marker for directed edges
    if (directed) {
      this.svg.append("defs").append("marker")
        .attr("id", "graph-arrow").attr("viewBox", "0 0 10 10")
        .attr("refX", 28).attr("refY", 5)
        .attr("markerWidth", 6).attr("markerHeight", 6)
        .attr("orient", "auto")
        .append("path").attr("d", "M 0 0 L 10 5 L 0 10 z").attr("fill", "#a29bfe");
    }

    const nodeR = 24;
    const positions = this._graphLayout(nodes.length);

    // 去重无向边：只保留 (min, max) 对
    const drawnEdges = new Set();
    const uniqueEdges = [];
    edges.forEach(([from, to, weight]) => {
      if (!directed) {
        const key = Math.min(from, to) + ',' + Math.max(from, to);
        if (drawnEdges.has(key)) return;
        drawnEdges.add(key);
      }
      uniqueEdges.push([from, to, weight]);
    });

    // Draw edges with weights (居中)
    uniqueEdges.forEach(([from, to, weight]) => {
      const p1 = positions[from], p2 = positions[to];
      if (p1 && p2) {
        const line = g.append("line")
          .attr("x1", p1.x).attr("y1", p1.y)
          .attr("x2", p2.x).attr("y2", p2.y)
          .attr("stroke", "#3d3d5c").attr("stroke-width", 2.5);
        if (directed) line.attr("marker-end", "url(#graph-arrow)");

        if (weight !== undefined) {
          const mx = (p1.x + p2.x) / 2;
          const my = (p1.y + p2.y) / 2;

          g.append("rect")
            .attr("x", mx - 12).attr("y", my - 9)
            .attr("width", 24).attr("height", 18)
            .attr("rx", 3)
            .attr("fill", "#2d2d44").attr("stroke", "#fdcb6e").attr("stroke-width", 1);

          g.append("text")
            .attr("x", mx).attr("y", my + 1)
            .attr("text-anchor", "middle").attr("dominant-baseline", "middle")
            .attr("fill", "#fdcb6e").attr("font-size", "11px").attr("font-weight", "bold")
            .text(String(weight));
        }
      }
    });

    // Draw nodes
    positions.forEach((pos, i) => {
      if (!pos || i >= nodes.length) return;
      const isHL = highlights.includes(i);
      g.append("circle").attr("cx", pos.x).attr("cy", pos.y).attr("r", nodeR)
        .attr("fill", isHL ? "#ffeaa7" : "#6c5ce7")
        .attr("stroke", "#fff").attr("stroke-width", 2);
      g.append("text").attr("x", pos.x).attr("y", pos.y + 2)
        .attr("text-anchor", "middle").attr("dominant-baseline", "middle")
        .attr("fill", "#fff").attr("font-size", "14px").attr("font-weight", "bold")
        .text(typeof nodes[i] === "object" ? nodes[i].label || nodes[i].val : nodes[i]);
    });
  }

  renderHashTable(ds) {
    const buckets = ds.buckets || [];
    const highlights = ds.highlights || [];
    if (!buckets.length) return;

    const g = this.svg.append("g");
    g.append("text").attr("x", this.width / 2).attr("y", 28).attr("text-anchor", "middle")
      .attr("fill", "#a29bfe").attr("font-size", "16px").attr("font-weight", "bold")
      .text(ds.name || "Hash Table");

    const bucketW = 70;
    const bucketH = 32;
    const startX = this.margin.left + 10;
    const startY = 55;
    const chainGap = 10;

    buckets.forEach((chain, i) => {
      const y = startY + i * (bucketH + 6);
      const isHL = highlights.includes(i);

      g.append("text")
        .attr("x", startX - 5).attr("y", y + bucketH / 2 + 1)
        .attr("text-anchor", "end").attr("dominant-baseline", "middle")
        .attr("fill", "#a0a0c0").attr("font-size", "11px")
        .text(`[${i}]`);

      g.append("rect")
        .attr("x", startX).attr("y", y)
        .attr("width", bucketW).attr("height", bucketH)
        .attr("rx", 4)
        .attr("fill", isHL ? "#ffeaa7" : "#6c5ce7")
        .attr("stroke", "#fff").attr("stroke-width", 1.5);

      g.append("text")
        .attr("x", startX + bucketW / 2).attr("y", y + bucketH / 2 + 1)
        .attr("text-anchor", "middle").attr("dominant-baseline", "middle")
        .attr("fill", "#fff").attr("font-size", "11px")
        .text(chain.length > 0 ? `${chain.length}项` : "空");

      chain.forEach((entry, j) => {
        const nodeX = startX + bucketW + chainGap + j * 90;
        const nodeY = y;

        g.append("line")
          .attr("x1", nodeX - chainGap).attr("y1", nodeY + bucketH / 2)
          .attr("x2", nodeX).attr("y2", nodeY + bucketH / 2)
          .attr("stroke", "#a29bfe").attr("stroke-width", 1.5);

        g.append("rect")
          .attr("x", nodeX).attr("y", nodeY)
          .attr("width", 80).attr("height", bucketH)
          .attr("rx", 4)
          .attr("fill", isHL ? "#fd79a8" : "#2d2d44")
          .attr("stroke", "#a29bfe").attr("stroke-width", 1);

        g.append("text")
          .attr("x", nodeX + 40).attr("y", nodeY + bucketH / 2 + 1)
          .attr("text-anchor", "middle").attr("dominant-baseline", "middle")
          .attr("fill", "#fff").attr("font-size", "10px")
          .text(`${entry.key}:${entry.value}`);
      });
    });
  }

  _treeLayout(nodes, edges) {
    const positions = new Array(nodes.length).fill(null);
    const children = {};
    const hasParent = new Set();
    edges.forEach(([from, to]) => {
      if (!children[from]) children[from] = [];
      children[from].push(to);
      hasParent.add(to);
    });
    // 找根节点（可能有多个）
    const roots = [];
    for (let i = 0; i < nodes.length; i++) {
      if (!hasParent.has(i)) roots.push(i);
    }
    if (roots.length === 0) roots.push(0);

    const levels = Math.ceil(Math.log2(nodes.length + 1));
    const levelH = Math.min(80, (this.height - 80) / Math.max(levels, 1));

    // 计算子树宽度
    const subtreeWidth = (idx) => {
      const kids = children[idx] || [];
      if (kids.length === 0) return 1;
      return kids.reduce((sum, k) => sum + subtreeWidth(k), 0);
    };

    const assignPos = (idx, level, xMin, xMax) => {
      const xMid = (xMin + xMax) / 2;
      positions[idx] = { x: xMid, y: 50 + level * levelH };
      const kids = children[idx] || [];
      if (kids.length === 0) return;
      const totalW = subtreeWidth(idx);
      let cumW = 0;
      kids.forEach((k) => {
        const w = subtreeWidth(k);
        const xStart = xMin + (cumW / totalW) * (xMax - xMin);
        const xEnd = xMin + ((cumW + w) / totalW) * (xMax - xMin);
        assignPos(k, level + 1, xStart, xEnd);
        cumW += w;
      });
    };

    const totalRoots = roots.length;
    roots.forEach((r, i) => {
      const xMin = 40 + (i / totalRoots) * (this.width - 80);
      const xMax = 40 + ((i + 1) / totalRoots) * (this.width - 80);
      assignPos(r, 0, xMin, xMax);
    });
    return positions;
  }

  _graphLayout(n) {
    const cx = this.width / 2, cy = this.height / 2;
    const r = Math.min(this.width, this.height) / 3;
    return Array.from({ length: n }, (_, i) => ({
      x: cx + r * Math.cos(2 * Math.PI * i / n - Math.PI / 2),
      y: cy + r * Math.sin(2 * Math.PI * i / n - Math.PI / 2)
    }));
  }
}
