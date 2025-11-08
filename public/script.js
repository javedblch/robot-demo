// Properties
//*****************************************************************

var GLTFLoader = THREE.GLTFLoader || window.GLTFLoader;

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
        distance: 160,  // Inner orbit - 3 meshes
        meshes: [
            { size: 30, orbitSpeed: 20, offset: 0, text: "Catalog &<br>Product<br>Data Hub", image: "./map.png" },
            { size: 30, orbitSpeed: 20, offset: Math.PI * 2/3, text: "Customer &<br>Order<br>Management", image: "./map.png" },
            { size: 30, orbitSpeed: 20, offset: Math.PI * 4/3, text: "Inventory &<br>Supply<br>Chain", image: "./map.png" }
        ]
    },
    {
        distance: 250,  // Middle orbit - 8 meshes
        meshes: [
            { size: 30, orbitSpeed: 16, offset: 0, text: "Finance &<br>Accounting<br>System", image: "./map.png" },
            { size: 30, orbitSpeed: 16, offset: Math.PI/4, text: "Marketing &<br>Campaign<br>Manager", image: "./map.png" },
            { size: 30, orbitSpeed: 16, offset: Math.PI/2, text: "Analytics &<br>Business<br>Intelligence", image: "./map.png" },
            { size: 30, orbitSpeed: 16, offset: Math.PI * 3/4, text: "HR &<br>Talent<br>Management", image: "./map.png" },
            { size: 30, orbitSpeed: 16, offset: Math.PI, text: "Sales &<br>CRM<br>Platform", image: "./map.png" },
            { size: 30, orbitSpeed: 16, offset: Math.PI * 5/4, text: "Support &<br>Service<br>Desk", image: "./map.png" },
            { size: 30, orbitSpeed: 16, offset: Math.PI * 3/2, text: "Workflow &<br>Process<br>Automation", image: "./map.png" },
            { size: 30, orbitSpeed: 16, offset: Math.PI * 7/4, text: "Document &<br>Content<br>Management", image: "./map.png" }
        ]
    },
    {
        distance: 320,  // Outer orbit - 1 mesh
        meshes: [
            { size: 30, orbitSpeed: 16, offset: 0, text: "Enterprise &<br>Integration<br>Hub", image: "./map.png" }
        ]
    }
];



var modelPath = "./output.glb"; 


var loadedModel = null;

function createOrbitingMeshWithImage(data) {
    var meshGroup = new THREE.Group();

    // --- Main Orb Shader ---
    var customMaterial = new THREE.ShaderMaterial({
        uniforms: {
            // Bright blue center remains the same
            centerColor: { value: new THREE.Color(0x0a6bff) },
            // A deeper, more saturated dark blue for a prominent edge
            edgeColor: { value: new THREE.Color(0x061D4E) }, // UPDATED for a deeper blue
            // A higher value creates a sharper gradient, making the dark edge appear sooner
            falloffPower: { value: 2.0 } // UPDATED from 0.9 to make the dark area larger
        },
        vertexShader: `
            varying vec3 vNormal;
            varying vec3 vPosition;
            void main() {
                vNormal = normalize(normalMatrix * normal);
                vec4 worldPosition = modelMatrix * vec4(position, 1.0);
                vPosition = worldPosition.xyz;
                gl_Position = projectionMatrix * viewMatrix * worldPosition;
            }
        `,
        fragmentShader: `
            uniform vec3 centerColor;
            uniform vec3 edgeColor;
            uniform float falloffPower;
            varying vec3 vNormal;
            varying vec3 vPosition;
            void main() {
                float intensity = pow(dot(normalize(vNormal), normalize(cameraPosition - vPosition)), falloffPower);
                vec3 finalColor = mix(edgeColor, centerColor, intensity);
                float edgeFade = smoothstep(0.0, 0.2, intensity);
                gl_FragColor = vec4(finalColor, intensity * edgeFade);
            }
        `,
        transparent: true,
        blending: THREE.NormalBlending
    });

    var geometry = new THREE.SphereGeometry(data.size * 1.3, 128, 128);
    var mesh = new THREE.Mesh(geometry, customMaterial);
    meshGroup.add(mesh);

    // --- "Classy" Glow Effect (Unchanged) ---
    var glowTexture = new THREE.CanvasTexture(createGlowCanvas());
    var glowMaterial = new THREE.SpriteMaterial({
        map: glowTexture,
        color: 0x0a6bff,
        blending: THREE.AdditiveBlending,
        transparent: true,
        opacity: 0.5,
        depthWrite: false
    });

    var glowSprite = new THREE.Sprite(glowMaterial);
    glowSprite.scale.set(data.size * 5, data.size * 5, 1);
    meshGroup.add(glowSprite);

    return meshGroup;
}

// Helper function to generate the glow texture (Unchanged)
function createGlowCanvas() {
    var canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;

    var context = canvas.getContext('2d');
    var gradient = context.createRadialGradient(
        canvas.width / 2,
        canvas.height / 2,
        0,
        canvas.width / 2,
        canvas.height / 2,
        canvas.width / 2
    );
    gradient.addColorStop(0, 'rgba(255,255,255,0.4)');
    gradient.addColorStop(0.2, 'rgba(255,255,255,0.2)');
    gradient.addColorStop(0.6, 'rgba(255,255,255,0.05)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');

    context.fillStyle = gradient;
    context.fillRect(0, 0, canvas.width, canvas.height);

    return canvas;
}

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
        textDiv.innerHTML = meshData.text;  // Changed from meshData.params.text to meshData.text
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

let count=0;

orbitRings.forEach(function (ring) {
    
    if(count!=2)
        createOrbitLine(ring.distance);
    
    count++

    ring.meshes.forEach(function(meshData) {
        var meshGroup = createOrbitingMeshWithImage(meshData);
        
        // Position the mesh
        var angle = meshData.offset;
        meshGroup.position.x = Math.cos(angle) * ring.distance;
        meshGroup.position.z = Math.sin(angle) * ring.distance;
        meshGroup.position.y = 0;
        
        scene.add(meshGroup);
        
        // Store for animation
        orbitingMeshes.push({
            mesh: meshGroup,
            distance: ring.distance,
            speed: meshData.orbitSpeed,
            offset: meshData.offset,
            text: meshData.text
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
    
    // REALLY FAINT BACKGROUND DISCS
    var bgBlurLayers = [
        { radius: radius + 35, opacity: 0.0002 },
        { radius: radius + 30, opacity: 0.0003 },
        { radius: radius + 25, opacity: 0.0004 },
        { radius: radius + 20, opacity: 0.0005 },
        { radius: radius + 15, opacity: 0.0006 },
        { radius: radius + 10, opacity: 0.0008 },
        { radius: radius + 5, opacity: 0.01 },   
        { radius: radius, opacity: 0.0015 }
    ];
    
    bgBlurLayers.forEach(function(layer) {
        var bgGeom = new THREE.CircleGeometry(layer.radius, 64);
        var bgMat = new THREE.MeshBasicMaterial({
            color: 0x7b7093,
            transparent: true,
            opacity: layer.opacity,
            side: THREE.DoubleSide,
            depthWrite: false,
            blending: THREE.NormalBlending
        });
        var bgMesh = new THREE.Mesh(bgGeom, bgMat);
        bgMesh.rotation.x = Math.PI / 2;
        orbitGroup.add(bgMesh);
    });
    
    // STROKE WITH INVISIBLE OUTER LAYER
    var layers = [
        { width: 350, opacity: 0 },   // COMPLETELY INVISIBLE outer
        { width: 320, opacity: 0.0012 },
        { width: 290, opacity: 0.0016 },
        { width: 260, opacity: 0.002 },
        { width: 230, opacity: 0.0024 },
        { width: 205, opacity: 0.003 },
        { width: 180, opacity: 0.0036 },
        { width: 160, opacity: 0.0042 },    
        { width: 140, opacity: 0.005 },   
        { width: 120, opacity: 0.006 },   
        { width: 100, opacity: 0.0072 },   
        { width: 82, opacity: 0.0084 },   
        { width: 67, opacity: 0.0096 },   
        { width: 54, opacity: 0.011 },    
        { width: 42, opacity: 0.013 },   
        { width: 32, opacity: 0.015 },     
        { width: 24, opacity: 0.017 },     
        { width: 17, opacity: 0.019 },     
        { width: 12, opacity: 0.021 },   
        { width: 8, opacity: 0.024 },    
        { width: 4, opacity: 0.028 },   
        { width: 1, opacity: 0.032 }    // Faint core
    ];
    
    layers.forEach(function(layer) {
        var orbitGeom = new THREE.RingGeometry(
            radius - layer.width, 
            radius + layer.width, 
            100
        );
        
        var orbitMaterial = new THREE.MeshBasicMaterial({
            color: 0x1154ff,
            transparent: true,
            opacity: layer.opacity,
            side: THREE.DoubleSide,
            depthWrite: false,
            blending: THREE.AdditiveBlending
        });
        var orbit = new THREE.Mesh(orbitGeom, orbitMaterial);
        orbit.rotation.x = Math.PI / 2;
        orbitGroup.add(orbit);
    });
    
    // GLOW LAYER - REMOVED/NOT RENDERED
    // (Glow layer completely removed - no longer added to scene)
    
    scene.add(orbitGroup);
    return orbitGroup;
}

function animateOrbitingMesh(meshData, time) {
    var meshGroup = meshData.mesh;  // This is actually a Group
    var radius = meshData.distance;
    var value = meshData.speed * 500;
    var offset = meshData.offset || 0;
    
    // Orbit around center with offset for spacing
    meshGroup.position.x = Math.cos((time / value) + offset) * radius;
    meshGroup.position.z = Math.sin((time / value) + offset) * radius;
    
    // Self rotation - check if it's a 3D model
    meshGroup.children.forEach(function(child) {
        if (child.userData && child.userData.autoRotate) {
            child.rotation.y += 0.01;
        }
    });
    
    // Default rotation for the group
    meshGroup.rotation.y += 0.01;
    
    // Pulsing glow effect - apply to glow sphere (usually last child)
    var glowSphere = meshGroup.children[meshGroup.children.length - 1];
    if (glowSphere && glowSphere.material && glowSphere.material.opacity !== undefined) {
        var pulse = Math.sin(time * 0.001) * 0.05 + 0.1;
        glowSphere.material.opacity = pulse;
    }
}

function updateState() {
    var time = Date.now();
    
    // SLOWER HEARTBEAT AND SPARKLE EFFECT FOR CENTER SPHERE
    if (centerSphere) {
        centerSphere.rotation.y += 0.002;
        
        // Slower heartbeat effect - more realistic pace
        var heartTime = time * 0.0004; // Much slower (was 0.001)
        var heartbeat = Math.sin(heartTime * 1.5) * 0.3 + 0.7; // Main beat
        var doublebeat = Math.sin(heartTime * 3) * 0.1; // Double beat effect
        var combinedBeat = heartbeat + doublebeat;
        
        // Gentler scale pulsing
        var scale = 1 + combinedBeat * 0.08; // Smaller range (was 0.15)
        centerSphere.scale.set(scale, scale, scale);
        
        // Slower sparkle effect
        var sparkle = Math.sin(heartTime * 5) * 0.2 +    // Slower frequencies
                      Math.sin(heartTime * 11) * 0.1 + 
                      Math.sin(heartTime * 17) * 0.05;
        
        // Update sprite material opacity for sparkle
        if (centerSphere.children[0] && centerSphere.children[0].material) {
            centerSphere.children[0].material.opacity = 0.85 + sparkle * 0.1 + combinedBeat * 0.1;
            centerSphere.children[0].material.needsUpdate = true;
        }
        
        // Less frequent random sparkle flashes
        if (Math.random() > 0.995) { // 0.5% chance (was 2%)
            if (centerSphere.children[0] && centerSphere.children[0].material) {
                centerSphere.children[0].material.opacity = 1;
            }
        }
    }
    
    // Rest of your existing animation code continues...
    // Glittering stars animation
    if (background && background.stars) {
        var starTime = time * 0.001;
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
    
    // Initialize lastShootingStarTime on first run
    if (lastShootingStarTime === 0) {
        lastShootingStarTime = time;
    }
    
    // CREATE NEW SHOOTING STARS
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