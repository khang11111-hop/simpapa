
import * as THREE from
'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

// =====================================
// 1. KHỞI TẠO
// =====================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.Fog(0x87ceeb, 180, 850);

const camera = new THREE.PerspectiveCamera(
    70, window.innerWidth / window.innerHeight, 0.1, 1500
);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.body.appendChild(renderer.domElement);

// Ánh sáng
const hemi = new THREE.HemisphereLight(0xcceeff, 0x526044, 2);
scene.add(hemi);

const sun = new THREE.DirectionalLight(0xffe0b0, 3);
sun.position.set(-150, 250, 100);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
scene.add(sun);

// =====================================
// 2. VẬT LIỆU
// =====================================

const mat = (color, roughness = 0.8) =>
    new THREE.MeshStandardMaterial({ color, roughness });

const grassMat = mat(0x668d4d);
const roadMat = mat(0x30343a);
const sidewalkMat = mat(0xbab8a9);
const sandMat = mat(0xe5cf9a);
const seaMat = new THREE.MeshStandardMaterial({
    color: 0x168eae,
    roughness: 0.25,
    metalness: 0.1
});

// =====================================
// 3. MẶT ĐẤT VÀ BIỂN
// =====================================

const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(1200, 1200),
    grassMat
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.1;
ground.receiveShadow = true;
scene.add(ground);

// Bãi cát
const beach = new THREE.Mesh(
    new THREE.PlaneGeometry(180, 1200),
    sandMat
);
beach.rotation.x = -Math.PI / 2;
beach.position.set(390, 0.02, 0);
scene.add(beach);

// Đại dương
const sea = new THREE.Mesh(
    new THREE.PlaneGeometry(700, 1200),
    seaMat
);
sea.rotation.x = -Math.PI / 2;
sea.position.set(830, 0, 0);
scene.add(sea);

// =====================================
// 4. ĐƯỜNG PHỐ
// =====================================

function road(x, z, w, d) {
    const r = new THREE.Mesh(
        new THREE.BoxGeometry(w, 0.12, d),
        roadMat
    );
    r.position.set(x, 0.04, z);
    r.receiveShadow = true;
    scene.add(r);
}

for (let i = -5; i <= 4; i++) {
    road(i * 100, 0, 18, 1100);
    road(0, i * 100, 850, 18);
}

// Vạch kẻ đường
const lineMat = mat(0xf2dc80);

for (let i = -5; i <= 4; i++) {
    for (let z = -530; z <= 530; z += 25) {
        const line = new THREE.Mesh(
            new THREE.BoxGeometry(0.3, 0.03, 10),
            lineMat
        );
        line.position.set(i * 100, 0.12, z);
        scene.add(line);
    }
}

// =====================================
// 5. TÒA NHÀ VÀ CỬA SỔ
// =====================================

const buildingColors = [
    0xaaa9a1, 0xd2b99b, 0x9baab5,
    0xb6b6bd, 0x777d89, 0xd6c8b0,
    0x8a9c9f, 0xc4a5a0
];

function createBuilding(x, z) {
    const w = 15 + Math.random() * 18;
    const d = 15 + Math.random() * 18;
    const h = 18 + Math.random() * 95;

    const group = new THREE.Group();

    const building = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        mat(buildingColors[
            Math.floor(Math.random() * buildingColors.length)
        ])
    );

    building.position.y = h / 2;
    building.castShadow = true;
    building.receiveShadow = true;
    group.add(building);

    // Các hàng cửa sổ
    const glass = new THREE.MeshStandardMaterial({
        color: 0x80c9df,
        emissive: 0x193b50,
        roughness: 0.3
    });

    for (let y = 4; y < h - 2; y += 6) {
        for (let xx = -w / 2 + 3; xx < w / 2 - 2; xx += 5) {
            const windowMesh = new THREE.Mesh(
                new THREE.BoxGeometry(2.3, 2.7, 0.12),
                glass
            );
            windowMesh.position.set(xx, y, d / 2 + 0.07);
            group.add(windowMesh);
        }
    }

    group.position.set(x, 0, z);
    scene.add(group);
}

// Xây dựng các khu phố
for (let gx = -4; gx <= 3; gx++) {
    for (let gz = -5; gz <= 4; gz++) {

        // Chừa khu vực bãi biển
        if (gx >= 3) continue;

        for (let a of [-34, 0, 34]) {
            for (let b of [-34, 0, 34]) {
                if (Math.random() > 0.15) {
                    createBuilding(
                        gx * 100 + a,
                        gz * 100 + b
                    );
                }
            }
        }
    }
}

// =====================================
// 6. CÂY CỌ
// =====================================

function createPalm(x, z) {
    const palm = new THREE.Group();

    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.35, 0.55, 8, 8),
        mat(0x88613b)
    );
    trunk.position.y = 4;
    palm.add(trunk);

    const leafMat = mat(0x187e40);

    for (let i = 0; i < 7; i++) {
        const leaf = new THREE.Mesh(
            new THREE.BoxGeometry(0.7, 0.18, 5),
            leafMat
        );

        leaf.position.y = 8;
        leaf.rotation.y = i * Math.PI * 2 / 7;
        leaf.rotation.x = -0.35;
        palm.add(leaf);
    }

    palm.position.set(x, 0, z);
    scene.add(palm);
}

// Hàng cây trên bãi biển
for (let z = -500; z <= 500; z += 35) {
    createPalm(310, z);
    createPalm(350, z + 15);
}

// =====================================
// 7. ĐÈN ĐƯỜNG
// =====================================

function createLamp(x, z) {
    const group = new THREE.Group();

    const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.17, 8, 8),
        mat(0x333333)
    );
    pole.position.y = 4;
    group.add(pole);

    const arm = new THREE.Mesh(
        new THREE.BoxGeometry(2.5, 0.12, 0.12),
        mat(0x333333)
    );
    arm.position.set(1, 7.5, 0);
    group.add(arm);

    const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.35, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0xffe7a0 })
    );
    bulb.position.set(2, 7.3, 0);
    group.add(bulb);

    group.position.set(x, 0, z);
    scene.add(group);
}

for (let z = -450; z <= 450; z += 60) {
    createLamp(12, z);
}

// =====================================
// 8. NHÂN VẬT
// =====================================

const player = new THREE.Group();

const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.48, 1.05, 5, 10),
    mat(0x2464a5)
);
body.position.y = 1.15;
body.castShadow = true;
player.add(body);

const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 20, 20),
    mat(0xe7b58c)
);
head.position.y = 2.05;
player.add(head);

const legs = [];

for (const x of [-0.22, 0.22]) {
    const leg = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.75, 0.35),
        mat(0x202b40)
    );
    leg.position.set(x, 0.42, 0);
    player.add(leg);
    legs.push(leg);
}

player.position.set(0, 0, 0);
scene.add(player);

// =====================================
// 9. XE Ô TÔ
// =====================================

function createCar(color, x, z) {
    const car = new THREE.Group();

    const carPaint = new THREE.MeshStandardMaterial({
        color,
        metalness: 0.45,
        roughness: 0.3
    });

    const base = new THREE.Mesh(
        new THREE.BoxGeometry(2.5, 0.85, 4.6),
        carPaint
    );
    base.position.y = 0.9;
    base.castShadow = true;
    car.add(base);

    const cabin = new THREE.Mesh(
        new THREE.BoxGeometry(2, 0.9, 2.2),
        mat(0x253c4d, 0.3)
    );
    cabin.position.set(0, 1.7, -0.15);
    car.add(cabin);

    const wheels = [];

    for (const xx of [-1.25, 1.25]) {
        for (const zz of [-1.5, 1.5]) {
            const wheel = new THREE.Mesh(
                new THREE.CylinderGeometry(0.42, 0.42, 0.32, 18),
                mat(0x111111)
            );

            wheel.rotation.z = Math.PI / 2;
            wheel.position.set(xx, 0.42, zz);
            car.add(wheel);
            wheels.push(wheel);
        }
    }

    // Đèn xe
    for (const xx of [-0.85, 0.85]) {
        const light = new THREE.Mesh(
            new THREE.BoxGeometry(0.5, 0.25, 0.1),
            new THREE.MeshBasicMaterial({ color: 0xffffcc })
        );
        light.position.set(xx, 1, -2.31);
        car.add(light);
    }

    car.position.set(x, 0, z);
    scene.add(car);

    return { car, wheels };
}

const carData = createCar(0xdd2929, 0, 15);
const car = carData.car;
const wheels = carData.wheels;

// Một số xe đậu trong thành phố
const parkedCars = [];

for (let i = 0; i < 10; i++) {
    parkedCars.push(
        createCar(
            [0x2255aa, 0xe3d5c0, 0x222222, 0xdddddd][i % 4],
            -15 - Math.floor(i / 3) * 100,
            -40 + (i % 3) * 8
        )
    );
}

// =====================================
// 10. NPC ĐI BỘ
// =====================================

const npcs = [];

for (let i = 0; i < 18; i++) {
    const npc = new THREE.Group();

    const shirt = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.35, 0.75, 4, 8),
        mat([0xc64d38, 0x3366bb, 0x44aa77][i % 3])
    );
    shirt.position.y = 1.1;
    npc.add(shirt);

    const face = new THREE.Mesh(
        new THREE.SphereGeometry(0.27, 12, 12),
        mat(0xdca985)
    );
    face.position.y = 2;
    npc.add(face);

    npc.position.set(
        -150 + Math.random() * 350,
        0,
        -200 + Math.random() * 400
    );

    scene.add(npc);

    npcs.push({
        mesh: npc,
        angle: Math.random() * Math.PI * 2,
        speed: 1 + Math.random() * 1.5
    });
}

// =====================================
// 11. ĐIỀU KHIỂN GAME
// =====================================

const keys = {};
let yaw = 0;
let inCar = false;
let speed = 0;
let jumpVelocity = 0;
let playerY = 0;

const clock = new THREE.Clock();

window.addEventListener('keydown', e => {
    keys[e.code] = true;

    if (e.code === 'KeyE') {
        if (inCar || player.position.distanceTo(car.position) < 5) {
            inCar = !inCar;

            document.getElementById('status').textContent =
                inCar ? '🚗 Đang lái xe' : '🚶 Đang đi bộ';

            if (inCar) {
                player.visible = false;
                speed = 0;
            } else {
                player.visible = true;
                player.position.copy(car.position);
                player.position.x += 3;
                playerY = 0;
                player.position.y = 0;
            }
        }
    }

    if (e.code === 'Space' && !inCar && playerY === 0) {
        jumpVelocity = 8;
    }
});

window.addEventListener('keyup', e => {
    keys[e.code] = false;
});

// Chuột xoay camera
renderer.domElement.addEventListener('click', () => {
    renderer.domElement.requestPointerLock();
});

document.addEventListener('mousemove', e => {
    if (document.pointerLockElement === renderer.domElement) {
        yaw -= e.movementX * 0.002;
    }
});

document.addEventListener('pointerlockchange', () => {
    document.getElementById('message').style.display =
        document.pointerLockElement === renderer.domElement
            ? 'none'
            : 'block';
});

// =====================================
// 12. CẬP NHẬT NHÂN VẬT
// =====================================

function updatePlayer(dt) {
    if (inCar) {
        if (keys.KeyW) speed += 22 * dt;
        if (keys.KeyS) speed -= 22 * dt;

        speed *= Math.pow(0.985, dt * 60);
        speed = THREE.MathUtils.clamp(speed, -12, 38);

        if (Math.abs(speed) > 0.5) {
            const turn = keys.KeyA ? 1 : keys.KeyD ? -1 : 0;
            car.rotation.y += turn * dt * 1.5 *
                Math.sign(speed);
        }

        car.position.x -= Math.sin(car.rotation.y) * speed * dt;
        car.position.z -= Math.cos(car.rotation.y) * speed * dt;

        wheels.forEach(w => {
            w.rotation.x += speed * dt;
        });

    } else {
        let forward = 0;
        let side = 0;

        if (keys.KeyW) forward++;
        if (keys.KeyS) forward--;
        if (keys.KeyA) side--;
        if (keys.KeyD) side++;

        const direction = new THREE.Vector3(
            -Math.sin(yaw) * forward + Math.cos(yaw) * side,
            0,
            -Math.cos(yaw) * forward - Math.sin(yaw) * side
        );

        if (direction.length() > 0) {
            direction.normalize();

            const running = keys.ShiftLeft || keys.ShiftRight;
            const walkSpeed = running ? 19 : 11;

            player.position.addScaledVector(
                direction, walkSpeed * dt
            );

            player.rotation.y = Math.atan2(
                -direction.x, -direction.z
            );

            legs.forEach((leg, i) => {
                leg.rotation.x = Math.sin(
                    clock.elapsedTime * 12 + i * Math.PI
                ) * 0.45;
            });
        } else {
            legs.forEach(leg => leg.rotation.x = 0);
        }

        // Nhảy
        jumpVelocity -= 20 * dt;
        playerY += jumpVelocity * dt;

        if (playerY < 0) {
            playerY = 0;
            jumpVelocity = 0;
        }

        player.position.y = playerY;
    }

    // Giới hạn thành phố
    const target = inCar ? car : player;
    target.position.x = THREE.MathUtils.clamp(
        target.position.x, -520, 330
    );
    target.position.z = THREE.MathUtils.clamp(
        target.position.z, -540, 540
    );
}

// =====================================
// 13. CAMERA THEO NHÂN VẬT
// =====================================

function updateCamera() {
    const target = inCar ? car : player;

    const distance = inCar ? 12 : 7;
    const height = inCar ? 5 : 3.5;

    const desired = new THREE.Vector3(
        target.position.x + Math.sin(yaw) * distance,
        target.position.y + height,
        target.position.z + Math.cos(yaw) * distance
    );

    camera.position.lerp(desired, 0.12);

    camera.lookAt(
        target.position.x,
        target.position.y + 1.4,
        target.position.z
    );
}

// =====================================
// 14. NPC DI CHUYỂN
// =====================================

function updateNPC(dt) {
    npcs.forEach(npc => {
        npc.angle += (Math.random() - 0.5) * dt * 0.5;

        npc.mesh.position.x +=
            Math.cos(npc.angle) * npc.speed * dt;

        npc.mesh.position.z +=
            Math.sin(npc.angle) * npc.speed * dt;

        if (Math.abs(npc.mesh.position.x) > 250 ||
            Math.abs(npc.mesh.position.z) > 450) {
            npc.angle += Math.PI;
        }

        npc.mesh.rotation.y = -npc.angle;
    });
}

// =====================================
// 15. MINIMAP
// =====================================

const mapCanvas = document.getElementById('mapCanvas');
const ctx = mapCanvas.getContext('2d');

function drawMap() {
    const size = 180;
    const center = 90;

    const target = inCar ? car : player;

    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = '#294a39';
    ctx.fillRect(0, 0, size, size);

    // Đường phố
    ctx.fillStyle = '#858585';

    for (let i = -5; i <= 4; i++) {
        const pos = center + (i * 100 - target.position.x) * 0.55;
        ctx.fillRect(pos - 3, 0, 6, size);
    }

    for (let i = -5; i <= 4; i++) {
        const pos = center + (i * 100 - target.position.z) * 0.55;
        ctx.fillRect(0, pos - 3, size, 6);
    }

    // Biển
    const seaX = center + (500 - target.position.x) * 0.55;
    ctx.fillStyle = '#168eae';
    ctx.fillRect(seaX, 0, size - seaX, size);

    // Người chơi
    ctx.fillStyle = '#ff3333';
    ctx.beginPath();
    ctx.arc(center, center, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'white';
    ctx.lineWidth = 2;
    ctx.stroke();
}

// =====================================
// 16. THỜI GIAN NGÀY VÀ ĐÊM
// =====================================

let gameTime = 12;

function updateTime(dt) {
    gameTime += dt * 0.025;

    if (gameTime >= 24) gameTime = 0;

    const hour = Math.floor(gameTime);
    const minute = Math.floor((gameTime % 1) * 60);

    document.getElementById('clock').textContent =
        String(hour).padStart(2, '0') + ':' +
        String(minute).padStart(2, '0');

    const night = hour < 6 || hour >= 19;

    sun.intensity = night ? 0.25 : 3;
    hemi.intensity = night ? 0.45 : 2;

    scene.background.set(
        night ? 0x10182e : 0x87ceeb
    );
}

// =====================================
// 17. VÒNG LẶP GAME
// =====================================

function animate() {
    requestAnimationFrame(animate);

    const dt = Math.min(clock.getDelta(), 0.04);

    updatePlayer(dt);
    updateCamera();
    updateNPC(dt);
    updateTime(dt);
    drawMap();

    renderer.render(scene, camera);
}

animate();

// =====================================
// 18. RESPONSIVE
// =====================================

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );
});
