// Three.js Scene Setup
let scene, camera, renderer, controls;
let treeParticles, star, santaGroup;
let ornaments = [];
let handTracking = false;
let hands, cameraDevice;
let autoRotate = true;
let mockupVisible = false;

// Cây cao khoảng 25 đơn vị (gốc 0 đến đỉnh sao 24.7)
// Để cây ở chính giữa màn hình, camera nên nhìn vào điểm giữa thân cây
let treeCenterY = 11; 
let targetCameraY = 11; 
let currentCameraY = 11;
let targetCameraZ = 28; 
let currentCameraZ = 28;

let raycaster = new THREE.Raycaster();
let mouse = new THREE.Vector2(-10, -10);

const localImages = [
    'images/img1.jpg', 'images/img2.jpg', 'images/img3.jpg', 'images/img4.jpg', 'images/img5.jpg'
];

function init() {
    scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x0a0e27, 5, 200);

    camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, targetCameraY, currentCameraZ);
    camera.lookAt(0, treeCenterY, 0);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    document.getElementById('container').appendChild(renderer.domElement);

    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.target.set(0, treeCenterY, 0);
    
    // Khóa chặt góc nhìn ngang
    controls.minPolarAngle = Math.PI / 2;
    controls.maxPolarAngle = Math.PI / 2;
    
    controls.update();

    createGreenDominantTree();
    createOrnaments();
    createStar();
    createSantaOrbit();
    createStarryBackground();
    createEnvironment();

    window.addEventListener('resize', onWindowResize);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('click', onClick);
    document.getElementById('centerBtn').addEventListener('click', () => { targetCameraZ = 18; });
    document.getElementById('autoRotateBtn').addEventListener('click', toggleAutoRotate);

    document.getElementById('loading').style.display = 'none';
    animate();
    
    setTimeout(toggleCamera, 1000);
}

function onMouseMove(event) {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
}

function onClick(event) {
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(ornaments);
    const mockup = document.getElementById('mockup-container');

    if (intersects.length > 0) {
        showRandomLocalImage();
        mockup.classList.add('visible');
        mockupVisible = true;
        
        const v = intersects[0].point.clone().project(camera);
        mockup.style.left = `${(v.x * 0.5 + 0.5) * window.innerWidth}px`;
        mockup.style.top = `${(v.y * -0.5 + 0.5) * window.innerHeight}px`;
    } else {
        if (mockupVisible) {
            mockup.classList.remove('visible');
            mockupVisible = false;
        }
    }
}

function createStarryBackground() {
    const starCount = 6000;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
        const r = 300 + Math.random() * 300;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
        pos[i * 3 + 2] = r * Math.cos(phi);
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ size: 1.5, color: 0xffffff, transparent: true, opacity: 0.7 });
    scene.add(new THREE.Points(geo, mat));
}

function createGreenDominantTree() {
    const particleCount = 30000;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const greenBase = new THREE.Color(0x0a5d00);
    const greenHighlight = new THREE.Color(0x00ff88);
    const otherColors = [new THREE.Color(0xffd700), new THREE.Color(0xff1744), new THREE.Color(0x00e5ff), new THREE.Color(0xffffff)];

    for (let i = 0; i < particleCount; i++) {
        const layer = Math.floor(Math.random() * 6);
        const height = (layer * 3.5) + (Math.random() * 4);
        const maxRadius = (25 - height) * 0.42;
        const wave = Math.sin(height * 2.5 + (i % 10)) * 0.6; 
        const radius = Math.pow(Math.random(), 0.6) * (maxRadius + wave);
        const angle = Math.random() * Math.PI * 2;
        positions[i * 3] = Math.cos(angle) * radius;
        positions[i * 3 + 1] = height;
        positions[i * 3 + 2] = Math.sin(angle) * radius;
        if (Math.random() < 0.7) {
            const c = greenBase.clone().lerp(greenHighlight, Math.random());
            colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
        } else {
            const c = otherColors[Math.floor(Math.random() * otherColors.length)];
            colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
        }
    }
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const material = new THREE.PointsMaterial({ size: 0.15, vertexColors: true, transparent: true, opacity: 1.0, blending: THREE.AdditiveBlending });
    treeParticles = new THREE.Points(geometry, material);
    scene.add(treeParticles);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.8, 4, 12), new THREE.MeshStandardMaterial({ color: 0x2b1d0e }));
    trunk.position.y = 0;
    scene.add(trunk);
}

function createOrnaments() {
    const ornamentColors = [0xff0000, 0xffd700, 0xffffff, 0x00bfff, 0xff69b4];
    const ornamentCount = 50;

    for (let i = 0; i < ornamentCount; i++) {
        const height = 1 + Math.random() * 21;
        const maxRadius = (25 - height) * 0.38;
        const radius = Math.random() * maxRadius;
        const angle = Math.random() * Math.PI * 2;

        let geometry, material;
        if (Math.random() > 0.4) {
            geometry = new THREE.SphereGeometry(0.4, 16, 16);
        } else {
            geometry = new THREE.BoxGeometry(0.5, 0.5, 0.5);
        }

        material = new THREE.MeshStandardMaterial({
            color: ornamentColors[Math.floor(Math.random() * ornamentColors.length)],
            metalness: 0.8,
            roughness: 0.2,
            emissive: 0x222222
        });

        const ornament = new THREE.Mesh(geometry, material);
        ornament.position.set(
            Math.cos(angle) * radius,
            height,
            Math.sin(angle) * radius
        );
        scene.add(ornament);
        ornaments.push(ornament);
    }
}

function createStar() {
    star = new THREE.Mesh(new THREE.SphereGeometry(1.2, 24, 24), new THREE.MeshBasicMaterial({ color: 0xfff000 }));
    star.position.y = 23.5;
    scene.add(star);
    scene.add(new THREE.PointLight(0xffff00, 4, 40)).position.set(0, 23.5, 0);
}

function createSantaOrbit() {
    santaGroup = new THREE.Group();
    const canvas = document.createElement('canvas');
    canvas.width = 1200; canvas.height = 300;
    const ctx = canvas.getContext('2d');
    ctx.font = 'bold 80px Arial'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffeb3b';
    ctx.fillText('Merry Christmas', 600, 220);
    ctx.font = '140px serif'; ctx.fillText('🛷🎅 🦌🦌🦌', 600, 100);
    const texture = new THREE.CanvasTexture(canvas);
    const flightSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true }));
    flightSprite.scale.set(28, 7, 1);
    santaGroup.add(flightSprite);
    const light = new THREE.PointLight(0xff0000, 5, 30);
    santaGroup.add(light);
    scene.add(santaGroup);
}

function createEnvironment() {
    const floor = new THREE.Mesh(new THREE.CircleGeometry(120, 32), new THREE.MeshPhongMaterial({ color: 0x05081a, transparent: true, opacity: 0.4 }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.1; 
    scene.add(floor);
    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(20, 40, 20);
    scene.add(dirLight);
}

function animate() {
    requestAnimationFrame(animate);
    const time = Date.now() * 0.001;
    if (treeParticles) treeParticles.rotation.y += autoRotate ? 0.004 : 0;
    if (star) star.scale.setScalar(1 + Math.sin(time * 3) * 0.2);
    
    if (santaGroup) {
        const speed = time * 0.4;
        santaGroup.position.set(Math.cos(speed) * 32, 15 + Math.sin(time * 1.2) * 5, Math.sin(speed) * 32);
        santaGroup.rotation.y = -speed + Math.PI / 2;
    }

    if (autoRotate) {
        ornaments.forEach(obj => {
            const currentPos = obj.position.clone();
            const angle = 0.004;
            obj.position.x = currentPos.x * Math.cos(angle) - currentPos.z * Math.sin(angle);
            obj.position.z = currentPos.x * Math.sin(angle) + currentPos.z * Math.cos(angle);
            obj.rotation.y += 0.01;
        });
    }

    currentCameraZ += (targetCameraZ - currentCameraZ) * 0.08;
    currentCameraY += (targetCameraY - currentCameraY) * 0.08;
    camera.position.z = currentCameraZ;
    camera.position.y = currentCameraY;
    
    controls.update();
    renderer.render(scene, camera);
}

function showRandomLocalImage() {
    const imgElement = document.querySelector('.mockup-img');
    imgElement.src = localImages[Math.floor(Math.random() * localImages.length)];
    imgElement.onerror = () => { imgElement.src = 'https://picsum.photos/300/400?christmas'; };
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function resetView() {
    targetCameraZ = 28;
}

function toggleAutoRotate() {
    autoRotate = !autoRotate;
    document.getElementById('autoRotateBtn').classList.toggle('active');
}

async function toggleCamera() {
    const video = document.getElementById('video');
    if (!handTracking) {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            video.srcObject = stream; 
            video.style.display = 'block';

            hands = new Hands({ 
                locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}` 
            });

            hands.setOptions({ 
                maxNumHands: 1, 
                modelComplexity: 0,
                minDetectionConfidence: 0.5, 
                minTrackingConfidence: 0.5 
            });

            hands.onResults(onHandResults);

            cameraDevice = new Camera(video, { 
                onFrame: async () => {
                    if (video.readyState >= 2) {
                        try {
                            await hands.send({ image: video });
                        } catch (err) {
                            console.warn('MediaPipe error:', err);
                        }
                    }
                }, 
                width: 480,
                height: 360 
            });
            
            await cameraDevice.start();
            handTracking = true;
        } catch (e) { 
            console.error('Camera Error:', e); 
            alert('Không thể truy cập camera. Vui lòng kiểm tra quyền truy cập.');
        }
    } else {
        if (video.srcObject) video.srcObject.getTracks().forEach(t => t.stop());
        video.style.display = 'none'; 
        if (cameraDevice) await cameraDevice.stop();
        handTracking = false;
    }
}

function onHandResults(results) {
    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        const landmarks = results.multiHandLandmarks[0];
        const indexTip = landmarks[8];
        mouse.x = (1 - indexTip.x) * 2 - 1;
        mouse.y = -(indexTip.y * 2 - 1);

        const wrist = landmarks[0];
        const fingerTips = [8, 12, 16, 20];
        let totalDistance = 0;
        
        fingerTips.forEach(tipIndex => {
            const tip = landmarks[tipIndex];
            const dist = Math.sqrt(
                Math.pow(tip.x - wrist.x, 2) + 
                Math.pow(tip.y - wrist.y, 2)
            );
            totalDistance += dist;
        });

        if (totalDistance < 0.5) { 
            targetCameraZ = 18;
        } 
        else if (totalDistance > 1.0) {
            targetCameraZ = 28;
        }
    }
}

init();
