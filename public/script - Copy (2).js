// Properties
//*****************************************************************

var cameraParams = {
    near: 1,
    far: 80000,
    fov: 45,
    aspectRatio: window.innerWidth/window.innerHeight,  
    atX: 0,
    atY: 0,
    atZ: 0,
    eyeX: 0,
    eyeY: 100, 
    eyeZ: 600, 
    upX: 0,
    upY: 0,
    upZ: 0
};


var orbitingMeshParamsOLD = [
    {
        size: 8,
        distance: 55,
        orbitSpeed: 5,
        color: 0x0C51F2,
        emissiveColor: 0x527AD7
    },
    {
        size: 10,
        distance: 75,
        orbitSpeed: 10,
        color: 0x0C51F2,
        emissiveColor: 0x527AD7
    },
    {
        size: 12,
        distance: 100,
        orbitSpeed: 18,
        color: 0x0C51F2,
        emissiveColor: 0x527AD7
    },
    {
        size: 9,
        distance: 125,
        orbitSpeed: 27,
        color: 0x0C51F2,
        emissiveColor: 0x527AD7
    },
    {
        size: 20,
        distance: 180,
        orbitSpeed: 85,
        color: 0x0C51F2,
        emissiveColor: 0x527AD7
    },
    {
        size: 18,
        distance: 230,
        orbitSpeed: 95,
        color: 0x0C51F2,
        emissiveColor: 0x527AD7
    },
    {
        size: 15,
        distance: 280,
        orbitSpeed: 105,
        color: 0x0C51F2,
        emissiveColor: 0x527AD7
    },
    {
        size: 14,
        distance: 335,
        orbitSpeed: 115,
        color: 0x0C51F2,
        emissiveColor: 0x527AD7
    }
];


var orbitRings = [
    {
        distance: 100,
        meshes: [
            { size: 8, orbitSpeed: 10, offset: 0 },
            { size: 10, orbitSpeed: 10, offset: Math.PI },
            { size: 7, orbitSpeed: 10, offset: Math.PI/2 }
        ]
    },
    {
        distance: 200,
        meshes: [
            { size: 12, orbitSpeed: 20, offset: 0 },
            { size: 15, orbitSpeed: 20, offset: Math.PI * 2/3 },
            { size: 11, orbitSpeed: 20, offset: Math.PI * 4/3 },
            { size: 9, orbitSpeed: 20, offset: Math.PI/3 }
        ]
    },
    {
        distance: 300,
        meshes: [
            { size: 18, orbitSpeed: 30, offset: 0 },
            { size: 14, orbitSpeed: 30, offset: Math.PI/2 },
            { size: 16, orbitSpeed: 30, offset: Math.PI },
            { size: 13, orbitSpeed: 30, offset: Math.PI * 3/2 },
            { size: 15, orbitSpeed: 30, offset: Math.PI/4 }
        ]
    }
];

// Create the 3 orbit lines and their meshes
//var orbitingMeshes = [];

/*
orbitRings.forEach(function(ring) {
    // Create one orbit line for this distance
    createOrbitLine(ring.distance);
    
    // Create multiple meshes on this orbit
    ring.meshes.forEach(function(meshData) {
        var mesh = createOrbitingMesh({
            size: meshData.size,
            distance: ring.distance,
            orbitSpeed: meshData.orbitSpeed,
            offset: meshData.offset,
            color: 0x0C51F2,
            emissiveColor: 0x527AD7
        });
        
        orbitingMeshes.push({
            mesh: mesh, 
            params: {
                distance: ring.distance,
                orbitSpeed: meshData.orbitSpeed,
                offset: meshData.offset
            }
        });
    });
});
*/


//*****************************************************************


var scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);

// Creating Camera
var camera = setupCamera(cameraParams);
scene.add(camera);

// Creating Renderer
var renderer = new THREE.WebGLRenderer({antialias: true, alpha: true});
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.setSize(window.innerWidth, window.innerHeight);
document.getElementById("canvas").appendChild(renderer.domElement);

// Creating Controls
var controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;

// Create central glowing sphere
var centerSphere = createCenterSphere();

// NOW create the 3 orbit lines and their meshes (moved here)
var orbitingMeshes = [];

orbitRings.forEach(function(ring) {
    createOrbitLine(ring.distance);
    
    ring.meshes.forEach(function(meshData) {
        var mesh = createOrbitingMesh({
            size: meshData.size,
            distance: ring.distance,
            orbitSpeed: meshData.orbitSpeed,
            offset: meshData.offset,
            color: 0x0C51F2,
            emissiveColor: 0x527AD7
        });
        
        orbitingMeshes.push({
            mesh: mesh, 
            params: {
                distance: ring.distance,
                orbitSpeed: meshData.orbitSpeed,
                offset: meshData.offset
            }
        });
    });
});

// Creating Lights
var ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
scene.add(ambientLight);

var pointLight = new THREE.PointLight(0x0C51F2, 2, 500);
pointLight.position.set(0, 0, 0);
scene.add(pointLight);

// Additional lights for better glow effect
var pointLight2 = new THREE.PointLight(0x527AD7, 1, 300);
pointLight2.position.set(100, 50, 100);
scene.add(pointLight2);

// Animating
updateState();

// Functions ********************************************************************************

// Creates and returns a camera with the desired parameters
function setupCamera(cameraParameters) {
    var cp = cameraParameters;
    var camera = new THREE.PerspectiveCamera(cp.fov, cp.aspectRatio, cp.near, cp.far);
    camera.position.set(cp.eyeX, cp.eyeY, cp.eyeZ);
    camera.lookAt(new THREE.Vector3(cp.atX, cp.atY, cp.atZ));
    return camera;
}

// Creates the central glowing sphere
function createCenterSphere() {
    var geometry = new THREE.SphereGeometry(30, 32, 32);
    var material = new THREE.MeshPhongMaterial({
        color: 0x0C51F2,
        emissive: 0x527AD7,
        emissiveIntensity: 0.8,
        transparent: true,
        opacity: 0.9
    });
    
    var sphere = new THREE.Mesh(geometry, material);
    sphere.position.set(0, 0, 0);
    scene.add(sphere);
    
    // Add inner glow sphere
    var glowGeometry = new THREE.SphereGeometry(32, 32, 32);
    var glowMaterial = new THREE.MeshBasicMaterial({
        color: 0x527AD7,
        transparent: true,
        opacity: 0.3,
        side: THREE.BackSide
    });
    var glowSphere = new THREE.Mesh(glowGeometry, glowMaterial);
    scene.add(glowSphere);
    
    return sphere;
}

// Creates a circular orbiting mesh with glow effect
function createOrbitingMesh(params) {
    var geometry = new THREE.SphereGeometry(params.size, 32, 32);
    
    // Main material with emissive glow
    var material = new THREE.MeshPhongMaterial({
        color: params.color,
        emissive: params.emissiveColor,
        emissiveIntensity: 0.6,
        transparent: true,
        opacity: 0.85,
        shininess: 100
    });
    
    var mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(params.distance, 0, 0);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
    
    // Add outer glow effect
    var glowGeometry = new THREE.SphereGeometry(params.size * 1.2, 32, 32);
    var glowMaterial = new THREE.MeshBasicMaterial({
        color: params.emissiveColor,
        transparent: true,
        opacity: 0.2,
        side: THREE.BackSide
    });
    var glowMesh = new THREE.Mesh(glowGeometry, glowMaterial);
    mesh.add(glowMesh);
    
    return mesh;
}

// Creates a circular orbit line
function createOrbitLine__(radius) {
    var orbitGeom = new THREE.RingGeometry(radius - 0.5, radius + 0.5, 100);
    var orbitMaterial = new THREE.MeshBasicMaterial({
        color: 0x0C51F2,
        transparent: true,
        opacity: 0.3,
        side: THREE.DoubleSide
    });
    var orbit = new THREE.Mesh(orbitGeom, orbitMaterial);
    orbit.rotation.x = Math.PI / 2;
    scene.add(orbit);
    
    return orbit;
}

function createOrbitLine(radius) {
    var orbitGroup = new THREE.Group();
    
    // Create multiple rings to simulate blur effect
    var layers = [
        { width: 15, opacity: 0.01 },   // Outermost blur (15px equivalent)
        { width: 10, opacity: 0.02 },   
        { width: 6, opacity: 0.03 },    
        { width: 3, opacity: 0.04 },    
        { width: 1.5, opacity: 0.06 },  
        { width: 0.8, opacity: 0.08 },  
        { width: 0.4, opacity: 0.1 }     // Core (rgba(255,255,255,0.1))
    ];
    
    layers.forEach(function(layer) {
        var orbitGeom = new THREE.RingGeometry(
            radius - layer.width, 
            radius + layer.width, 
            100
        );
        var orbitMaterial = new THREE.MeshBasicMaterial({
            color: 0xFFFFFF,  // White
            transparent: true,
            opacity: layer.opacity,
            side: THREE.DoubleSide,
            depthWrite: false,
            blending: THREE.NormalBlending  // Normal blending for background effect
        });
        var orbit = new THREE.Mesh(orbitGeom, orbitMaterial);
        orbit.rotation.x = Math.PI / 2;
        orbitGroup.add(orbit);
    });
    
    scene.add(orbitGroup);
    return orbitGroup;
}

function animateOrbitingMesh(meshData, time) {
    var mesh = meshData.mesh;
    var params = meshData.params;
    var radius = params.distance;
    var value = params.orbitSpeed * 500;
    var offset = params.offset || 0;
    
    // Orbit around center with offset for spacing
    mesh.position.x = Math.cos((time / value) + offset) * radius;
    mesh.position.z = Math.sin((time / value) + offset) * radius;
    
    // Self rotation
    mesh.rotation.y += 0.01;
    
    // Pulsing glow effect
    var pulse = Math.sin(time * 0.001) * 0.2 + 0.6;
    mesh.material.emissiveIntensity = pulse;
}

// Update function for animation loop
function updateState() {
    var time = Date.now();
    
    // Animate center sphere
    if (centerSphere) {
        centerSphere.rotation.y += 0.002;
        // Pulsing effect for center
        var pulse = Math.sin(time * 0.001) * 0.2 + 0.8;
        centerSphere.material.emissiveIntensity = pulse;
    }
    
    // Animate all orbiting meshes
    orbitingMeshes.forEach(function(meshData) {
        animateOrbitingMesh(meshData, time);
    });
    
    controls.update();
    renderer.render(scene, camera);
    
    requestAnimationFrame(updateState);
}

// Handle window resize
window.addEventListener('resize', function() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});