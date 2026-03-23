let scene = new THREE.Scene();
let camera = new THREE.PerspectiveCamera(75, window.innerWidth/window.innerHeight, 0.1, 1000);
let renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Controls (FPS mouse look)
let controls = new THREE.PointerLockControls(camera, document.body);
document.body.addEventListener("click", () => controls.lock());
scene.add(controls.getObject());

// Lighting
let light = new THREE.DirectionalLight(0xffffff, 1);
light.position.set(10, 20, 10);
scene.add(light);

// Floor
let floor = new THREE.Mesh(
  new THREE.PlaneGeometry(200, 200),
  new THREE.MeshBasicMaterial({ color: 0x333333 })
);
floor.rotation.x = -Math.PI / 2;
scene.add(floor);

// Player
camera.position.y = 2;
let velocity = new THREE.Vector3();
let bullets = [];
let enemyBullets = [];
let enemies = [];
let health = 100;

// Movement
let keys = {};
document.addEventListener("keydown", e => keys[e.key] = true);
document.addEventListener("keyup", e => keys[e.key] = false);

// Shoot
document.addEventListener("click", () => {
  let bullet = new THREE.Mesh(
    new THREE.SphereGeometry(0.1),
    new THREE.MeshBasicMaterial({ color: 0xffff00 })
  );
  bullet.position.copy(camera.position);
  bullet.velocity = new THREE.Vector3();
  camera.getWorldDirection(bullet.velocity);
  bullet.velocity.multiplyScalar(1);
  bullets.push(bullet);
  scene.add(bullet);
});

// Enemy
function spawnEnemy() {
  let enemy = new THREE.Mesh(
    new THREE.BoxGeometry(1, 2, 1),
    new THREE.MeshBasicMaterial({ color: 0xff0000 })
  );
  enemy.position.set(
    Math.random() * 50 - 25,
    1,
    Math.random() * -50
  );
  enemy.cooldown = 0;
  enemies.push(enemy);
  scene.add(enemy);
}

setInterval(spawnEnemy, 2000);

// Game loop
function animate() {
  requestAnimationFrame(animate);

  // Movement
  if (keys["w"]) controls.moveForward(0.2);
  if (keys["s"]) controls.moveForward(-0.2);
  if (keys["a"]) controls.moveRight(-0.2);
  if (keys["d"]) controls.moveRight(0.2);

  // Bullets
  bullets.forEach((b, i) => {
    b.position.add(b.velocity);

    enemies.forEach((e, ei) => {
      if (b.position.distanceTo(e.position) < 1) {
        scene.remove(e);
        enemies.splice(ei, 1);
        scene.remove(b);
        bullets.splice(i, 1);
      }
    });
  });

  // Enemies AI
  enemies.forEach((e) => {
    let dir = new THREE.Vector3().subVectors(camera.position, e.position).normalize();
    e.position.add(dir.multiplyScalar(0.03));

    e.cooldown--;
    if (e.cooldown <= 0) {
      let bullet = new THREE.Mesh(
        new THREE.SphereGeometry(0.1),
        new THREE.MeshBasicMaterial({ color: 0xff0000 })
      );
      bullet.position.copy(e.position);
      bullet.velocity = new THREE.Vector3().subVectors(camera.position, e.position).normalize().multiplyScalar(0.5);
      enemyBullets.push(bullet);
      scene.add(bullet);
      e.cooldown = 100;
    }
  });

  // Enemy bullets
  enemyBullets.forEach((b, i) => {
    b.position.add(b.velocity);

    if (b.position.distanceTo(camera.position) < 1) {
      health -= 10;
      console.log("Health:", health);
      scene.remove(b);
      enemyBullets.splice(i, 1);

      if (health <= 0) {
        alert("Game Over");
        location.reload();
      }
    }
  });

  renderer.render(scene, camera);
