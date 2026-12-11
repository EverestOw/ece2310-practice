(() => {
  const svg = document.querySelector('#graph-canvas');
  const nodesLayer = document.querySelector('#nodes-layer');
  const edgesLayer = document.querySelector('#edges-layer');
  const colors = ['#6d8cff', '#ff7d91', '#62d5b1', '#c488ff', '#f4b860'];
  const state = { nodes: [], edges: [], selected: null, mode: 'select', nextId: 1, edgeStart: null, pathStart: null, path: [], cycleEdges: [], cycleNodes: [], dragging: null, explanation: { title: 'How it works', status: 'Ready', summary: 'Choose an algorithm to see its procedure and results here.', steps: [] } };
  const arrayState = { values: [], selected: null, searchOpen: false };
  let currentStructure = 'graph';
  const $ = id => document.getElementById(id);
  const escapeHtml = value => value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const nodeById = id => state.nodes.find(node => node.id === id);
  const uniqueEdgeId = () => { let index = 1; while (state.edges.some(edge => edge.id === `E${index}`)) index += 1; return `E${index}`; };
  const point = event => { const svgPoint = svg.createSVGPoint(); svgPoint.x = event.clientX; svgPoint.y = event.clientY; const result = svgPoint.matrixTransform(svg.getScreenCTM().inverse()); return { x: Math.max(35, Math.min(965, result.x)), y: Math.max(45, Math.min(605, result.y)) }; };
  function toast(message, type = 'info') { const element = $('toast'); element.textContent = message; element.classList.remove('toast-success', 'toast-error', 'toast-info'); element.classList.add(`toast-${type}`, 'show'); clearTimeout(toast.timer); toast.timer = setTimeout(() => element.classList.remove('show'), 2200); }
  function pathContainsEdge(edge) { return state.path.some((id, index) => index < state.path.length - 1 && ((state.path[index] === edge.from && state.path[index + 1] === edge.to) || (state.path[index] === edge.to && state.path[index + 1] === edge.from))); }
  function setExplanation(title, summary, steps, status = 'Ready') { state.explanation = { title, summary, steps, status }; }
  function renderExplanation() { const explanation = state.explanation, status = $('explanation-status'), successful = ['Complete', 'Found', 'Cycle found', 'No cycles'].includes(explanation.status), failed = ['Cannot complete', 'No path', 'Search failed'].includes(explanation.status); $('explanation-title').textContent = explanation.title; $('explanation-summary').textContent = explanation.summary; status.textContent = explanation.status; status.classList.remove('status-success', 'status-error', 'status-info'); status.classList.add(successful ? 'status-success' : failed ? 'status-error' : 'status-info'); $('explanation-steps').innerHTML = explanation.steps.length ? explanation.steps.map(step => `<li class="${step.complete ? 'complete' : ''} ${step.active ? 'active' : ''}">${escapeHtml(step.text)}</li>`).join('') : '<li class="explanation-placeholder">Algorithm steps will appear here.</li>'; }
  function render() {
    $('node-count').textContent = state.nodes.length; $('edge-count').textContent = state.edges.length; $('canvas-empty').classList.toggle('hidden', state.nodes.length > 0);
    edgesLayer.innerHTML = state.edges.map(edge => { const from = nodeById(edge.from), to = nodeById(edge.to); if (!from || !to) return ''; const dx = to.x - from.x, dy = to.y - from.y, length = Math.hypot(dx, dy), ux = dx / length, uy = dy / length, x1 = from.x + ux * 29, y1 = from.y + uy * 29, x2 = to.x - ux * 29, y2 = to.y - uy * 29; const selected = state.selected?.type === 'edge' && state.selected.id === edge.id ? 'selected' : ''; const pathEdge = pathContainsEdge(edge) ? 'path-edge' : ''; return `<g data-edge="${edge.id}"><line class="edge ${selected} ${pathEdge}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${edge.directed ? 'marker-end="url(#arrow)"' : ''}/><text class="edge-label" x="${(x1 + x2) / 2}" y="${(y1 + y2) / 2 - 7}" text-anchor="middle">${edge.weight}</text></g>`; }).join('');
    nodesLayer.innerHTML = state.nodes.map(node => { const selected = state.selected?.type === 'node' && state.selected.id === node.id ? 'selected' : ''; const pathNode = state.path.includes(node.id) ? 'path-node' : ''; return `<g class="node ${selected} ${pathNode}" data-node="${node.id}" transform="translate(${node.x},${node.y})"><circle r="27" fill="${node.color}"/><text y="4">${escapeHtml(node.label)}</text><text class="node-id">${node.id}</text></g>`; }).join('');
    $('mode-label').textContent = state.mode === 'edge' ? `Add edge mode · choose a ${state.edgeStart ? 'destination' : 'source'} node` : state.mode === 'path' ? `Shortest path mode · choose a ${state.pathStart ? 'destination' : 'source'} node` : state.mode === 'node' ? 'Add node mode' : 'Select mode'; updateInspector();
  }
  function select(type, id) { state.selected = { type, id }; render(); }
  function updateInspector() { const selection = state.selected; $('empty-inspector').classList.toggle('hidden', Boolean(selection)); $('node-form').classList.toggle('hidden', !selection || selection.type !== 'node'); $('edge-form').classList.toggle('hidden', !selection || selection.type !== 'edge'); $('delete-selected').classList.toggle('hidden', !selection); $('selection-type').textContent = selection ? (selection.type === 'node' ? 'Node selected' : 'Edge selected') : 'Nothing selected'; if (!selection) return; if (selection.type === 'node') { const node = nodeById(selection.id); $('node-label').value = node.label; $('node-color').value = node.color; } else { const edge = state.edges.find(item => item.id === selection.id); $('edge-weight').value = edge.weight; $('edge-directed').checked = edge.directed; } }
  function addNode(x = 180 + Math.random() * 640, y = 150 + Math.random() * 390) { const id = `N${state.nextId++}`; state.nodes.push({ id, label: id, color: colors[(state.nextId - 2) % colors.length], x, y }); select('node', id); toast(`${id} added`, 'success'); }
  function sampleGraph() { state.nodes = []; state.edges = []; state.selected = null; state.path = []; state.mode = 'select'; state.nextId = 1; [[210, 170], [500, 130], [790, 180], [180, 430], [500, 500], [820, 420]].forEach(([x, y]) => state.nodes.push({ id: `N${state.nextId++}`, label: `N${state.nextId - 1}`, color: colors[(state.nextId - 2) % colors.length], x, y })); [[0, 1], [1, 2], [0, 3], [0, 4], [1, 4], [1, 5], [2, 5], [3, 4], [4, 5], [2, 4], [1, 3]].forEach(([from, to]) => state.edges.push({ id: uniqueEdgeId(), from: state.nodes[from].id, to: state.nodes[to].id, weight: Math.floor(Math.random() * 19) + 1, directed: false })); render(); toast('Weighted sample graph generated', 'success'); }
  function simplifyGraph() {
    if (state.nodes.length < 2 || state.edges.length === 0) {
      const message = 'Add a connected graph with at least two nodes first.';
      setExplanation('Minimum spanning tree', message, [{ text: 'A spanning tree connects every node in the graph.', complete: true }, { text: 'Add nodes and edges so the graph is connected.', active: true }], 'Cannot complete');
      toast(message, 'error');
      return false;
    }
    const parent = new Map(state.nodes.map(node => [node.id, node.id]));
    const find = id => {
      while (parent.get(id) !== id) {
        parent.set(id, parent.get(parent.get(id)));
        id = parent.get(id);
      }
      return id;
    };
    const union = (a, b) => {
      a = find(a);
      b = find(b);
      if (a === b) return false;
      parent.set(a, b);
      return true;
    };
    const chosen = [];
    [...state.edges].sort((a, b) => a.weight - b.weight).forEach(edge => {
      if (union(edge.from, edge.to)) chosen.push(edge);
    });
    if (chosen.length < state.nodes.length - 1) {
      const message = 'The graph is disconnected, so it has no spanning tree.';
      setExplanation('Minimum spanning tree', message, [{ text: 'Sort edges by increasing weight.', complete: true }, { text: 'Keep an edge when it joins two separate components.', complete: true }, { text: 'Some nodes remain disconnected; connect the components and try again.', active: true }], 'Cannot complete');
      toast('MST needs a connected graph', 'error');
      return false;
    }
    state.edges = chosen;
    state.selected = null;
    state.path = [];
    render();
    toast(`Minimum spanning tree: ${chosen.length} edges`, 'success');
    return true;
  }
  function calculateShortestPath(start, end) { const distance = new Map(state.nodes.map(node => [node.id, Infinity])), previous = new Map(), unvisited = new Set(state.nodes.map(node => node.id)); distance.set(start, 0); while (unvisited.size) { let current = null; for (const id of unvisited) if (current === null || distance.get(id) < distance.get(current)) current = id; if (current === null || distance.get(current) === Infinity) break; unvisited.delete(current); if (current === end) break; for (const edge of state.edges) { const neighbor = edge.from === current ? edge.to : (!edge.directed && edge.to === current ? edge.from : null); if (!neighbor || !unvisited.has(neighbor)) continue; const next = distance.get(current) + Number(edge.weight || 0); if (next < distance.get(neighbor)) { distance.set(neighbor, next); previous.set(neighbor, current); } } } if (!previous.has(end) && start !== end) return null; const path = []; for (let id = end; id !== undefined; id = previous.get(id)) path.unshift(id); return { path, distance: distance.get(end) }; }
  function shortestPath() { if (state.nodes.length < 2 || !state.edges.length) { toast('Add a connected graph first', 'error'); return; } state.mode = 'path'; state.pathStart = null; state.path = []; state.selected = null; render(); toast('Choose a source node'); }
  function removeSelected() { if (currentStructure === 'array') { removeArrayValue(); return; } const selection = state.selected; if (!selection) return; if (selection.type === 'node') { state.nodes = state.nodes.filter(node => node.id !== selection.id); state.edges = state.edges.filter(edge => edge.from !== selection.id && edge.to !== selection.id); } else state.edges = state.edges.filter(edge => edge.id !== selection.id); state.selected = null; state.path = []; render(); toast('Selection deleted', 'success'); }
  $('add-node').onclick = () => { state.mode = 'node'; addNode(); state.mode = 'select'; render(); }; $('add-edge').onclick = () => { if (state.nodes.length < 2) { toast('Add at least two nodes first', 'error'); return; } state.mode = 'edge'; state.edgeStart = null; render(); }; $('sample-graph').onclick = sampleGraph; $('simplify-graph').onclick = simplifyGraph; $('shortest-path').onclick = shortestPath; $('delete-selected').onclick = removeSelected;
  $('clear-graph').onclick = () => { state.nodes = []; state.edges = []; state.selected = null; state.path = []; render(); toast('Graph cleared', 'success'); }; $('fit-graph').onclick = () => { if (!state.nodes.length) { toast('There is nothing to fit', 'error'); return; } const xs = state.nodes.map(node => node.x), ys = state.nodes.map(node => node.y), minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys), scale = Math.min(760 / Math.max(1, maxX - minX), 430 / Math.max(1, maxY - minY), 1); state.nodes.forEach(node => { node.x = 500 + (node.x - (minX + maxX) / 2) * scale; node.y = 325 + (node.y - (minY + maxY) / 2) * scale; }); render(); toast('Graph fitted to canvas', 'success'); };
  $('node-form').onsubmit = event => { event.preventDefault(); const node = nodeById(state.selected.id); node.label = $('node-label').value.trim() || node.id; node.color = $('node-color').value; render(); toast('Node updated', 'success'); }; $('edge-form').onsubmit = event => { event.preventDefault(); const edge = state.edges.find(item => item.id === state.selected.id); edge.weight = Number($('edge-weight').value) || 0; edge.directed = $('edge-directed').checked; render(); toast('Edge updated', 'success'); };
  svg.addEventListener('click', event => {
    if (event.target === svg || event.target.classList.contains('canvas-grid')) {
      state.selected = null;
      render();
      return;
    }
    const node = event.target.closest('[data-node]');
    if (node) {
      const id = node.dataset.node;
      if (state.mode === 'edge') {
        if (!state.edgeStart) {
          state.edgeStart = id;
          toast('Now choose a destination node');
        } else if (state.edgeStart !== id) {
          const edge = { id: uniqueEdgeId(), from: state.edgeStart, to: id, weight: 1, directed: false };
          state.edges.push(edge);
          state.mode = 'select';
          state.edgeStart = null;
          select('edge', edge.id);
          toast('Edge added', 'success');
        }
      } else if (state.mode === 'path') {
        if (!state.pathStart) {
          state.pathStart = id;
          setExplanation('Dijkstra shortest path', `Source ${id} selected. Choose a destination node.`, [{ text: `Start at ${id}.`, complete: true }, { text: 'Choose a destination node.', active: true }, { text: 'Dijkstra follows the lowest known distance.' }], 'Awaiting input');
          render();
          toast('Now choose a destination node');
        } else {
          const start = state.pathStart;
          const result = calculateShortestPath(start, id);
          state.mode = 'select';
          state.pathStart = null;
          state.path = result ? result.path : [];
          if (result) {
            setExplanation('Dijkstra shortest path', `Shortest path from ${start} to ${id} has total weight ${result.distance}.`, [{ text: `Start at ${start} with distance 0.`, complete: true }, { text: 'Repeatedly visit the closest unvisited node and update its neighbors.', complete: true }, { text: `Result: ${result.path.join(' → ')} with total weight ${result.distance}.`, active: true }], 'Complete');
          } else {
            setExplanation('Dijkstra shortest path', `No path connects ${start} to ${id}.`, [{ text: `Start at ${start} with distance 0.`, complete: true }, { text: 'Visit every reachable node and update its neighbors.', complete: true }, { text: `${id} is unreachable from ${start}.`, active: true }], 'No path');
          }
          render();
          toast(result ? `Shortest path found · total weight ${result.distance}` : 'No path exists between those nodes', result ? 'success' : 'error');
        }
      } else select('node', id);
      return;
    }
    const edge = event.target.closest('[data-edge]');
    if (edge) select('edge', edge.dataset.edge);
  });
  nodesLayer.addEventListener('pointerdown', event => { const group = event.target.closest('[data-node]'); if (!group || state.mode === 'edge' || state.mode === 'path') return; state.dragging = { node: nodeById(group.dataset.node) }; group.setPointerCapture?.(event.pointerId); }); svg.addEventListener('pointermove', event => { if (!state.dragging) return; const position = point(event); state.dragging.node.x = position.x; state.dragging.node.y = position.y; render(); }); svg.addEventListener('pointerup', () => { state.dragging = null; }); document.addEventListener('keydown', event => { if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); $('add-node').focus(); } if (event.key === 'Delete' || event.key === 'Backspace') removeSelected(); });
  function detectCycles() {
    state.mode = 'select'; state.path = []; state.cycleEdges = []; state.cycleNodes = [];
    const visited = new Set(), active = new Set(), parentEdge = new Map(), adjacency = new Map(state.nodes.map(node => [node.id, []]));
    state.edges.forEach(edge => { adjacency.get(edge.from)?.push({ node: edge.to, edge }); if (!edge.directed) adjacency.get(edge.to)?.push({ node: edge.from, edge }); });
    const visit = (id, parent) => { visited.add(id); active.add(id); for (const item of adjacency.get(id) || []) { if (!item.edge.directed && item.node === parent) continue; if (!visited.has(item.node)) { parentEdge.set(item.node, item.edge); visit(item.node, id); } else if (active.has(item.node) || (!item.edge.directed && parentEdge.get(id)?.id !== item.edge.id)) { state.cycleEdges.push(item.edge.id); state.cycleNodes.push(id, item.node); } } active.delete(id); };
    state.nodes.forEach(node => { if (!visited.has(node.id)) visit(node.id, null); }); state.cycleEdges = [...new Set(state.cycleEdges)]; state.cycleNodes = [...new Set(state.cycleNodes)];
    if (state.cycleEdges.length) { setExplanation('Cycle detection', `A cycle was found involving ${state.cycleNodes.join(', ')}.`, [{ text: 'Traverse each connected component while tracking visited nodes.', complete: true }, { text: 'A visited node reached through another route indicates a cycle.', complete: true }, { text: `Result: highlighted ${state.cycleEdges.length} cycle edge${state.cycleEdges.length === 1 ? '' : 's'}.`, active: true }], 'Cycle found'); toast('Cycle detected and highlighted', 'success'); } else { setExplanation('Cycle detection', 'No cycles were found in the current graph.', [{ text: 'Traverse each connected component while tracking visited nodes.', complete: true }, { text: 'No visited node was reached through another route.', active: true }, { text: 'Result: the graph is acyclic.' }], 'No cycles'); toast('No cycles detected', 'success'); } render();
  }
  $('detect-cycles').onclick = detectCycles;
  const originalRender = render;
  render = () => { originalRender(); state.cycleEdges.forEach(id => document.querySelector(`[data-edge="${id}"] .edge`)?.classList.add('cycle-edge')); state.cycleNodes.forEach(id => document.querySelector(`[data-node="${id}"]`)?.classList.add('cycle-node')); renderArray(); if (currentStructure === 'array') $('mode-label').textContent = 'Array view · click an element to select'; renderExplanation(); };
  $('simplify-graph').onclick = () => { if (simplifyGraph()) setExplanation('Minimum spanning tree', `Kruskal retained ${state.edges.length} edges and removed cycle-forming edges.`, [{ text: 'Sort edges by increasing weight.', complete: true }, { text: 'Keep an edge when it joins two separate components.', complete: true }, { text: `Result: ${state.edges.length} edges remain in the spanning tree.`, active: true }], 'Complete'); render(); };
  $('shortest-path').onclick = () => { shortestPath(); if (state.mode === 'path') { setExplanation('Dijkstra shortest path', 'Select a source node, then a destination node.', [{ text: 'Choose a source node.', active: true }, { text: 'Choose a destination node.' }, { text: 'Dijkstra follows the lowest known distance.' }], 'Awaiting input'); render(); } };
  const arrayCanvas = $('array-canvas');
  const arrayElementsLayer = $('array-elements-layer');
  function renderArray() {
    const values = arrayState.values;
    $('array-count').textContent = values.length;
    $('array-canvas-empty').classList.toggle('hidden', values.length > 0);
    arrayElementsLayer.innerHTML = '';
    if (values.length) {
      const gap = Math.min(12, 240 / Math.max(1, values.length - 1));
      const cellWidth = Math.max(8, (880 - gap * (values.length - 1)) / values.length);
      const totalWidth = values.length * cellWidth + (values.length - 1) * gap;
      const startX = (1000 - totalWidth) / 2;
      const fontSize = Math.min(18, cellWidth * 0.36);
      arrayElementsLayer.innerHTML = values.map((value, index) => {
        const selected = arrayState.selected === index ? 'selected' : '';
        const x = startX + index * (cellWidth + gap);
        return `<g class="array-element ${selected}" data-index="${index}" transform="translate(${x},285)"><rect width="${cellWidth}" height="76" rx="8"/><text x="${cellWidth / 2}" y="38" style="font-size:${fontSize}px">${value}</text><text class="array-index" x="${cellWidth / 2}" y="103">${index}</text></g>`;
      }).join('');
    }
    const hasSelection = arrayState.selected !== null;
    $('array-form').classList.toggle('hidden', !hasSelection);
    $('array-empty-inspector').classList.toggle('hidden', hasSelection);
    $('binary-search-form').classList.toggle('hidden', !arrayState.searchOpen);
    $('array-selection').textContent = hasSelection ? `Index ${arrayState.selected}` : 'Nothing selected';
    if (hasSelection) $('array-value').value = values[arrayState.selected];
  }
  function removeArrayValue() {
    if (arrayState.selected === null) { toast('Select an array element first', 'error'); return; }
    arrayState.values.splice(arrayState.selected, 1);
    arrayState.selected = arrayState.values.length ? Math.min(arrayState.selected, arrayState.values.length - 1) : null;
    render();
    toast('Array element removed', 'success');
  }
  function switchStructure(structure) {
    currentStructure = structure;
    const isArray = structure === 'array';
    $('graph-canvas').classList.toggle('hidden', isArray);
    arrayCanvas.classList.toggle('hidden', !isArray);
    document.querySelectorAll('.graph-only').forEach(element => element.classList.toggle('hidden', isArray));
    document.querySelectorAll('.array-only').forEach(element => element.classList.toggle('hidden', !isArray));
    $('structure-eyebrow').textContent = `DATA STRUCTURE / ${structure.toUpperCase()}`;
    $('workspace-title').textContent = isArray ? 'Explore your array' : 'Explore your graph';
    $('mode-label').textContent = isArray ? 'Array view · click an element to select' : 'Select mode';
    document.querySelector('.canvas-hint').textContent = isArray ? 'Select an element to update or remove it' : 'Scroll to zoom · Drag canvas to pan';
    arrayState.searchOpen = false;
    setExplanation('How it works', isArray ? 'Create or generate an array, then choose a sorting or search algorithm.' : 'Choose an algorithm to see its procedure and results here.', [], 'Ready');
    render();
  }
  $('data-structure-select').addEventListener('change', event => switchStructure(event.target.value));
  $('create-array').onclick = () => {
    if (arrayState.values.length) { toast('Remove the current elements before creating a new array', 'error'); return; }
    arrayState.values = [0];
    arrayState.selected = 0;
    setExplanation('Array created', 'An array with one numeric element is ready.', [{ text: 'Create an array containing one element.', complete: true }, { text: 'Select the element to update its value.', active: true }], 'Complete');
    render();
    toast('Array created', 'success');
  };
  $('append-array').onclick = () => {
    const input = $('append-value');
    const value = Number(input.value);
    if (input.value.trim() === '' || !Number.isFinite(value)) { toast('Enter a valid number to append', 'error'); return; }
    arrayState.values.push(value);
    arrayState.selected = arrayState.values.length - 1;
    render();
    toast('Value appended', 'success');
  };
  $('remove-array').onclick = removeArrayValue;
  $('sample-array').onclick = () => {
    const length = Math.floor(Math.random() * 7) + 4;
    arrayState.values = Array.from({ length }, () => Math.floor(Math.random() * 100));
    arrayState.selected = null;
    setExplanation('Random array', `Generated ${length} numeric elements with values from 0 to 99.`, [{ text: 'Choose a random array length.', complete: true }, { text: 'Generate an integer from 0 to 99 for each element.', complete: true }, { text: 'Sort the array before using Binary search, or explore Bubble sort and Quicksort.', active: true }], 'Complete');
    render();
    toast('Random array generated', 'success');
  };
  $('array-form').onsubmit = event => {
    event.preventDefault();
    if (arrayState.selected === null) return;
    const input = $('array-value');
    const value = Number(input.value);
    if (input.value.trim() === '' || !Number.isFinite(value)) { toast('Enter a valid number', 'error'); return; }
    arrayState.values[arrayState.selected] = value;
    render();
    toast('Array value updated', 'success');
  };
  arrayCanvas.addEventListener('click', event => {
    const element = event.target.closest('[data-index]');
    if (!element) {
      arrayState.selected = null;
      render();
      return;
    }
    arrayState.selected = Number(element.dataset.index);
    render();
  });
  $('bubble-sort').onclick = () => {
    if (arrayState.values.length < 2) { toast('Create an array with at least two elements', 'error'); return; }
    let swaps = 0, passes = 0;
    for (let end = arrayState.values.length - 1; end > 0; end -= 1) {
      let swapped = false;
      passes += 1;
      for (let index = 0; index < end; index += 1) {
        if (arrayState.values[index] > arrayState.values[index + 1]) {
          [arrayState.values[index], arrayState.values[index + 1]] = [arrayState.values[index + 1], arrayState.values[index]];
          swaps += 1;
          swapped = true;
        }
      }
      if (!swapped) break;
    }
    arrayState.selected = null;
    setExplanation('Bubble sort', `Sorted ${arrayState.values.length} elements in ${passes} pass${passes === 1 ? '' : 'es'} with ${swaps} swap${swaps === 1 ? '' : 's'}.`, [{ text: 'Compare each adjacent pair of elements.', complete: true }, { text: 'Swap a pair when the left value is greater than the right value.', complete: true }, { text: 'Repeat passes until no swaps are needed.', active: true }], 'Complete');
    render();
    toast('Array sorted with Bubble sort', 'success');
  };
  $('quick-sort').onclick = () => {
    if (arrayState.values.length < 2) { toast('Create an array with at least two elements', 'error'); return; }
    const values = arrayState.values;
    const ranges = [[0, values.length - 1]];
    while (ranges.length) {
      let [low, high] = ranges.pop();
      while (low < high) {
        let left = low, right = high;
        const pivot = values[Math.floor((low + high) / 2)];
        while (left <= right) {
          while (values[left] < pivot) left += 1;
          while (values[right] > pivot) right -= 1;
          if (left <= right) {
            [values[left], values[right]] = [values[right], values[left]];
            left += 1;
            right -= 1;
          }
        }
        if (right - low > high - left) {
          if (low < right) ranges.push([low, right]);
          low = left;
        } else {
          if (left < high) ranges.push([left, high]);
          high = right;
        }
      }
    }
    arrayState.selected = null;
    setExplanation('Quicksort', `Sorted ${values.length} elements using partitioning around pivot values.`, [{ text: 'Choose a pivot value from the current range.', complete: true }, { text: 'Partition values so smaller values precede the pivot and larger values follow it.', complete: true }, { text: 'Repeat on each remaining range until sorted.', active: true }], 'Complete');
    render();
    toast('Array sorted with Quicksort', 'success');
  };
  $('binary-search').onclick = () => {
    arrayState.searchOpen = true;
    $('binary-search-error').textContent = '';
    $('binary-search-error').classList.add('hidden');
    render();
    $('binary-search-value').focus();
  };
  $('cancel-binary-search').onclick = () => {
    arrayState.searchOpen = false;
    $('binary-search-value').value = '';
    $('binary-search-error').textContent = '';
    $('binary-search-error').classList.add('hidden');
    render();
  };
  $('binary-search-form').onsubmit = event => {
    event.preventDefault();
    const input = $('binary-search-value');
    const query = Number(input.value);
    if (input.value.trim() === '' || !Number.isFinite(query)) {
      $('binary-search-error').textContent = 'Enter a valid number to search for.';
      $('binary-search-error').classList.remove('hidden');
      return;
    }
    if (arrayState.values.some((value, index, values) => index > 0 && value < values[index - 1])) {
      setExplanation('Binary search', 'The search failed because the array is not sorted in ascending order.', [{ text: 'Binary search requires an array sorted in ascending order.', complete: true }, { text: 'Sort the array, then submit the query again.', active: true }], 'Search failed');
      $('binary-search-error').textContent = 'Binary search failed: the array is not sorted in ascending order.';
      $('binary-search-error').classList.remove('hidden');
      render();
      return;
    }
    let low = 0, high = arrayState.values.length - 1, comparisons = 0, found = -1;
    while (low <= high) {
      const middle = Math.floor((low + high) / 2);
      comparisons += 1;
      if (arrayState.values[middle] === query) { found = middle; break; }
      if (arrayState.values[middle] < query) low = middle + 1;
      else high = middle - 1;
    }
    arrayState.selected = found >= 0 ? found : null;
    arrayState.searchOpen = false;
    input.value = '';
    $('binary-search-error').textContent = '';
    $('binary-search-error').classList.add('hidden');
    setExplanation(
      'Binary search',
      found >= 0 ? `Found ${query} at index ${found} after ${comparisons} comparison${comparisons === 1 ? '' : 's'}.` : `${query} was not found after ${comparisons} comparison${comparisons === 1 ? '' : 's'}.`,
      [{ text: 'Check that the array is sorted in ascending order.', complete: true }, { text: 'Compare the query with the middle element and discard half of the remaining range.', complete: true }, { text: found >= 0 ? `Result: ${query} is at index ${found}.` : `Result: ${query} is not in the array.`, active: true }],
      found >= 0 ? 'Found' : 'Not found'
    );
    render();
    toast(found >= 0 ? `Value found at index ${found}` : 'Value not found', 'success');
  };
  render();
})();
