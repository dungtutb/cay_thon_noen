// Babylon.js Scene Setup - Cây Thông Noel 3D
let engine, scene, camera, canvas;
let treeParticles = [];
let star, santaGroup;
let ornaments = [];
let handTracking = false;
let hands, cameraDevice;
let autoRotate = true;
let mockupVisible = false;

const localImages = [
  "images/img1.jpg",
  "images/img2.jpg",
  "images/img3.jpg",
  "images/img4.jpg",
  "images/img5.jpg",
];

function init() {
  console.log("🌲 KHỞI TẠO BABYLON.JS CHRISTMAS TREE");

  // Tạo canvas và engine
  canvas = document.createElement("canvas");
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  canvas.style.display = "block";
  document.getElementById("container").appendChild(canvas);

  engine = new BABYLON.Engine(canvas, true, {
    preserveDrawingBuffer: true,
    stencil: true,
  });
  scene = new BABYLON.Scene(engine);

  // Fog effect
  scene.fogMode = BABYLON.Scene.FOGMODE_EXP2;
  scene.fogDensity = 0.01;
  scene.fogColor = new BABYLON.Color3(0.04, 0.05, 0.15);

  // Tạo camera với ArcRotateCamera (giống OrbitControls)
  camera = new BABYLON.ArcRotateCamera(
    "camera",
    -Math.PI / 2, // alpha (góc ngang)
    Math.PI / 4, // beta (góc dọc)
    35, // radius (khoảng cách)
    new BABYLON.Vector3(0, 10, 0), // target
    scene
  );

  // Thiết lập camera controls SAU khi canvas đã sẵn sàng
  camera.setTarget(BABYLON.Vector3.Zero());

  // Sử dụng cách khác để attach controls
  if (canvas && canvas.getContext) {
    camera.attachControl(canvas, true);
  }
  camera.minZ = 0.1;
  camera.maxZ = 1000;
  camera.lowerRadiusLimit = 10;
  camera.upperRadiusLimit = 100;
  camera.lowerBetaLimit = 0.1;
  camera.upperBetaLimit = Math.PI - 0.1;

  console.log("📷 Camera radius:", camera.radius);
  console.log("📷 Camera alpha:", camera.alpha);
  console.log("📷 Camera beta:", camera.beta);
  console.log("🎯 Camera target:", camera.target);

  // Ánh sáng
  const ambientLight = new BABYLON.HemisphericLight(
    "ambientLight",
    new BABYLON.Vector3(0, 1, 0),
    scene
  );
  ambientLight.intensity = 0.6;

  const directionalLight = new BABYLON.DirectionalLight(
    "directionalLight",
    new BABYLON.Vector3(-0.5, -1, -0.5),
    scene
  );
  directionalLight.intensity = 0.8;
  directionalLight.position = new BABYLON.Vector3(20, 40, 20);

  // Tạo cây thông
  createChristmasTree();
  createOrnaments();
  createStar();
  createSanta();
  createStarryBackground();
  createEnvironment();

  // Event listeners
  setupEventListeners();

  // Bắt đầu render loop
  engine.runRenderLoop(() => {
    animate();
    scene.render();
  });

  // Resize handler
  window.addEventListener("resize", () => {
    engine.resize();
  });

  document.getElementById("loading").style.display = "none";

  // Tự động yêu cầu quyền camera
  setTimeout(() => {
    if (
      confirm("Bạn có muốn bật tính năng điều khiển bằng cử chỉ tay không?")
    ) {
      toggleCamera();
    }
  }, 2000);
}

function createChristmasTree() {
  console.log("🌿 Tạo cây thông với Babylon.js");

  // Tạo thân cây
  const trunk = BABYLON.MeshBuilder.CreateCylinder(
    "trunk",
    {
      diameterTop: 1.8,
      diameterBottom: 2.4,
      height: 5,
      tessellation: 16,
    },
    scene
  );
  trunk.position.y = 0;

  const trunkMaterial = new BABYLON.StandardMaterial("trunkMaterial", scene);
  trunkMaterial.diffuseColor = new BABYLON.Color3(0.17, 0.11, 0.05);
  trunk.material = trunkMaterial;

  console.log("🪵 Trunk created at Y:", trunk.position.y);

  // Tạo cây với nhiều lớp nón
  const treeColors = [
    new BABYLON.Color3(0.04, 0.36, 0), // Xanh đậm
    new BABYLON.Color3(0, 0.8, 0.4), // Xanh sáng
    new BABYLON.Color3(1, 0.84, 0), // Vàng
    new BABYLON.Color3(1, 0.09, 0.27), // Đỏ
    new BABYLON.Color3(0, 0.9, 1), // Xanh dương
  ];

  // Tạo nhiều lớp cây
  for (let layer = 0; layer < 6; layer++) {
    const height = 2.5 + layer * 3.5;
    const radius = Math.max(1, (25 - height) * 0.5);

    // Lớp chính (xanh)
    const treeMesh = BABYLON.MeshBuilder.CreateCylinder(
      `treeLayer${layer}`,
      {
        diameterTop: 0.1,
        diameterBottom: radius * 2,
        height: 4,
        tessellation: 8,
      },
      scene
    );

    treeMesh.position.y = height;

    const treeMaterial = new BABYLON.StandardMaterial(
      `treeMaterial${layer}`,
      scene
    );
    treeMaterial.diffuseColor = layer < 2 ? treeColors[0] : treeColors[1];
    treeMesh.material = treeMaterial;

    // Thêm particles cho hiệu ứng đẹp
    for (let p = 0; p < 3; p++) {
      const particleSystem = new BABYLON.ParticleSystem(
        `particles${layer}_${p}`,
        1000,
        scene
      );

      // Tạo texture đơn giản cho particles
      const particleTexture = new BABYLON.DynamicTexture(
        "particleTexture",
        { width: 64, height: 64 },
        scene,
        false
      );
      const context = particleTexture.getContext();
      context.fillStyle = "white";
      context.fillRect(0, 0, 64, 64);
      particleTexture.update();

      particleSystem.particleTexture = particleTexture;
      particleSystem.emitter = treeMesh;

      // Màu sắc
      const colorIndex = Math.floor(Math.random() * treeColors.length);
      particleSystem.color1 = new BABYLON.Color4(
        treeColors[colorIndex].r,
        treeColors[colorIndex].g,
        treeColors[colorIndex].b,
        1
      );
      particleSystem.color2 = new BABYLON.Color4(
        treeColors[colorIndex].r,
        treeColors[colorIndex].g,
        treeColors[colorIndex].b,
        0.8
      );

      // Thiết lập particles
      particleSystem.minSize = 0.1;
      particleSystem.maxSize = 0.3;
      particleSystem.minLifeTime = Infinity;
      particleSystem.maxLifeTime = Infinity;
      particleSystem.emitRate = 1000;

      // Vị trí phát ra
      particleSystem.createSphereEmitter(radius);

      particleSystem.start();
      treeParticles.push(particleSystem);
    }
  }

  console.log(
    "✨ Tree layers và particle systems created:",
    treeParticles.length
  );
}

function createOrnaments() {
  console.log("🎄 Tạo đồ trang trí");
  const ornamentColors = [
    "#ff0000",
    "#ffd700",
    "#ffffff",
    "#00bfff",
    "#ff69b4",
  ];
  const ornamentCount = 50;

  for (let i = 0; i < ornamentCount; i++) {
    const height = 3 + Math.random() * 18;
    const maxRadius = Math.max(1, (25 - height) * 0.4);
    const radius = Math.random() * maxRadius;
    const angle = Math.random() * Math.PI * 2;

    let ornament;
    if (Math.random() > 0.4) {
      ornament = BABYLON.MeshBuilder.CreateSphere(
        "ornament" + i,
        { diameter: 0.8 },
        scene
      );
    } else {
      ornament = BABYLON.MeshBuilder.CreateBox(
        "ornament" + i,
        { size: 0.6 },
        scene
      );
    }

    ornament.position = new BABYLON.Vector3(
      Math.cos(angle) * radius,
      height,
      Math.sin(angle) * radius
    );

    const material = new BABYLON.StandardMaterial("ornamentMat" + i, scene);
    const color =
      ornamentColors[Math.floor(Math.random() * ornamentColors.length)];
    material.diffuseColor = BABYLON.Color3.FromHexString(color);
    material.specularColor = new BABYLON.Color3(0.8, 0.8, 0.8);
    material.emissiveColor = new BABYLON.Color3(0.1, 0.1, 0.1);
    ornament.material = material;

    ornaments.push(ornament);
  }
}

function createStar() {
  console.log("⭐ Tạo ngôi sao");
  star = BABYLON.MeshBuilder.CreateSphere("star", { diameter: 2.5 }, scene);
  star.position.y = 23.5;

  const starMaterial = new BABYLON.StandardMaterial("starMaterial", scene);
  starMaterial.diffuseColor = new BABYLON.Color3(1, 1, 0);
  starMaterial.emissiveColor = new BABYLON.Color3(0.5, 0.5, 0);
  star.material = starMaterial;

  // Ánh sáng cho ngôi sao
  const starLight = new BABYLON.PointLight(
    "starLight",
    new BABYLON.Vector3(0, 23.5, 0),
    scene
  );
  starLight.intensity = 3;
  starLight.diffuse = new BABYLON.Color3(1, 1, 0);

  console.log("⭐ Star position Y:", star.position.y);
}

function createSanta() {
  console.log("🎅 Tạo Santa bay");
  santaGroup = new BABYLON.TransformNode("santaGroup", scene);

  const santaPlane = BABYLON.MeshBuilder.CreatePlane(
    "santaPlane",
    { width: 20, height: 5 },
    scene
  );
  santaPlane.parent = santaGroup;

  // Tạo dynamic texture cho Santa
  const dynamicTexture = new BABYLON.DynamicTexture(
    "santaTexture",
    { width: 800, height: 200 },
    scene
  );
  const context = dynamicTexture.getContext();
  context.fillStyle = "rgba(0,0,0,0)";
  context.fillRect(0, 0, 800, 200);
  context.font = "bold 50px Arial";
  context.textAlign = "center";
  context.fillStyle = "#ffeb3b";
  context.fillText("Merry Christmas", 400, 150);
  context.font = "80px serif";
  context.fillText("🛷🎅 🦌🦌", 400, 80);
  dynamicTexture.update();

  const santaMaterial = new BABYLON.StandardMaterial("santaMaterial", scene);
  santaMaterial.diffuseTexture = dynamicTexture;
  santaMaterial.emissiveTexture = dynamicTexture;
  santaMaterial.emissiveColor = new BABYLON.Color3(0.3, 0.3, 0.3);
  santaPlane.material = santaMaterial;

  // Ánh sáng Santa
  const santaLight = new BABYLON.PointLight(
    "santaLight",
    BABYLON.Vector3.Zero(),
    scene
  );
  santaLight.parent = santaGroup;
  santaLight.intensity = 2;
  santaLight.diffuse = new BABYLON.Color3(1, 0, 0);
}

function createStarryBackground() {
  console.log("🌌 Tạo bầu trời sao");

  // Tạo bầu trời sao với particle system
  const starsSystem = new BABYLON.ParticleSystem("stars", 3000, scene);

  const starsTexture = new BABYLON.DynamicTexture(
    "starsTexture",
    { width: 8, height: 8 },
    scene,
    false
  );
  const context = starsTexture.getContext();
  context.fillStyle = "white";
  context.fillRect(0, 0, 8, 8);
  starsTexture.update();

  starsSystem.particleTexture = starsTexture;
  starsSystem.emitter = BABYLON.Vector3.Zero();
  starsSystem.createSphereEmitter(400);

  starsSystem.color1 = new BABYLON.Color4(1, 1, 1, 0.8);
  starsSystem.color2 = new BABYLON.Color4(1, 1, 1, 0.6);
  starsSystem.minSize = 0.5;
  starsSystem.maxSize = 1.5;
  starsSystem.minLifeTime = Infinity;
  starsSystem.maxLifeTime = Infinity;
  starsSystem.emitRate = 3000;
  starsSystem.start();
}

function createEnvironment() {
  console.log("🌍 Tạo môi trường");
  const ground = BABYLON.MeshBuilder.CreateGround(
    "ground",
    { width: 200, height: 200 },
    scene
  );
  ground.position.y = -1;

  const groundMaterial = new BABYLON.StandardMaterial("groundMaterial", scene);
  groundMaterial.diffuseColor = new BABYLON.Color3(0.02, 0.03, 0.1);
  groundMaterial.alpha = 0.4;
  ground.material = groundMaterial;
}

function setupEventListeners() {
  // Click events cho picking
  scene.onPointerObservable.add((pointerInfo) => {
    if (
      pointerInfo.pickInfo.hit &&
      ornaments.includes(pointerInfo.pickInfo.pickedMesh)
    ) {
      onClick(pointerInfo.event);
    }
  });

  // Button events
  document.getElementById("centerBtn").addEventListener("click", () => {
    camera.setTarget(new BABYLON.Vector3(0, 12, 0));
    camera.radius = 25;
    console.log("🎯 CENTER BUTTON - Radius:", camera.radius);
  });

  document
    .getElementById("autoRotateBtn")
    .addEventListener("click", toggleAutoRotate);

  // Camera change logging
  camera.onViewMatrixChangedObservable.add(() => {
    if (Date.now() % 2000 < 16) {
      console.log(
        "📷 Camera - Alpha:",
        ((camera.alpha * 180) / Math.PI).toFixed(1) + "°",
        "Beta:",
        ((camera.beta * 180) / Math.PI).toFixed(1) + "°",
        "Radius:",
        camera.radius.toFixed(2)
      );
    }
  });
}

function onClick(event) {
  const mockup = document.getElementById("mockup-container");
  showRandomLocalImage();
  mockup.classList.add("visible");
  mockupVisible = true;

  mockup.style.left = event.clientX + "px";
  mockup.style.top = event.clientY + "px";

  // Auto hide sau 3 giây
  setTimeout(() => {
    if (mockupVisible) {
      mockup.classList.remove("visible");
      mockupVisible = false;
    }
  }, 3000);
}

function animate() {
  const time = Date.now() * 0.001;

  // Xoay cây tự động
  if (autoRotate) {
    treeParticles.forEach((system, index) => {
      if (system.emitter && system.emitter.rotate) {
        system.emitter.rotate(BABYLON.Axis.Y, 0.002, BABYLON.Space.WORLD);
      }
    });

    ornaments.forEach((ornament) => {
      ornament.rotate(BABYLON.Axis.Y, 0.005, BABYLON.Space.WORLD);
    });
  }

  // Hiệu ứng ngôi sao
  if (star) {
    const scale = 1 + Math.sin(time * 3) * 0.15;
    star.scaling = new BABYLON.Vector3(scale, scale, scale);
  }

  // Santa bay
  if (santaGroup) {
    const speed = time * 0.3;
    santaGroup.position.x = Math.cos(speed) * 25;
    santaGroup.position.y = 15 + Math.sin(time * 1.2) * 3;
    santaGroup.position.z = Math.sin(speed) * 25;
    santaGroup.rotation.y = -speed + Math.PI / 2;
  }
}

function showRandomLocalImage() {
  const imgElement = document.querySelector(".mockup-img");
  imgElement.src = localImages[Math.floor(Math.random() * localImages.length)];
  imgElement.onerror = () => {
    imgElement.src = "https://picsum.photos/300/400?christmas";
  };
}

function toggleAutoRotate() {
  autoRotate = !autoRotate;
  document.getElementById("autoRotateBtn").classList.toggle("active");
  console.log("🔄 AUTO ROTATE:", autoRotate ? "ON" : "OFF");
}

async function toggleCamera() {
  const video = document.getElementById("video");
  if (!handTracking) {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      video.srcObject = stream;
      video.style.display = "block";

      hands = new Hands({
        locateFile: (file) =>
          `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
      });

      hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 0,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });

      hands.onResults(onHandResults);

      cameraDevice = new Camera(video, {
        onFrame: async () => {
          if (video.readyState >= 2) {
            try {
              await hands.send({ image: video });
            } catch (err) {
              console.warn("MediaPipe error:", err);
            }
          }
        },
        width: 480,
        height: 360,
      });

      await cameraDevice.start();
      handTracking = true;
    } catch (e) {
      console.error("Camera Error:", e);
      alert("Không thể truy cập camera.");
    }
  } else {
    if (video.srcObject) video.srcObject.getTracks().forEach((t) => t.stop());
    video.style.display = "none";
    if (cameraDevice) await cameraDevice.stop();
    handTracking = false;
  }
}

function onHandResults(results) {
  if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
    const landmarks = results.multiHandLandmarks[0];
    const wrist = landmarks[0];
    const fingerTips = [8, 12, 16, 20];
    let totalDistance = 0;

    fingerTips.forEach((tipIndex) => {
      const tip = landmarks[tipIndex];
      const dist = Math.sqrt(
        Math.pow(tip.x - wrist.x, 2) + Math.pow(tip.y - wrist.y, 2)
      );
      totalDistance += dist;
    });

    if (totalDistance < 0.5) {
      camera.radius = 15; // Zoom in
    } else if (totalDistance > 1.0) {
      camera.radius = 40; // Zoom out
    }
  }
}

// Khởi tạo khi DOM ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
