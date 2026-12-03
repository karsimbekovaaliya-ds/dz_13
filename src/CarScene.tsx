import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { Car, Shape } from "./cars";

interface Props {
  car: Car;
  color: string;
}

const PODIUM_H = 0.15;

/** Упрощённая модель машины из примитивов */
function buildProcedural(s: Shape, body: THREE.MeshPhysicalMaterial): THREE.Group {
  const g = new THREE.Group();
  const L = s.length;
  const W = s.width;
  const clearance = s.wheelRadius * 0.9;
  const belt = s.height * 0.58;
  const x = (k: number) => k * L;

  const profile = new THREE.Shape();
  profile.moveTo(x(0.5), clearance);
  profile.lineTo(x(0.5), belt * 0.78);
  profile.lineTo(x(s.hoodEnd), belt);
  profile.lineTo(x(s.deckStart), belt);
  profile.lineTo(x(-0.5), belt * 0.95);
  profile.lineTo(x(-0.5), clearance);
  profile.closePath();
  const bodyGeo = new THREE.ExtrudeGeometry(profile, {
    depth: W - 0.2, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.1, bevelSegments: 4,
  });
  bodyGeo.translate(0, 0, -(W - 0.2) / 2);
  const bodyMesh = new THREE.Mesh(bodyGeo, body);
  bodyMesh.castShadow = true;
  g.add(bodyMesh);

  const cabin = new THREE.Shape();
  cabin.moveTo(x(s.hoodEnd), belt);
  cabin.lineTo(x(s.roofStart), s.height);
  cabin.lineTo(x(s.roofEnd), s.height);
  cabin.lineTo(x(s.deckStart), belt);
  cabin.closePath();
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x0b1118, roughness: 0.05, metalness: 0.3, clearcoat: 1 });
  const cabinGeo = new THREE.ExtrudeGeometry(cabin, { depth: W * 0.86, bevelEnabled: false });
  cabinGeo.translate(0, 0, -(W * 0.86) / 2);
  const cabinMesh = new THREE.Mesh(cabinGeo, glass);
  cabinMesh.castShadow = true;
  g.add(cabinMesh);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(x(s.roofStart - s.roofEnd)), 0.05, W * 0.86), body);
  roof.position.set(x((s.roofStart + s.roofEnd) / 2), s.height + 0.02, 0);
  g.add(roof);

  const tire = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.8 });
  const rim = new THREE.MeshStandardMaterial({ color: 0xcfd2d8, metalness: 1, roughness: 0.25 });
  for (const wx of [0.31, -0.31]) {
    for (const wz of [1, -1]) {
      const w = new THREE.Group();
      w.add(
        new THREE.Mesh(new THREE.CylinderGeometry(s.wheelRadius, s.wheelRadius, 0.3, 32), tire),
        new THREE.Mesh(new THREE.CylinderGeometry(s.wheelRadius * 0.62, s.wheelRadius * 0.62, 0.32, 24), rim)
      );
      w.rotation.x = Math.PI / 2;
      w.position.set(x(wx), s.wheelRadius, wz * (W / 2 - 0.1));
      g.add(w);
    }
  }

  const head = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff2c8, emissiveIntensity: 1.5 });
  const tail = new THREE.MeshStandardMaterial({ color: 0xff2020, emissive: 0xff1010, emissiveIntensity: 1.2 });
  for (const z of [1, -1]) {
    const h = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 0.3), head);
    h.position.set(x(0.5) + 0.1, belt * 0.85, z * W * 0.3);
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 0.34), tail);
    t.position.set(x(-0.5) - 0.1, belt * 0.9, z * W * 0.3);
    g.add(h, t);
  }
  return g;
}

/** Загружает реальную .glb модель, масштабирует и ставит на подиум */
async function loadModel(url: string, length: number, paint: THREE.Material[]): Promise<THREE.Group> {
  const gltf = await new GLTFLoader().loadAsync(import.meta.env.BASE_URL + url.replace(/^\//, ""));
  const model = gltf.scene;
  model.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = true;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const m of mats) {
      if (/body|paint|carpaint|exterior/i.test(m.name) && !paint.includes(m)) paint.push(m);
    }
  });
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const scale = length / Math.max(size.x, size.z);
  model.scale.setScalar(scale);
  const box2 = new THREE.Box3().setFromObject(model);
  const c = box2.getCenter(new THREE.Vector3());
  model.position.set(-c.x, -box2.min.y, -c.z);
  const wrap = new THREE.Group();
  wrap.add(model);
  return wrap;
}

export default function CarScene({ car, color }: Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const colorRef = useRef(color);
  const paintRef = useRef<THREE.Material[]>([]);
  const carGroupRef = useRef<THREE.Group | null>(null);

  const applyColor = (hex: string) => {
    for (const m of paintRef.current) (m as THREE.MeshStandardMaterial).color?.set(hex);
  };

  // Сцена: подиум, фон и свет
  useEffect(() => {
    const mount = mountRef.current as HTMLDivElement;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0c0d11);
    scene.fog = new THREE.Fog(0x0c0d11, 14, 30);
    sceneRef.current = scene;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    mount.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.45;

    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(7.5, 2.8, 7.5);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.8, 0);
    controls.enableDamping = true;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 1;
    controls.minDistance = 5.5;
    controls.maxDistance = 13;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;

    // Пол студии
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(30, 64),
      new THREE.MeshStandardMaterial({ color: 0x15171c, roughness: 0.5, metalness: 0.2 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Подиум и светящееся кольцо
    const podium = new THREE.Mesh(
      new THREE.CylinderGeometry(3.6, 3.7, PODIUM_H, 64),
      new THREE.MeshStandardMaterial({ color: 0xdcdde0, roughness: 0.25, metalness: 0.3 })
    );
    podium.position.y = PODIUM_H / 2;
    podium.receiveShadow = true;
    scene.add(podium);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(3.75, 0.035, 12, 96),
      new THREE.MeshStandardMaterial({ color: 0xe8c35a, emissive: 0xe8c35a, emissiveIntensity: 2 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.04;
    scene.add(ring);

    // Три прожектора на машину
    const spots: [number, number, number, number][] = [
      [-6, 9, 4, 90],
      [6, 9, -3, 60],
      [0, 10, -7, 50],
    ];
    for (const [px, py, pz, power] of spots) {
      const s = new THREE.SpotLight(0xffffff, power, 0, 0.5, 0.6, 1.2);
      s.position.set(px, py, pz);
      s.target.position.set(0, 0.6, 0);
      s.castShadow = px < 0;
      s.shadow.mapSize.set(1024, 1024);
      scene.add(s, s.target);
    }

    const resize = () => {
      renderer.setSize(mount.clientWidth, mount.clientHeight);
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(mount);
    resize();

    renderer.setAnimationLoop(() => {
      controls.update();
      renderer.render(scene, camera);
    });

    return () => {
      observer.disconnect();
      renderer.setAnimationLoop(null);
      controls.dispose();
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  // Смена машины
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    let cancelled = false;

    const place = (g: THREE.Group) => {
      if (cancelled) return;
      if (carGroupRef.current) scene.remove(carGroupRef.current);
      g.position.y += PODIUM_H;
      scene.add(g);
      carGroupRef.current = g;
      applyColor(colorRef.current);
    };

    const fallback = () => {
      const mat = new THREE.MeshPhysicalMaterial({ color: colorRef.current, metalness: 0.6, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.05 });
      paintRef.current = [mat];
      place(buildProcedural(car.shape, mat));
    };

    paintRef.current = [];
    if (car.model) {
      loadModel(car.model, car.shape.length, paintRef.current).then(place).catch(fallback);
    } else {
      fallback();
    }
    return () => {
      cancelled = true;
    };
  }, [car]);

  // Смена цвета
  useEffect(() => {
    colorRef.current = color;
    applyColor(color);
  }, [color]);

  return <div className="scene" ref={mountRef} />;
}
