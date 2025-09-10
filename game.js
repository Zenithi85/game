// Variáveis globais
let scene, camera, renderer, cube, enemy, ground;
let score = 0;
let scoreElement = document.getElementById('score');
let keys = {}; // Para rastrear teclas pressionadas
let velocityY = 0; // Para gravidade
const gravity = -0.005;
const jumpForce = 0.02; // Não usei pulo, mas pode adicionar
let gameTime = 0; // Para pontuação por tempo

// Função para inicializar a cena
function init() {
    // Cena
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87CEEB); // Céu azul
    scene.fog = new THREE.Fog(0x87CEEB, 10, 50); // Névoa pra profundidade

    // Câmera
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 2, 5); // Posição elevada pra ver o chão

    // Renderizador
    renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('gameCanvas'), antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true; // Sombras básicas
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Chão (plano verde)
    const groundGeometry = new THREE.PlaneGeometry(20, 20);
    const groundMaterial = new THREE.MeshLambertMaterial({ color: 0x228B22 });
    ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -1;
    ground.receiveShadow = true;
    scene.add(ground);

    // Cubo (jogador - verde)
    const cubeGeometry = new THREE.BoxGeometry(1, 1, 1);
    const cubeMaterial = new THREE.MeshLambertMaterial({ color: 0x00ff00 });
    cube = new THREE.Mesh(cubeGeometry, cubeMaterial);
    cube.position.set(0, 0, 0);
    cube.castShadow = true;
    scene.add(cube);

    // Esfera inimiga (vermelha, move aleatoriamente)
    const enemyGeometry = new THREE.SphereGeometry(0.5, 32, 32);
    const enemyMaterial = new THREE.MeshLambertMaterial({ color: 0xff0000 });
    enemy = new THREE.Mesh(enemyGeometry, enemyMaterial);
    enemy.position.set(3, 0, 0);
    enemy.castShadow = true;
    scene.add(enemy);

    // Iluminação melhorada
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 10, 5);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);

    // Controles de teclado
    document.addEventListener('keydown', (event) => { keys[event.code] = true; });
    document.addEventListener('keyup', (event) => { keys[event.code] = false; });

    // Iniciar animação
    animate();
}

// Função de movimento
function movePlayer() {
    const speed = 0.05;
    if (keys['KeyW'] || keys['ArrowUp']) cube.position.z -= speed;
    if (keys['KeyS'] || keys['ArrowDown']) cube.position.z += speed;
    if (keys['KeyA'] || keys['ArrowLeft']) cube.position.x -= speed;
    if (keys['KeyD'] || keys['ArrowRight']) cube.position.x += speed;
    if (keys['KeySpace']) velocityY = jumpForce; // Pulo opcional com espaço

    // Gravidade
    velocityY += gravity;
    cube.position.y += velocityY;

    // Colisão com o chão
    if (cube.position.y <= 0) {
        cube.position.y = 0;
        velocityY = 0;
    }

    // Manter no bounds
    cube.position.x = Math.max(-9, Math.min(9, cube.position.x));
    cube.position.z = Math.max(-9, Math.min(9, cube.position.z));
}

// Movimento do inimigo (simples: vai e volta no X)
function moveEnemy() {
    gameTime += 0.016; // Aproximado por frame
    enemy.position.x = 3 * Math.sin(gameTime * 0.5); // Movimento sinusoidal
    enemy.position.y = Math.abs(Math.sin(gameTime)) * 2; // Subindo e descendo
}

// Verificar colisão simples (distância entre cubo e esfera)
function checkCollision() {
    const distance = cube.position.distanceTo(enemy.position);
    if (distance < 1.2) { // Raio de colisão
        score = Math.max(0, score - 1); // Perde 1 ponto
        updateScore();
        // Pode adicionar reset de posição aqui
    }
}

// Atualizar pontuação (ganha 1 a cada 5s sem colidir)
function updateScore() {
    if (gameTime > 5) { // A cada 5s
        score++;
        gameTime = 0;
        scoreElement.textContent = `Pontos: ${score}`;
        scoreElement.classList.add('gain'); // Animação CSS
        setTimeout(() => scoreElement.classList.remove('gain'), 500);
    }
}

// Loop de animação
function animate() {
    requestAnimationFrame(animate);

    movePlayer();
    moveEnemy();
    checkCollision();
    updateScore();

    // Rotação sutil do cubo pra visual
    cube.rotation.y += 0.005;

    // Seguir o jogador com a câmera
    camera.position.x = cube.position.x;
    camera.position.z = cube.position.z + 5;
    camera.lookAt(cube.position);

    renderer.render(scene, camera);
}

// Redimensionar
function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

window.addEventListener('resize', onWindowResize);

// Inicializar
init();
