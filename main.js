// Initialize Three.js scene
const init3DScene = () => {
  const container = document.getElementById('3d-view');
  
  // Scene
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf0f0f0);
  
  // Camera
  const camera = new THREE.PerspectiveCamera(
    75, 
    container.clientWidth / container.clientHeight, 
    0.1, 
    1000
  );
  camera.position.set(10, 10, 10);
  camera.lookAt(0, 0, 0);
  
  // Renderer
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  container.appendChild(renderer.domElement);
  
  // Lights
  const ambientLight = new THREE.AmbientLight(0x404040);
  scene.add(ambientLight);
  
  const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
  directionalLight.position.set(1, 1, 1);
  scene.add(directionalLight);
  
  // Grid helper
  const gridHelper = new THREE.GridHelper(20, 20);
  scene.add(gridHelper);
  
  // Store scene objects
  const state = {
    scene,
    camera,
    renderer,
    objects: [],
    currentShape: null
  };
  
  // Animation loop
  const animate = () => {
    requestAnimationFrame(animate);
    renderer.render(scene, camera);
  };
  animate();
  
  return state;
};

// Initialize drag and drop
const initDragAndDrop = (threeState) => {
  const shapeOptions = document.querySelectorAll('.shape-option');
  const canvas = document.getElementById('2d-view');
  
  // Create SVG for 2D view
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute('width', '100%');
  svg.setAttribute('height', '100%');
  svg.setAttribute('viewBox', '0 0 200 200');
  canvas.appendChild(svg);
  
  // Add grid to SVG
  const drawGrid = () => {
    for (let x = 0; x <= 200; x += 10) {
      const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      line.setAttribute('x1', x);
      line.setAttribute('y1', 0);
      line.setAttribute('x2', x);
      line.setAttribute('y2', 200);
      line.setAttribute('stroke', '#eee');
      svg.appendChild(line);
    }
    for (let y = 0; y <= 200; y += 10) {
      const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      line.setAttribute('x1', 0);
      line.setAttribute('y1', y);
      line.setAttribute('x2', 200);
      line.setAttribute('y2', y);
      line.setAttribute('stroke', '#eee');
      svg.appendChild(line);
    }
  };
  drawGrid();
  
  // Make shapes draggable
  shapeOptions.forEach(shape => {
    shape.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('shape', shape.dataset.shape);
      shape.classList.add('dragging');
    });
    
    shape.addEventListener('dragend', () => {
      shape.classList.remove('dragging');
    });
  });
  
  // Make canvas a drop target
  canvas.addEventListener('dragover', (e) => {
    e.preventDefault();
    canvas.classList.add('drop-target');
  });
  
  canvas.addEventListener('dragleave', () => {
    canvas.classList.remove('drop-target');
  });
  
  canvas.addEventListener('drop', (e) => {
    e.preventDefault();
    canvas.classList.remove('drop-target');
    
    const shapeType = e.dataTransfer.getData('shape');
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 200;
    const y = ((e.clientY - rect.top) / rect.height) * 200;
    
    addShape(shapeType, x, y, threeState, svg);
  });
};

// Add shape to both 2D and 3D views
const addShape = (shapeType, x, y, threeState, svg) => {
  // Add to 2D view
  const svgShape = createSVGShape(shapeType, x, y);
  svg.appendChild(svgShape);
  
  // Add to 3D view
  const threeShape = create3DShape(shapeType, x, y);
  threeState.scene.add(threeShape);
  threeState.objects.push(threeShape);
};

// Create SVG shape
const createSVGShape = (type, x, y) => {
  let shape;
  const size = 15;
  const color = getShapeColor(type);
  
  switch(type) {
    case 'square':
      shape = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      shape.setAttribute('width', size);
      shape.setAttribute('height', size);
      break;
    case 'ushape':
      shape = document.createElementNS("http://www.w3.org/2000/svg", "path");
      shape.setAttribute('d', `M ${x} ${y} L ${x} ${y+size} L ${x+size/3} ${y+size} L ${x+size/3} ${y+size/3} L ${x+2*size/3} ${y+size/3} L ${x+2*size/3} ${y+size} L ${x+size} ${y+size} L ${x+size} ${y} Z`);
      break;
    case 'lshape':
      shape = document.createElementNS("http://www.w3.org/2000/svg", "path");
      shape.setAttribute('d', `M ${x} ${y} L ${x} ${y+size} L ${x+size/3} ${y+size} L ${x+size/3} ${y+size/3} L ${x+size} ${y+size/3} L ${x+size} ${y} Z`);
      break;
    case 'tshape':
      shape = document.createElementNS("http://www.w3.org/2000/svg", "path");
      shape.setAttribute('d', `M ${x} ${y} L ${x} ${y+size/3} L ${x-size/3} ${y+size/3} L ${x-size/3} ${y+size} L ${x+size/3} ${y+size} L ${x+size/3} ${y+size/3} L ${x+size} ${y+size/3} L ${x+size} ${y} Z`);
      break;
    case 'door':
      shape = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      shape.setAttribute('width', size/2);
      shape.setAttribute('height', size);
      break;
    case 'wall':
      shape = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      shape.setAttribute('width', size);
      shape.setAttribute('height', size/4);
      break;
  }
  
  shape.setAttribute('fill', color);
  shape.setAttribute('stroke', '#333');
  shape.setAttribute('stroke-width', '0.5');
  shape.setAttribute('transform', `translate(${x - size/2}, ${y - size/2})`);
  
  return shape;
};

// Create 3D shape
const create3DShape = (type, x, y) => {
  let geometry;
  const color = new THREE.Color(getShapeColor(type));
  const material = new THREE.MeshPhongMaterial({ color });
  
  // Convert 2D coordinates to 3D space
  const posX = (x / 200) * 20 - 10;
  const posZ = (y / 200) * 20 - 10;
  
  switch(type) {
    case 'square':
      geometry = new THREE.BoxGeometry(1, 0.2, 1);
      break;
    case 'ushape':
      geometry = new THREE.BoxGeometry(1, 0.2, 1);
      // More complex geometry would be needed for exact U shape
      break;
    case 'lshape':
      geometry = new THREE.BoxGeometry(1, 0.2, 1);
      // More complex geometry would be needed for exact L shape
      break;
    case 'tshape':
      geometry = new THREE.BoxGeometry(1, 0.2, 1);
      // More complex geometry would be needed for exact T shape
      break;
    case 'door':
      geometry = new THREE.BoxGeometry(0.5, 2, 0.1);
      break;
    case 'wall':
      geometry = new THREE.BoxGeometry(2, 1, 0.2);
      break;
  }
  
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(posX, 0, posZ);
  
  return mesh;
};

// Helper function for shape colors
const getShapeColor = (type) => {
  const colors = {
    square: '#4fc3f7',
    ushape: '#81c784',
    lshape: '#ffb74d',
    tshape: '#ba68c8',
    door: '#8B4513',
    wall: '#aaaaaa'
  };
  return colors[type] || '#4fc3f7';
};

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  const threeState = init3DScene();
  initDragAndDrop(threeState);
  
  // Handle window resize
  window.addEventListener('resize', () => {
    threeState.camera.aspect = threeState.container.clientWidth / threeState.container.clientHeight;
    threeState.camera.updateProjectionMatrix();
    threeState.renderer.setSize(threeState.container.clientWidth, threeState.container.clientHeight);
  });
});