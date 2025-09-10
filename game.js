// Variáveis globais
let scene, camera, renderer, cube, enemy, ground;
let score = 0;
let scoreElement = document.getElementById('score');
let keys = {};
let velocityY = 0;
const gravity = -0.005;
const jumpForce = 0.02;
let gameTime = 0;

// Função para inicializar a cena
function init() {
    // Cena
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87CEEB);
    scene.fog = new THREE.Fog(0x87CEEB, 10, 50);

    // Câmera
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 2, 5);

    // Renderizador (otimizado pra DPI alto em dispositivos modernos)
    const canvas = document.getElementById('gameCanvas');
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Suporte a retina/DPI alto
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap; // Tipo padrão em r180

    // Chão
    const groundGeometry = new THREE.PlaneGeometry(20, 20);
    const groundMaterial = new THREE.MeshLambertMaterial({ color: 0x228B22 });
    ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -1;
    ground.receiveShadow = true;
    scene.add(ground);

    // Cubo (jogador)
    const cubeGeometry = new THREE.BoxGeometry(1, 1, 1);
    const cubeMaterial = new THREE.MeshLambertMaterial({ color: 0x00ff00 });
    cube = new THREE.Mesh(cubeGeometry, cubeMaterial);
    cube.position.set(0, 0, 0);
    cube.castShadow = true;
    scene.add(cube);

    // Esfera inimiga
    const enemyGeometry = new THREE.SphereGeometry(0.5, 32, 32);
    const enemyMaterial = new THREE.MeshLambertMaterial({ color: 0xff0000 });
    enemy = new THREE.Mesh(enemyGeometry, enemyMaterial);
    enemy.position.set(3, 0, 0);
    enemy.castShadow = true;
    scene.add(enemy);

    // Iluminação
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 10, 5);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);

    // Controles
    document.addEventListener('keydown', (event) => { keys[event.code] = true; });
    document.addEventListener('keyup', (event) => { keys[event.code] = false; });

    // Iniciar animação
    animate();
}

// Movimentos (sem mudanças)
function movePlayer() {
    const speed = 0.05;
    if (keys['KeyW'] || keys['ArrowUp']) cube.position.z -= speed;
    if (keys['KeyS'] || keys['ArrowDown']) cube.position.z += speed;
    if (keys['KeyA'] || keys['ArrowLeft']) cube.position.x -= speed;
    if (keys['KeyD'] || keys['ArrowRight']) cube.position.x += speed;
    if (keys['Space']) velocityY = jumpForce;

    velocityY += gravity;
    cube.position.y += velocityY;

    if (cube.position.y <= 0) {
        cube.position.y = 0;
        velocityY = 0;
    }

    cube.position.x = Math.max(-9, Math.min(9, cube.position.x));
    cube.position.z = Math.max(-9, Math.min(9, cube.position.z));
}

function moveEnemy() {
    gameTime += 0.016;
    enemy.position.x = 3 * Math.sin(gameTime * 0.5);
    enemy.position.y = Math.abs(Math.sin(gameTime)) * 2;
}

function checkCollision() {
    const distance = cube.position.distanceTo(enemy.position);
    if (distance < 1.2) {
        score = Math.max(0, score - 1);
        updateScore();
    }
}

function updateScore() {
    if (gameTime > 5) {
        score++;
        gameTime = 0;
        scoreElement.textContent = `Pontos: ${score}`;
        scoreElement.classList.add('gain');
        setTimeout(() => scoreElement.classList.remove('gain'), 500);
    }
}

function animate() {
    requestAnimationFrame(animate);

    movePlayer();
    moveEnemy();
    checkCollision();
    updateScore();

    cube.rotation.y += 0.005;

    camera.position.x = cube.position.x;
    camera.position.z = cube.position.z + 5;
    camera.lookAt(cube.position);

    renderer.render(scene, camera);
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

window.addEventListener('resize', onWindowResize);

init();
