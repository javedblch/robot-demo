// Properties
//*****************************************************************

var galaxy;
var background;

var shootingStars = [];
var lastShootingStarTime = 0;

var cameraParams = {
    near: 1,
    far: 80000,
    fov: 45,
    aspectRatio: window.innerWidth/window.innerHeight,  
    atX: 0,
    atY: 0,
    atZ: 0,
    eyeX: 0,
    eyeY: 800,  // Increased from 500 to 800 - further away
    eyeZ: 0,     
    upX: 0,
    upY: 1,      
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


var orbitRings____ = [
    {
        distance: 175,
        meshes: [
            { size: 8, orbitSpeed: 10, offset: 0 },
            { size: 10, orbitSpeed: 10, offset: Math.PI },
            { size: 7, orbitSpeed: 10, offset: Math.PI/2 }
        ]
    },
    {
        distance: 240,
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


var orbitRings = [
    {
        distance: 195,  // Inner orbit - 3 meshes
        meshes: [
            { size: 30, orbitSpeed: 10, offset: 0, text: "Catalog &<br>Product<br>Data Hub" },
            { size: 30, orbitSpeed: 10, offset: Math.PI * 2/3, text: "Customer &<br>Order<br>Management" },
            { size: 30, orbitSpeed: 10, offset: Math.PI * 4/3, text: "Inventory &<br>Supply<br>Chain" }
        ]
    },
    {
        distance: 260,  // Middle orbit - 8 meshes
        meshes: [
            { size: 30, orbitSpeed: 20, offset: 0, text: "Finance &<br>Accounting<br>System" },
            { size: 30, orbitSpeed: 20, offset: Math.PI/4, text: "Marketing &<br>Campaign<br>Manager" },
            { size: 30, orbitSpeed: 20, offset: Math.PI/2, text: "Analytics &<br>Business<br>Intelligence" },
            { size: 30, orbitSpeed: 20, offset: Math.PI * 3/4, text: "HR &<br>Talent<br>Management" },
            { size: 30, orbitSpeed: 20, offset: Math.PI, text: "Sales &<br>CRM<br>Platform" },
            { size: 30, orbitSpeed: 20, offset: Math.PI * 5/4, text: "Support &<br>Service<br>Desk" },
            { size: 30, orbitSpeed: 20, offset: Math.PI * 3/2, text: "Workflow &<br>Process<br>Automation" },
            { size: 30, orbitSpeed: 20, offset: Math.PI * 7/4, text: "Document &<br>Content<br>Management" }
        ]
    },
    {
        distance: 320,  // Outer orbit - 1 mesh
        meshes: [
            { size: 30, orbitSpeed: 30, offset: 0, text: "Enterprise &<br>Integration<br>Hub" }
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

// Add this function at the end of your file, after all other functions
function createCenterText() {
    // Create a div container for the text
    var textContainer = document.createElement('div');
    textContainer.style.position = 'absolute';
    textContainer.style.width = '100%';
    textContainer.style.top = '50%';
    textContainer.style.left = '50%';
    textContainer.style.transform = 'translate(-50%, -50%)';
    textContainer.style.pointerEvents = 'none';
    textContainer.style.zIndex = '10';
    textContainer.style.textAlign = 'center';
    
    // First line - Platformz OS
    var line1 = document.createElement('div');
    line1.innerText = 'Platformz OS';
    line1.style.fontFamily = "'Bricolage Grotesque', sans-serif";
    line1.style.fontWeight = '700';
    line1.style.fontSize = '14px';
    line1.style.lineHeight = '12px';
    line1.style.letterSpacing = '0.1em';
    line1.style.color = '#FFFFFF';
    line1.style.marginBottom = '10px';
    line1.style.textShadow = '0 0 20px rgba(17, 84, 255, 0.8)';
    
    // Second line - Multi-line paragraph
    var line2 = document.createElement('div');
    line2.innerHTML = 'Unified Business<br>Operating<br>System';
    line2.style.fontFamily = "'Bricolage Grotesque', sans-serif";
    line2.style.fontWeight = '500';
    line2.style.fontSize = '10px';
    line2.style.lineHeight = '13px';
    line2.style.letterSpacing = '0.1em';
    line2.style.color = '#FFFFFF';
    line2.style.textShadow = '0 0 15px rgba(121, 40, 202, 0.6)';
    
    textContainer.appendChild(line1);
    textContainer.appendChild(line2);
    document.body.appendChild(textContainer);
}


function createOrbitingText() {
    var textElements = [];
    
    orbitingMeshes.forEach(function(meshData, index) {
        var textDiv = document.createElement('div');
        textDiv.innerHTML = meshData.params.text;
        textDiv.style.position = 'absolute';
        textDiv.style.fontFamily = "'Bricolage Grotesque', sans-serif";
        textDiv.style.fontWeight = '500';
        textDiv.style.fontSize = '8px';
        textDiv.style.lineHeight = '10px';
        textDiv.style.textAlign = 'center';
        textDiv.style.letterSpacing = '0.1em';
        textDiv.style.color = '#FFFFFF';
        textDiv.style.pointerEvents = 'none';
        textDiv.style.transform = 'translate(-50%, -50%)';
        textDiv.style.textShadow = '0 0 10px rgba(12, 81, 242, 0.5)';
        textDiv.id = 'orbitText' + index;
        
        document.body.appendChild(textDiv);
        textElements.push({div: textDiv, mesh: meshData.mesh});
    });
    
    return textElements;
}

//*****************************************************************

var scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);

background = createGalaxyBackground();

//galaxy = createGalaxyBackground();

// Creating Camera
var camera = setupCamera(cameraParams);
scene.add(camera);


var renderer = new THREE.WebGLRenderer({antialias: true, alpha: true});
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.setSize(window.innerWidth, window.innerHeight);
document.getElementById("canvas").appendChild(renderer.domElement);

/*
var controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
*/

// Create central glowing sphere
var centerSphere = createCenterSphere();

createCenterText();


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
            text: meshData.text,  // Pass the text
            color: 0x0C51F2,
            emissiveColor: 0x527AD7
        });
        
        orbitingMeshes.push({
            mesh: mesh,
            params: {
                distance: ring.distance,
                orbitSpeed: meshData.orbitSpeed,
                offset: meshData.offset,
                text: meshData.text
            }
        });
    });
});



var orbitingTextElements = createOrbitingText();

// Creating Lights
var ambientLight = new THREE.AmbientLight(0xffffff, 0.4);  // Increased from 0.3
scene.add(ambientLight);

// Add a directional light for better shading
var directionalLight = new THREE.DirectionalLight(0xffffff, 0.5);
directionalLight.position.set(100, 100, 50);
scene.add(directionalLight);

var pointLight = new THREE.PointLight(0x0C51F2, 2, 500);
pointLight.position.set(0, 0, 0);
scene.add(pointLight);

// Additional lights for better glow effect
var pointLight2 = new THREE.PointLight(0x527AD7, 1, 300);
pointLight2.position.set(100, 50, 100);
scene.add(pointLight2);


var purpleLight = new THREE.PointLight(0x7928CA, 1, 300);
purpleLight.position.set(0, 0, 0);
scene.add(purpleLight);

var blueLight = new THREE.PointLight(0x1154FF, 1.5, 200);
blueLight.position.set(0, 0, 0);
scene.add(blueLight);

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

function createCenterSphere() {
    var centerGroup = new THREE.Group();
    
    var spriteMaterial = new THREE.SpriteMaterial({
        map: createGradientGlowTexture(),
        blending: THREE.AdditiveBlending,
        transparent: true,
        opacity: 1,
        depthTest: false,  // Add this
        depthWrite: false  // Add this
    });
    var sprite = new THREE.Sprite(spriteMaterial);
    sprite.scale.set(650, 650, 1);
    sprite.renderOrder = 999;  // Add this - render on top
    centerGroup.add(sprite);
    
    scene.add(centerGroup);
    return centerGroup;
}

// Update the gradient to start with blue, not white
function createGradientGlowTexture() {
    var canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    var context = canvas.getContext('2d');
    
    var gradient = context.createRadialGradient(256, 256, 0, 256, 256, 256);
    
    // Start with blue, not white
    gradient.addColorStop(0, 'rgba(17, 84, 255, 1)');      // Blue center (no white!)
    gradient.addColorStop(0.15, 'rgba(17, 84, 255, 0.95)');
    gradient.addColorStop(0.3, 'rgba(40, 70, 230, 0.7)');
    gradient.addColorStop(0.45, 'rgba(80, 50, 200, 0.5)');
    gradient.addColorStop(0.6, 'rgba(121, 40, 202, 0.3)');
    gradient.addColorStop(0.75, 'rgba(121, 40, 202, 0.15)');
    gradient.addColorStop(0.9, 'rgba(121, 40, 202, 0.05)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    
    context.fillStyle = gradient;
    context.fillRect(0, 0, 512, 512);
    
    var texture = new THREE.Texture(canvas);
    texture.needsUpdate = true;
    return texture;
}





function createShootingStar() {
    // Random starting position at edge of view
    var startRadius = 1000;
    var angle = Math.random() * Math.PI * 2;
    var startY = (Math.random() - 0.5) * 500;
    
    var startPos = new THREE.Vector3(
        Math.cos(angle) * startRadius,
        startY + 200,
        Math.sin(angle) * startRadius
    );
    
    // Direction toward center with some randomness
    var endPos = new THREE.Vector3(
        (Math.random() - 0.5) * 500,
        startY - 100 + (Math.random() - 0.5) * 200,
        (Math.random() - 0.5) * 500
    );
    
    // Create trail geometry
    var trailGeometry = new THREE.Geometry();
    var trailLength = 50;
    
    for (var i = 0; i < trailLength; i++) {
        trailGeometry.vertices.push(startPos.clone());
    }
    
    // Gradient colors from white to transparent
    var trailColors = [];
    for (var j = 0; j < trailLength; j++) {
        var opacity = 1 - (j / trailLength);
        trailColors.push(new THREE.Color(1, 1, 1));
    }
    trailGeometry.colors = trailColors;
    
    var trailMaterial = new THREE.LineBasicMaterial({
        vertexColors: THREE.VertexColors,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending,
        linewidth: 2
    });
    
    var trail = new THREE.Line(trailGeometry, trailMaterial);
    
    // Main shooting star point
    var starGeometry = new THREE.SphereGeometry(2, 8, 8);
    var starMaterial = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 1,
        blending: THREE.AdditiveBlending
    });
    var star = new THREE.Mesh(starGeometry, starMaterial);
    star.position.copy(startPos);
    
    // Glow effect
    var glowGeometry = new THREE.SphereGeometry(8, 8, 8);
    var glowMaterial = new THREE.MeshBasicMaterial({
        color: 0x88ccff,
        transparent: true,
        opacity: 0.3,
        blending: THREE.AdditiveBlending
    });
    var glow = new THREE.Mesh(glowGeometry, glowMaterial);
    glow.position.copy(startPos);
    
    scene.add(trail);
    scene.add(star);
    scene.add(glow);
    
    return {
        trail: trail,
        star: star,
        glow: glow,
        startPos: startPos,
        endPos: endPos,
        progress: 0,
        speed: 0.5 + Math.random() * 0.5, // Random speed
        positions: []
    };
}


function createGalaxyBackground() {
    // Create stars as simple points spread across the background
    var starsGeometry = new THREE.Geometry();
    var starSizes = []; // Store original sizes for glitter effect
    
    // Add random stars
    for (var i = 0; i < 10000; i++) {
        var star = new THREE.Vector3();
        star.x = (Math.random() - 0.5) * 2000;
        star.y = (Math.random() - 0.5) * 2000;
        star.z = (Math.random() - 0.5) * 2000;
        starsGeometry.vertices.push(star);
        starSizes.push(0.3 + Math.random() * 0.7); // Random sizes between 0.3 and 1.0
    }
    
    var starsMaterial = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.5,
        sizeAttenuation: false,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending
    });
    
    var starField = new THREE.Points(starsGeometry, starsMaterial);
    starField.userData.originalSizes = starSizes; // Store for animation
    starField.userData.phases = starSizes.map(() => Math.random() * Math.PI * 2); // Random phase for each star
    scene.add(starField);
    
    // Add colored nebula points
    var nebulaGeometry = new THREE.Geometry();
    var nebulaColors = [];
    var nebulaSizes = [];
    
    for (var j = 0; j < 5000; j++) {
        var nebulaStar = new THREE.Vector3();
        nebulaStar.x = (Math.random() - 0.5) * 1500;
        nebulaStar.y = (Math.random() - 0.5) * 1500;
        nebulaStar.z = (Math.random() - 0.5) * 1500;
        nebulaGeometry.vertices.push(nebulaStar);
        nebulaSizes.push(0.5 + Math.random() * 1.5);
        
        // Purple to blue gradient
        var color = new THREE.Color();
        if (Math.random() > 0.5) {
            color.setHex(0x9a34eb); // Purple
        } else {
            color.setHex(0x1b3984); // Blue
        }
        nebulaColors.push(color);
    }
    
    nebulaGeometry.colors = nebulaColors;
    
    var nebulaMaterial = new THREE.PointsMaterial({
        size: 1,
        sizeAttenuation: false,
        vertexColors: THREE.VertexColors,
        transparent: true,
        opacity: 0.4,
        blending: THREE.AdditiveBlending
    });
    
    var nebula = new THREE.Points(nebulaGeometry, nebulaMaterial);
    nebula.userData.originalSizes = nebulaSizes;
    nebula.userData.phases = nebulaSizes.map(() => Math.random() * Math.PI * 2);
    scene.add(nebula);
    
    return { stars: starField, nebula: nebula };
}

//var galaxy = createGalaxyBackground();

function createOrbitingMesh(params) {
    var meshGroup = new THREE.Group();
    
    // Main sphere - semi-transparent blue with inset shadow effect
    var geometry = new THREE.SphereGeometry(params.size, 64, 64);
    
    // Main semi-transparent blue material
    var material = new THREE.MeshPhongMaterial({
        color: 0x0C51F2,
        transparent: true,
        opacity: 0.38,  // rgba(12, 81, 242, 0.38)
        shininess: 100,
        specular: 0x527AD7,
        emissive: 0x527AD7,
        emissiveIntensity: 0.2
    });
    
    var mesh = new THREE.Mesh(geometry, material);
    meshGroup.add(mesh);
    
    // Inner core for inset shadow effect - darker center
    var innerCoreGeom = new THREE.SphereGeometry(params.size * 0.85, 32, 32);
    var innerCoreMat = new THREE.MeshBasicMaterial({
        color: 0x527AD7,  // #527AD7 from inset shadow
        transparent: true,
        opacity: 0.25,
        blending: THREE.MultiplyBlending
    });
    var innerCore = new THREE.Mesh(innerCoreGeom, innerCoreMat);
    meshGroup.add(innerCore);
    
    // Dark blue blur layer (Ellipse 10 - #03236F with blur)
    var darkBlurGeom = new THREE.SphereGeometry(params.size * 1.2, 16, 16);
    var darkBlurMat = new THREE.MeshBasicMaterial({
        color: 0x03236F,  // Dark blue
        transparent: true,
        opacity: 0.15,
        side: THREE.BackSide,
        blending: THREE.NormalBlending
    });
    var darkBlur = new THREE.Mesh(darkBlurGeom, darkBlurMat);
    darkBlur.position.set(-params.size * 0.085, params.size * 0.117, 0);
    meshGroup.add(darkBlur);
    
    // Bright blue blur layer (Ellipse 9 - rgba(12, 81, 242, 0.79))
    var brightBlurGeom = new THREE.SphereGeometry(params.size * 0.7, 16, 16);
    var brightBlurMat = new THREE.MeshBasicMaterial({
        color: 0x0C51F2,
        transparent: true,
        opacity: 0.4,  // 0.79 * 0.5 for blur effect
        blending: THREE.AdditiveBlending
    });
    var brightBlur = new THREE.Mesh(brightBlurGeom, brightBlurMat);
    brightBlur.position.set(params.size * 0.04, params.size * 0.06, 0);
    meshGroup.add(brightBlur);
    
    // Bottom highlight (Ellipse 11 - rotated blur with opacity 0.45)
    var bottomHighlightGeom = new THREE.SphereGeometry(params.size * 0.3, 16, 16);
    var bottomHighlightMat = new THREE.MeshBasicMaterial({
        color: 0x0C51F2,
        transparent: true,
        opacity: 0.35,  // 0.79 * 0.45
        blending: THREE.AdditiveBlending
    });
    var bottomHighlight = new THREE.Mesh(bottomHighlightGeom, bottomHighlightMat);
    bottomHighlight.position.set(params.size * 0.425, -params.size * 0.75, 0);
    bottomHighlight.scale.set(1.2, 0.8, 1);  // Elliptical shape
    bottomHighlight.rotation.z = -0.19;  // Transform matrix rotation
    meshGroup.add(bottomHighlight);
    
    // Outer glow for box-shadow effect
    var outerGlowGeom = new THREE.SphereGeometry(params.size * 1.4, 16, 16);
    var outerGlowMat = new THREE.MeshBasicMaterial({
        color: 0x0C51F2,
        transparent: true,
        opacity: 0.1,  // box-shadow: 0px 4px 29.8px rgba(12, 81, 242, 0.3)
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending
    });
    var outerGlow = new THREE.Mesh(outerGlowGeom, outerGlowMat);
    meshGroup.add(outerGlow);
    
    // Extra soft outer glow
    var softGlowGeom = new THREE.SphereGeometry(params.size * 1.6, 16, 16);
    var softGlowMat = new THREE.MeshBasicMaterial({
        color: 0x0C51F2,
        transparent: true,
        opacity: 0.05,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending
    });
    var softGlow = new THREE.Mesh(softGlowGeom, softGlowMat);
    meshGroup.add(softGlow);
    
    meshGroup.position.set(params.distance, 0, 0);
    scene.add(meshGroup);
    
    // Store text for later use
    meshGroup.userData.text = params.text;
    
    return meshGroup;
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
    var meshGroup = meshData.mesh;  // This is actually a Group
    var params = meshData.params;
    var radius = params.distance;
    var value = params.orbitSpeed * 500;
    var offset = params.offset || 0;
    
    // Orbit around center with offset for spacing
    meshGroup.position.x = Math.cos((time / value) + offset) * radius;
    meshGroup.position.z = Math.sin((time / value) + offset) * radius;
    
    // Self rotation
    meshGroup.rotation.y += 0.01;
    
    // Pulsing glow effect - apply to the first child (the main sphere)
    if (meshGroup.children[0] && meshGroup.children[0].material) {
        var pulse = Math.sin(time * 0.001) * 0.2 + 0.6;
        // MeshPhongMaterial has emissive property, not emissiveIntensity for opacity materials
        meshGroup.children[0].material.opacity = 0.38 + (pulse - 0.6) * 0.1; // Subtle pulsing
    }
}

function updateState() {
    var time = Date.now();
    
    // Initialize lastShootingStarTime on first run
    if (lastShootingStarTime === 0) {
        lastShootingStarTime = time;
    }
    
    // Center sphere rotation
    if (centerSphere) {
        centerSphere.rotation.y += 0.002;
    }
    
    // Glittering stars animation
    if (background && background.stars) {
        var starTime = time * 0.0001;
        var glitterSize = 0.5 + Math.sin(starTime * 2) * 0.1;
        
        background.stars.material.size = glitterSize;
        background.stars.material.opacity = 0.6 + Math.sin(starTime * 3) * 0.2;
        background.stars.material.needsUpdate = true;
        
        if (background.nebula) {
            var nebulaPulse = 1 + Math.sin(starTime * 1.5) * 0.2;
            background.nebula.material.size = nebulaPulse;
            background.nebula.material.opacity = 0.3 + Math.sin(starTime * 2 + 1) * 0.1;
            background.nebula.material.needsUpdate = true;
            background.nebula.rotation.y += 0.0001;
        }
        
        background.stars.rotation.y += 0.00005;
    }
    
    // CREATE NEW SHOOTING STARS - Fixed timing
    var timeSinceLastStar = time - lastShootingStarTime;
    var nextStarDelay = 3000 + Math.random() * 5000;
    
    if (timeSinceLastStar > nextStarDelay && shootingStars.length < 3) {
        shootingStars.push(createShootingStar());
        lastShootingStarTime = time;
    }
    
    // ANIMATE SHOOTING STARS
    for (var i = shootingStars.length - 1; i >= 0; i--) {
        var shootingStar = shootingStars[i];
        shootingStar.progress += 0.02 * shootingStar.speed;
        
        if (shootingStar.progress >= 1) {
            // Remove completed shooting star
            scene.remove(shootingStar.trail);
            scene.remove(shootingStar.star);
            scene.remove(shootingStar.glow);
            shootingStar.trail.geometry.dispose();
            shootingStar.star.geometry.dispose();
            shootingStar.glow.geometry.dispose();
            shootingStars.splice(i, 1);
        } else {
            // Update position
            var currentPos = new THREE.Vector3().lerpVectors(
                shootingStar.startPos,
                shootingStar.endPos,
                shootingStar.progress
            );
            
            shootingStar.star.position.copy(currentPos);
            shootingStar.glow.position.copy(currentPos);
            
            // Update trail
            shootingStar.positions.unshift(currentPos.clone());
            if (shootingStar.positions.length > 30) {
                shootingStar.positions.pop();
            }
            
            for (var v = 0; v < shootingStar.trail.geometry.vertices.length; v++) {
                if (shootingStar.positions[v]) {
                    shootingStar.trail.geometry.vertices[v].copy(shootingStar.positions[v]);
                }
            }
            shootingStar.trail.geometry.verticesNeedUpdate = true;
            
            // Fade out as it travels
            var fadeOut = 1 - (shootingStar.progress * 0.7);
            shootingStar.star.material.opacity = fadeOut;
            shootingStar.glow.material.opacity = fadeOut * 0.3;
            shootingStar.trail.material.opacity = fadeOut * 0.8;
        }
    }
    
    // Animate orbiting meshes
    orbitingMeshes.forEach(function(meshData) {
        animateOrbitingMesh(meshData, time);
    });
    
    // Update text positions to follow meshes
    if (orbitingTextElements) {
        orbitingTextElements.forEach(function(textEl) {
            var mesh = textEl.mesh;
            var vector = new THREE.Vector3();
            mesh.getWorldPosition(vector);
            vector.project(camera);
            
            var x = (vector.x * 0.5 + 0.5) * window.innerWidth;
            var y = (-vector.y * 0.5 + 0.5) * window.innerHeight;
            
            textEl.div.style.left = x + 'px';
            textEl.div.style.top = y + 'px';
        });
    }
    
    renderer.render(scene, camera);
    requestAnimationFrame(updateState);
}

// Handle window resize
window.addEventListener('resize', function() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});