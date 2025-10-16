// --- 1. SCENE SETUP ---
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true });

renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);
renderer.setClearColor(0xadd8e6); // Light blue for a clearer day sky
renderer.shadowMap.enabled = true; // Enable shadows for realism
renderer.shadowMap.type = THREE.PCFSoftShadowMap; // Softer shadows

// Add fog for atmospheric depth
scene.fog = new THREE.Fog(0xadd8e6, 50, 200);

// --- 2. CAMERA CONTROLS ---
const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08; // Slightly more damped
controls.screenSpacePanning = false;
controls.minDistance = 10;
controls.maxDistance = 150;
controls.maxPolarAngle = Math.PI / 2 - 0.1; // Prevent camera from going under ground

camera.position.set(30, 25, 40); // Initial view for a professional feel
controls.target.set(0, 5, 0); // Look at a point slightly above ground in the center
controls.update();

// --- 3. ADVANCED LIGHTING ---

// Hemisphere light for subtle overall ambient light (sky/ground colors)
const hemisphereLight = new THREE.HemisphereLight(0xffffff, 0x444444, 1.5); // Sky color, ground color, intensity
scene.add(hemisphereLight);

// Directional light for the "Sun" - casts shadows
const sunLight = new THREE.DirectionalLight(0xffd700, 2); // Gold color for sun
sunLight.position.set(50, 60, 30); // Position high and off-center
sunLight.castShadow = true; // Enable this light to cast shadows

// Shadow camera settings for better quality
sunLight.shadow.mapSize.width = 2048;
sunLight.shadow.mapSize.height = 2048;
sunLight.shadow.camera.near = 0.5;
sunLight.shadow.camera.far = 150;
sunLight.shadow.camera.left = -60;
sunLight.shadow.camera.right = 60;
sunLight.shadow.camera.top = 60;
sunLight.shadow.camera.bottom = -60;
scene.add(sunLight);

// Optional: A visual representation of the sun (sphere)
const sunSphere = new THREE.Mesh(
    new THREE.SphereGeometry(5, 32, 32),
    new THREE.MeshBasicMaterial({ color: 0xffd700, emissive: 0xffd700, emissiveIntensity: 0.5 })
);
sunSphere.position.copy(sunLight.position);
scene.add(sunSphere);

// --- 4. GROUND ---
const groundGeometry = new THREE.PlaneGeometry(200, 200);
// Use MeshStandardMaterial for better light interaction
const groundMaterial = new THREE.MeshStandardMaterial({ 
    color: 0x6B8E23, // Olive Drab for a city park feel
    roughness: 0.8,
    metalness: 0.1 
});
const ground = new THREE.Mesh(groundGeometry, groundMaterial);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true; // Ground can receive shadows
scene.add(ground);

// --- 5. BUILDINGS (More complex with windows) ---

const buildingMaterials = [
    new THREE.MeshStandardMaterial({ color: 0x4A4A4A, roughness: 0.7, metalness: 0.2 }), // Dark grey concrete
    new THREE.MeshStandardMaterial({ color: 0x708090, roughness: 0.6, metalness: 0.1 }), // Slate grey
    new THREE.MeshStandardMaterial({ color: 0x8B4513, roughness: 0.8, metalness: 0.05 }), // Brick like
    new THREE.MeshStandardMaterial({ color: 0xB0C4DE, roughness: 0.5, metalness: 0.3 }), // Light steel blue
    new THREE.MeshStandardMaterial({ color: 0x5F9EA0, roughness: 0.7, metalness: 0.15 }), // Cadet Blue
];

const windowMaterial = new THREE.MeshStandardMaterial({ 
    color: 0x87CEEB, // Light blue for reflective glass
    transparent: true, 
    opacity: 0.7, 
    roughness: 0.2, 
    metalness: 0.8 // Shiny glass
});
const litWindowMaterial = new THREE.MeshStandardMaterial({
    color: 0xFFA500, // Orange for lit windows
    emissive: 0xFFA500,
    emissiveIntensity: 0.2,
    roughness: 0.2, 
    metalness: 0.8
});

function createDetailedBuilding(x, z, height, width, depth, materialIndex) {
    const buildingColor = buildingMaterials[materialIndex || 0];
    const buildingGeometry = new THREE.BoxGeometry(width, height, depth);
    const buildingMesh = new THREE.Mesh(buildingGeometry, buildingColor);
    buildingMesh.position.set(x, height / 2, z);
    buildingMesh.castShadow = true;
    buildingMesh.receiveShadow = true;
    scene.add(buildingMesh);

    // Add windows
    const windowWidth = width * 0.15;
    const windowHeight = height * 0.1;
    const windowDepth = 0.1; // Slight depth for realism
    const windowSpacingX = width * 0.2;
    const windowSpacingY = height * 0.15;

    for (let i = -Math.floor(width / windowSpacingX / 2); i <= Math.floor(width / windowSpacingX / 2); i++) {
        for (let j = -Math.floor(height / windowSpacingY / 2); j < Math.floor(height / windowSpacingY / 2); j++) {
            // Randomly choose if a window is lit or not
            const currentWindowMaterial = Math.random() < 0.1 ? litWindowMaterial : windowMaterial; 
            const windowGeometry = new THREE.BoxGeometry(windowWidth, windowHeight, windowDepth);
            const windowMesh = new THREE.Mesh(windowGeometry, currentWindowMaterial);

            // Position relative to building center
            windowMesh.position.set(
                x + i * windowSpacingX, 
                height / 2 + j * windowSpacingY, 
                z + depth / 2 + windowDepth / 2 // Front face
            );
            windowMesh.castShadow = true;
            scene.add(windowMesh);

            // Back face windows
            const windowMeshBack = new THREE.Mesh(windowGeometry, currentWindowMaterial);
            windowMeshBack.position.set(
                x + i * windowSpacingX, 
                height / 2 + j * windowSpacingY, 
                z - depth / 2 - windowDepth / 2 // Back face
            );
            windowMeshBack.rotation.y = Math.PI; // Face outwards
            windowMeshBack.castShadow = true;
            scene.add(windowMeshBack);
            
            // Side face windows (example for one side)
            if (width > depth + 1) { // Only add if building is wide enough
                 const windowMeshSide = new THREE.Mesh(windowGeometry, currentWindowMaterial);
                 windowMeshSide.position.set(
                     x + width / 2 + windowDepth / 2, 
                     height / 2 + j * windowSpacingY, 
                     z + i * windowSpacingX 
                 );
                 windowMeshSide.rotation.y = Math.PI / 2; // Face outwards
                 windowMeshSide.castShadow = true;
                 scene.add(windowMeshSide);
            }
        }
    }
}

// Generate a more substantial city
const cityGridSize = 5; // Number of buildings in a grid row/column
const buildingSpacing = 15; // Space between building centers

for (let i = -cityGridSize; i <= cityGridSize; i++) {
    for (let j = -cityGridSize; j <= cityGridSize; j++) {
        if (Math.random() < 0.7) { // Don't place a building everywhere for variety
            const height = Math.random() * 25 + 5; // Buildings from 5 to 30 units tall
            const width = Math.random() * 5 + 3;  // Buildings from 3 to 8 units wide
            const depth = Math.random() * 5 + 3;  // Buildings from 3 to 8 units deep
            const materialIndex = Math.floor(Math.random() * buildingMaterials.length);
            
            createDetailedBuilding(i * buildingSpacing + (Math.random()-0.5)*5, 
                                  j * buildingSpacing + (Math.random()-0.5)*5, 
                                  height, width, depth, materialIndex);
        }
    }
}


// --- 6. TREES (More realistic) ---
function createRealisticTree(x, z, scale = 1) {
    // Trunk
    const trunkGeometry = new THREE.CylinderGeometry(0.5 * scale, 0.7 * scale, 5 * scale, 8);
    const trunkMaterial = new THREE.MeshStandardMaterial({ color: 0x5C4033, roughness: 0.9 });
    const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
    trunk.position.set(x, (5 * scale) / 2 - 0.5, z);
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    scene.add(trunk);

    // Leaves (multiple spheres for a bushier look)
    const leafMaterial = new THREE.MeshStandardMaterial({ color: 0x228B22, roughness: 0.7, metalness: 0.1 });
    const leafCluster = new THREE.Group();

    for(let i=0; i<5; i++) {
        const sphereGeometry = new THREE.SphereGeometry(2 * scale * (Math.random() * 0.5 + 0.75), 16, 16);
        const sphere = new THREE.Mesh(sphereGeometry, leafMaterial);
        sphere.position.set(
            (Math.random() - 0.5) * 2 * scale,
            (Math.random() * 2 + 1) * scale,
            (Math.random() - 0.5) * 2 * scale
        );
        sphere.castShadow = true;
        sphere.receiveShadow = true;
        leafCluster.add(sphere);
    }
    leafCluster.position.set(x, 5 * scale, z);
    scene.add(leafCluster);
}

// Place a few more prominent trees
createRealisticTree(-30, -30, 2);
createRealisticTree(25, 30, 1.5);
createRealisticTree(-10, 20, 1);
createRealisticTree(35, -15, 1.8);
createRealisticTree(0, -35, 1.2);


// --- 7. RENDER LOOP ---
function animate() {
    requestAnimationFrame(animate);

    controls.update(); // Only update camera controls, nothing else moves

    renderer.render(scene, camera);
}

// --- 8. RESIZE HANDLER ---
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

animate(); // Start the 3D rendering loop