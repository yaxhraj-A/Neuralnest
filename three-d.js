export class ThreeDRenderer {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.objects = [];
        
        this.init();
    }
    
    init() {
        // Set up Three.js scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0xf0f0f0);
        
        // Camera
        this.camera = new THREE.PerspectiveCamera(
            75, 
            this.container.clientWidth / this.container.clientHeight, 
            0.1, 
            1000
        );
        this.camera.position.set(15, 15, 15);
        this.camera.lookAt(0, 0, 0);
        
        // Renderer
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(
            this.container.clientWidth, 
            this.container.clientHeight
        );
        this.container.appendChild(this.renderer.domElement);
        
        // Lights
        const ambientLight = new THREE.AmbientLight(0x404040);
        this.scene.add(ambientLight);
        
        const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
        directionalLight.position.set(1, 1, 1);
        this.scene.add(directionalLight);
        
        // Grid helper
        const gridHelper = new THREE.GridHelper(20, 20);
        this.scene.add(gridHelper);
        
        // Axes helper
        const axesHelper = new THREE.AxesHelper(5);
        this.scene.add(axesHelper);
        
        // Handle window resize
        window.addEventListener('resize', () => this.onWindowResize());
    }
    
    onWindowResize() {
        this.camera.aspect = this.container.clientWidth / this.container.clientHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(
            this.container.clientWidth, 
            this.container.clientHeight
        );
    }
    
    render(design) {
        // Clear previous objects
        this.objects.forEach(obj => this.scene.remove(obj));
        this.objects = [];
        
        if (!design) return;
        
        // Convert 2D design to 3D objects
        design.shapes.forEach(shape => {
            const geometry = this.createGeometryForShape(shape);
            const material = new THREE.MeshPhongMaterial({ 
                color: this.getColorForShape(shape.type),
                flatShading: true
            });
            
            const mesh = new THREE.Mesh(geometry, material);
            
            // Position the mesh
            mesh.position.x = shape.position.x - design.dimensions.width/2;
            mesh.position.z = shape.position.y - design.dimensions.height/2;
            
            // Rotate the mesh
            mesh.rotation.y = THREE.MathUtils.degToRad(shape.rotation);
            
            this.scene.add(mesh);
            this.objects.push(mesh);
        });
        
        // Animation loop
        const animate = () => {
            requestAnimationFrame(animate);
            this.renderer.render(this.scene, this.camera);
        };
        animate();
    }
    
    createGeometryForShape(shape) {
        switch (shape.type) {
            case 'square':
                return new THREE.BoxGeometry(
                    shape.size.width, 
                    0.2, 
                    shape.size.height
                );
                
            case 'wall':
                return new THREE.BoxGeometry(
                    shape.size.width, 
                    2.5, 
                    shape.size.height
                );
                
            case 'door':
                const doorGeometry = new THREE.BoxGeometry(
                    shape.size.width, 
                    2, 
                    shape.size.height
                );
                doorGeometry.translate(0, 1, 0); // Raise door off ground
                return doorGeometry;
                
            case 'ushape':
            case 'lshape':
            case 'tshape':
                // For complex shapes, use a combination of boxes
                const group = new THREE.Group();
                
                // Main part
                const main = new THREE.BoxGeometry(
                    shape.size.width, 
                    0.5, 
                    shape.size.height
                );
                const mainMesh = new THREE.Mesh(main);
                group.add(mainMesh);
                
                // Additional parts depending on shape
                if (shape.type === 'ushape') {
                    const left = new THREE.BoxGeometry(
                        shape.size.width/3, 
                        0.5, 
                        shape.size.height/3
                    );
                    const leftMesh = new THREE.Mesh(left);
                    leftMesh.position.set(
                        -shape.size.width/3, 
                        0, 
                        shape.size.height/3
                    );
                    group.add(leftMesh);
                    
                    const right = new THREE.BoxGeometry(
                        shape.size.width/3, 
                        0.5, 
                        shape.size.height/3
                    );
                    const rightMesh = new THREE.Mesh(right);
                    rightMesh.position.set(
                        shape.size.width/3, 
                        0, 
                        shape.size.height/3
                    );
                    group.add(rightMesh);
                }
                
                // Combine geometries
                const mergedGeometry = new THREE.BufferGeometry();
                group.updateMatrixWorld(true);
                group.traverse(child => {
                    if (child.isMesh) {
                        const geometry = child.geometry.clone();
                        geometry.applyMatrix4(child.matrixWorld);
                        mergedGeometry.merge(geometry);
                    }
                });
                
                return mergedGeometry;
        }
        
        return new THREE.BoxGeometry(1, 1, 1);
    }
    
    getColorForShape(shapeType) {
        const colors = {
            square: 0x4fc3f7,
            wall: 0xaaaaaa,
            door: 0x8B4513,
            ushape: 0x81c784,
            lshape: 0xffb74d,
            tshape: 0xba68c8
        };
        return colors[shapeType] || 0x4fc3f7;
    }
}