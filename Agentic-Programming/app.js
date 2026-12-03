(() => {
  const svg = document.querySelector('#graph-canvas'), nodesLayer = document.querySelector('#nodes-layer'), edgesLayer = document.querySelector('#edges-layer');
  const state = { nodes: [], edges: [], selected: null, mode: 'select', nextId: 1, edgeStart: null, dragging: null };
  const colors = ['#6d8cff','#ff7d91','#62d5b1','#c488ff','#f4b860'];
  const $ = id => document.getElementById(id);
  const point = e => { const p = svg.createSVGPoint(); p.x=e.clientX; p.y=e.clientY; const s=p.matrixTransform(svg.getScreenCTM().inverse()); return {x:Math.max(35,Math.min(965,s.x)),y:Math.max(45,Math.min(605,s.y))}; };
  function toast(message){const t=$('toast');t.textContent=message;t.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('show'),2200)}
  function nodeById(id){return state.nodes.find(n=>n.id===id)}
  function render(){
    $('node-count').textContent=state.nodes.length;$('edge-count').textContent=state.edges.length;$('canvas-empty').classList.toggle('hidden',state.nodes.length>0);
    edgesLayer.innerHTML=state.edges.map(e=>{const a=nodeById(e.from),b=nodeById(e.to);if(!a||!b)return '';const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len;const x1=a.x+ux*29,y1=a.y+uy*29,x2=b.x-ux*29,y2=b.y-uy*29;return `<g data-edge="${e.id}"><line class="edge ${state.selected?.type==='edge'&&state.selected.id===e.id?'selected':''}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${e.directed?'marker-end="url(#arrow)"':''}/><text class="edge-label" x="${(x1+x2)/2}" y="${(y1+y2)/2-7}" text-anchor="middle">${e.weight}</text></g>`}).join('');
    nodesLayer.innerHTML=state.nodes.map(n=>`<g class="node ${state.selected?.type==='node'&&state.selected.id===n.id?'selected':''}" data-node="${n.id}" transform="translate(${n.x},${n.y})"><circle r="27" fill="${n.color}"/><text y="4">${escapeHtml(n.label)}</text><text class="node-id">${n.id}</text></g>`).join('');
    $('mode-label').textContent=state.mode==='edge'?'Add edge mode · choose a source node':state.mode==='node'?'Add node mode':'Select mode'; updateInspector();
  }
  const escapeHtml=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function select(type,id){state.selected={type,id};render()}
  function updateInspector(){const s=state.selected;$('empty-inspector').classList.toggle('hidden',!!s);$('node-form').classList.toggle('hidden',!s||s.type!=='node');$('edge-form').classList.toggle('hidden',!s||s.type!=='edge');$('delete-selected').classList.toggle('hidden',!s);$('selection-type').textContent=s?(s.type==='node'?'Node selected':'Edge selected'):'Nothing selected';if(!s)return;if(s.type==='node'){const n=nodeById(s.id);$('node-label').value=n.label;$('node-color').value=n.color}else{const e=state.edges.find(x=>x.id===s.id);$('edge-weight').value=e.weight;$('edge-directed').checked=e.directed}}
  function addNode(x=180+Math.random()*640,y=150+Math.random()*390){const id=`N${state.nextId++}`;state.nodes.push({id,label:id,color:colors[(state.nextId-2)%colors.length],x,y});select('node',id);toast(`${id} added`)}
  function uniqueEdgeId(){let i=1;while(state.edges.some(e=>e.id===`E${i}`))i++;return `E${i}`}
  function sampleGraph(){
    state.nodes=[];state.edges=[];state.selected=null;state.mode='select';state.edgeStart=null;state.nextId=1;
    const layout=[[210,170],[500,130],[790,180],[180,430],[500,500],[820,420]];
    layout.forEach(([x,y])=>addNode(x,y));
    const links=[[0,1],[1,2],[0,3],[0,4],[1,4],[1,5],[2,5],[3,4],[4,5],[2,4],[1,3]];
    links.forEach(([a,b])=>state.edges.push({id:uniqueEdgeId(),from:state.nodes[a].id,to:state.nodes[b].id,weight:Math.floor(Math.random()*19)+1,directed:false}));
    state.selected=null;render();toast('Weighted sample graph generated')
  }
  function simplifyGraph(){
    if(state.nodes.length<2||state.edges.length===0){toast('Add a connected graph first');return}
    const parent=new Map(state.nodes.map(n=>[n.id,n.id]));
    const find=id=>{while(parent.get(id)!==id){parent.set(id,parent.get(parent.get(id)));id=parent.get(id)}return id};
    const union=(a,b)=>{a=find(a);b=find(b);if(a===b)return false;parent.set(a,b);return true};
    const chosen=[];[...state.edges].sort((a,b)=>a.weight-b.weight).forEach(edge=>{if(union(edge.from,edge.to))chosen.push(edge)});
    if(chosen.length<state.nodes.length-1){toast('MST needs a connected graph');return}
    state.edges=chosen;state.selected=null;render();toast(`Minimum spanning tree: ${chosen.length} edges`)
  }
  function removeSelected(){const s=state.selected;if(!s)return;if(s.type==='node'){state.nodes=state.nodes.filter(n=>n.id!==s.id);state.edges=state.edges.filter(e=>e.from!==s.id&&e.to!==s.id)}else state.edges=state.edges.filter(e=>e.id!==s.id);state.selected=null;render();toast('Selection deleted')}
  $('add-node').onclick=()=>{state.mode='node';addNode();state.mode='select';render()};$('add-edge').onclick=()=>{if(state.nodes.length<2){toast('Add at least two nodes first');return}state.mode='edge';state.edgeStart=null;render()};$('sample-graph').onclick=sampleGraph;$('simplify-graph').onclick=simplifyGraph;$('clear-graph').onclick=()=>{if(!state.nodes.length)return;state.nodes=[];state.edges=[];state.selected=null;render();toast('Graph cleared')};$('fit-graph').onclick=()=>{if(!state.nodes.length){toast('There is nothing to fit');return}const xs=state.nodes.map(n=>n.x),ys=state.nodes.map(n=>n.y),minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys),sx=760/Math.max(1,maxX-minX),sy=430/Math.max(1,maxY-minY),scale=Math.min(sx,sy,1);state.nodes.forEach(n=>{n.x=500+(n.x-(minX+maxX)/2)*scale;n.y=325+(n.y-(minY+maxY)/2)*scale});render();toast('Graph fitted to canvas')};$('delete-selected').onclick=removeSelected;
  $('node-form').onsubmit=e=>{e.preventDefault();const n=nodeById(state.selected.id);n.label=$('node-label').value.trim()||n.id;n.color=$('node-color').value;render();toast('Node updated')};$('edge-form').onsubmit=e=>{e.preventDefault();const edge=state.edges.find(x=>x.id===state.selected.id);edge.weight=Number($('edge-weight').value)||0;edge.directed=$('edge-directed').checked;render();toast('Edge updated')};
  svg.addEventListener('click',e=>{if(e.target===svg||e.target.classList.contains('canvas-grid')){state.selected=null;render();return}const node=e.target.closest('[data-node]');if(node){const id=node.dataset.node;if(state.mode==='edge'){if(!state.edgeStart){state.edgeStart=id;toast('Now choose a destination node')}else if(state.edgeStart!==id){const edge={id:uniqueEdgeId(),from:state.edgeStart,to:id,weight:1,directed:false};state.edges.push(edge);state.mode='select';state.edgeStart=null;select('edge',edge.id);toast('Edge added')}}else select('node',id);return}const edge=e.target.closest('[data-edge]');if(edge)select('edge',edge.dataset.edge)});
  nodesLayer.addEventListener('pointerdown',e=>{const g=e.target.closest('[data-node]');if(!g||state.mode==='edge')return;const n=nodeById(g.dataset.node);state.dragging={n,offset:point(e)};g.setPointerCapture?.(e.pointerId)});svg.addEventListener('pointermove',e=>{if(!state.dragging)return;const p=point(e),n=state.dragging.n;n.x=p.x;n.y=p.y;render()});svg.addEventListener('pointerup',()=>state.dragging=null);
  document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('add-node').focus()}if(e.key==='Delete'||e.key==='Backspace')removeSelected()});
  render();
})();
