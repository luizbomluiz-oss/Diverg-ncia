import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { geoEquirectangular, geoPath, geoContains } from 'd3-geo';

interface InteractiveGlobe3DProps {
  worldGeoJson: any;
  hoveredCountryId: string | null;
  setHoveredCountryId: (id: string | null) => void;
  onCountryClick: (id: string) => void;
}

export const InteractiveGlobe3D: React.FC<InteractiveGlobe3DProps> = ({
  worldGeoJson,
  hoveredCountryId,
  setHoveredCountryId,
  onCountryClick,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Keep refs of values to avoid re-triggering effect
  const hoveredCountryIdRef = useRef<string | null>(null);
  hoveredCountryIdRef.current = hoveredCountryId;

  // Precompute country bounding boxes for fast hover lookup
  const countryBounds = useMemo(() => {
    if (!worldGeoJson) return [];
    
    // Simple helper to get country geopolitical group ID
    const getGroupId = (f: any): string => {
      const name = f.properties?.name || '';
      const id = String(f.id || f.properties?.iso_a3 || '');

      // Brazil standard codes
      if (name === "Brazil" || id === "076" || id === "BRA") return "BR";
      
      const northAmericaNames = [
        "United States of America", "United States", "Canada", "Mexico", "Greenland", 
        "Cuba", "Haiti", "Dominican Rep.", "Dominican Republic", "Jamaica", "Bahamas", 
        "Guatemala", "Belize", "El Salvador", "Honduras", "Nicaragua", "Costa Rica", 
        "Panama", "Puerto Rico", "Trinidad and Tobago"
      ];
      if (
        northAmericaNames.includes(name) || 
        id === "840" || id === "124" || id === "484" || id === "304" ||
        id === "USA" || id === "CAN" || id === "MEX" || id === "GRL"
      ) return "US";
      
      const asiaNames = [
        "China", "India", "Japan", "South Korea", "Dem. Rep. Korea", "North Korea", "Mongolia", 
        "Vietnam", "Thailand", "Indonesia", "Philippines", "Malaysia", "Taiwan", "Myanmar", 
        "Cambodia", "Laos", "Bangladesh", "Pakistan", "Nepal", "Bhutan", "Sri Lanka", 
        "Kazakhstan", "Uzbekistan", "Turkmenistan", "Kyrgyzstan", "Tajikistan", "Afghanistan", 
        "Iran", "Iraq", "Saudi Arabia", "Yemen", "Oman", "United Arab Emirates", "Qatar", 
        "Kuwait", "Jordan", "Syria", "Lebanon", "Israel", "Palestine", "Georgia", "Armenia", 
        "Azerbaijan", "Turkey", "Singapore", "Timor-Leste"
      ];
      if (
        asiaNames.includes(name) || 
        id === "156" || id === "356" || id === "392" || id === "410" ||
        id === "CHN" || id === "IND" || id === "JPN" || id === "KOR" || id === "TUR"
      ) return "CN";
      
      if (name === "Russia" || id === "643" || id === "RUS") return "RU";
      
      const europeNames = [
        "France", "Germany", "United Kingdom", "Italy", "Spain", "Poland", "Sweden", "Norway", 
        "Finland", "Ukraine", "Romania", "Belarus", "Greece", "Portugal", "Austria", "Hungary", 
        "Switzerland", "Netherlands", "Belgium", "Czechia", "Slovakia", "Ireland", "Denmark", 
        "Lithuania", "Latvia", "Estonia", "Iceland", "Moldova", "Bulgaria", "Albania", 
        "Macedonia", "North Macedonia", "Serbia", "Montenegro", "Kosovo", "Bosnia and Herz.", 
        "Croatia", "Slovenia", "Luxembourg", "Cyprus"
      ];
      if (europeNames.includes(name) || id === "FRA" || id === "DEU" || id === "GBR" || id === "ITA" || id === "ESP") return "EU";
      
      const mercosulNames = [
        "Argentina", "Uruguay", "Paraguay", "Bolivia", "Chile", "Peru", "Colombia", "Venezuela", 
        "Ecuador", "Guyana", "Suriname", "Falkland Is.", "French Guiana", "Fr. Guiana"
      ];
      if (mercosulNames.includes(name) || id === "032" || id === "ARG" || id === "COL" || id === "VEN" || id === "CHL") return "AR";
      
      const africaNames = [
        "South Africa", "Nigeria", "Egypt", "Algeria", "Morocco", "Angola", "Ethiopia", "Kenya", 
        "Ghana", "Tanzania", "Sudan", "Libya", "Tunisia", "Congo", "Democratic Republic of the Congo", 
        "Somalia", "Mali", "Niger", "Chad", "Zimbabwe", "Zambia", "Mozambique", "Madagascar", 
        "Botswana", "Namibia", "Mauritania", "Senegal", "Gambia", "Guinea-Bissau", "Guinea", 
        "Sierra Leone", "Liberia", "Cote d'Ivoire", "Côte d'Ivoire", "Burkina Faso", "Togo", 
        "Benin", "Cameroon", "Central African Rep.", "Gabon", "Eq. Guinea", "Uganda", "Rwanda", 
        "Burundi", "Eritrea", "Djibouti", "S. Sudan", "South Sudan", "Malawi", "Lesotho", 
        "Swaziland", "Eswatini", "Western Sahara"
      ];
      if (africaNames.includes(name) || id === "ZAF" || id === "EGY" || id === "NGA" || id === "DZA" || id === "ETH") return "AF";
      
      const oceaniaNames = [
        "Australia", "New Zealand", "Papua New Guinea", "Fiji", "Solomon Islands", "Vanuatu", 
        "New Caledonia", "Solomon Is."
      ];
      if (oceaniaNames.includes(name) || id === "036" || id === "AUS" || id === "NZL") return "OC";

      return "";
    };

    return worldGeoJson.features.map((feature: any) => {
      let minLon = 180, maxLon = -180, minLat = 90, maxLat = -90;
      
      const checkCoords = (coords: any[]) => {
        if (typeof coords[0] === 'number') {
          const [lon, lat] = coords;
          if (lon < minLon) minLon = lon;
          if (lon > maxLon) maxLon = lon;
          if (lat < minLat) minLat = lat;
          if (lat > maxLat) maxLat = lat;
        } else {
          coords.forEach(checkCoords);
        }
      };
      
      if (feature.geometry && feature.geometry.coordinates) {
        checkCoords(feature.geometry.coordinates);
      }
      
      return {
        id: getGroupId(feature),
        feature,
        bounds: [minLon, minLat, maxLon, maxLat]
      };
    });
  }, [worldGeoJson]);

  // Setup offscreen canvas redrawing when hovered country changes
  const redrawCanvasTexture = useMemo(() => {
    if (typeof window === 'undefined') return () => {};
    
    const canvas = document.createElement('canvas');
    canvas.width = 2048;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');
    if (!ctx) return () => {};

    // Standard equirectangular projection mapping to 2048x1024 canvas
    const projection = geoEquirectangular().translate([1024, 512]).scale(1024 / Math.PI);
    const d3PathGenerator = geoPath().projection(projection).context(ctx);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;

    const redraw = (currentHoverId: string | null) => {
      if (!worldGeoJson) return;
      ctx.clearRect(0, 0, 2048, 1024);

      worldGeoJson.features.forEach((feature: any) => {
        // Simple helper duplicate to avoid circular reference in canvas
        const name = feature.properties?.name || '';
        const id = String(feature.id || feature.properties?.iso_a3 || '');
        let groupId = "";
        if (name === "Brazil" || id === "076" || id === "BRA") groupId = "BR";
        else if ([
          "United States of America", "United States", "Canada", "Mexico", "Greenland", 
          "Cuba", "Haiti", "Dominican Rep.", "Dominican Republic", "Jamaica", "Bahamas"
        ].includes(name) || id === "USA" || id === "CAN" || id === "MEX" || id === "GRL") groupId = "US";
        else if (["China", "India", "Japan", "South Korea", "Dem. Rep. Korea", "North Korea", "Mongolia"].includes(name) || id === "CHN" || id === "IND" || id === "JPN" || id === "KOR") groupId = "CN";
        else if (name === "Russia" || id === "643" || id === "RUS") groupId = "RU";
        else if (["France", "Germany", "United Kingdom", "Italy", "Spain", "Poland", "Sweden", "Norway"].includes(name) || id === "FRA" || id === "DEU" || id === "GBR" || id === "ITA") groupId = "EU";
        else if (["Argentina", "Uruguay", "Paraguay", "Bolivia", "Chile", "Peru", "Colombia", "Venezuela"].includes(name) || id === "ARG" || id === "COL") groupId = "AR";
        else if (["South Africa", "Nigeria", "Egypt", "Algeria", "Morocco", "Angola"].includes(name) || id === "ZAF" || id === "EGY" || id === "NGA") groupId = "AF";
        else if (["Australia", "New Zealand", "Papua New Guinea"].includes(name) || id === "AUS" || id === "NZL") groupId = "OC";

        const isBrazil = groupId === 'BR';
        const isHovered = currentHoverId === groupId && groupId !== '';

        ctx.beginPath();
        d3PathGenerator(feature);

        // DO NOT draw standard land fillings to let the satellite texture shine through beautifully!
        if (isBrazil) {
          // Brazil (Gold Highlight): Thick golden border
          ctx.strokeStyle = '#FFD700';
          ctx.lineWidth = 2.5;
          ctx.stroke();

          // Soft translucent golden interior fill
          ctx.fillStyle = 'rgba(255, 215, 0, 0.12)';
          ctx.fill();
        } else if (groupId !== "") {
          // Other geopolitical blocks: translucent stroke with their respective colors to keep blocks recognizable
          if (groupId === 'US') ctx.strokeStyle = 'rgba(59, 130, 246, 0.45)';
          else if (groupId === 'CN') ctx.strokeStyle = 'rgba(239, 68, 68, 0.45)';
          else if (groupId === 'RU') ctx.strokeStyle = 'rgba(168, 85, 247, 0.45)';
          else if (groupId === 'EU') ctx.strokeStyle = 'rgba(234, 179, 8, 0.45)';
          else if (groupId === 'AR') ctx.strokeStyle = 'rgba(6, 182, 212, 0.45)';
          else if (groupId === 'AF') ctx.strokeStyle = 'rgba(249, 115, 22, 0.45)';
          else if (groupId === 'OC') ctx.strokeStyle = 'rgba(20, 184, 166, 0.45)';
          
          ctx.lineWidth = isHovered ? 1.8 : 0.8;
          ctx.stroke();

          // Gentle hover highlight fill on alliance
          if (isHovered) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
            ctx.fill();
          }
        } else {
          // Neutral/other countries: fine, clean and translucid border
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }

        // Standard hover feedback (except Brazil which has its golden highlight)
        if (isHovered && !isBrazil) {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
          ctx.lineWidth = 1.6;
          ctx.stroke();
          ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
          ctx.fill();
        }
      });

      texture.needsUpdate = true;
    };

    return { redraw, texture };
  }, [worldGeoJson]);

  // Handle active redrawing when hovered country changes from React state
  useEffect(() => {
    if (redrawCanvasTexture) {
      redrawCanvasTexture.redraw(hoveredCountryId);
    }
  }, [hoveredCountryId, redrawCanvasTexture]);

  useEffect(() => {
    if (!containerRef.current || !worldGeoJson) return;

    const width = containerRef.current.clientWidth || 800;
    const height = containerRef.current.clientHeight || 500;

    // 1. Scene setup
    const scene = new THREE.Scene();

    // 2. Camera setup
    const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 100);
    camera.position.set(0, 0, 2.2);

    // 3. WebGLRenderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    containerRef.current.appendChild(renderer.domElement);

    // 4. OrbitControls setup
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.enablePan = false;
    controls.rotateSpeed = 0.6;
    controls.zoomSpeed = 0.8;
    controls.minDistance = 1.04; // Allow zooming extremely close to the vector surface
    controls.maxDistance = 6.0;  // Expand zoom out
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.3; // Gentle and smooth slow rotation (0.3)
    // Complete rotation freedom horizontally & vertically
    controls.minPolarAngle = 0;
    controls.maxPolarAngle = Math.PI;

    // 5. Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.35); // High ambient light for uniform planet brightness (Google Earth style)
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xffffff, 0.45); // Direct daylight aligned near the camera axis
    sunLight.position.set(0, 0.5, 4);
    scene.add(sunLight);

    // 6. Deep space starry background system
    const starCount = 1200;
    const starGeometry = new THREE.BufferGeometry();
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount * 3; i += 3) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = 25 + Math.random() * 15;
      starPositions[i] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i + 1] = r * Math.sin(phi) * Math.sin(theta);
      starPositions[i + 2] = r * Math.cos(phi);
    }
    starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMaterial = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.055,
      transparent: true,
      opacity: 0.45,
    });
    const stars = new THREE.Points(starGeometry, starMaterial);
    scene.add(stars);

    // 7. Base Earth Globe Mesh (Satellite View Google Earth style)
    const textureLoader = new THREE.TextureLoader();
    const earthGeometry = new THREE.SphereGeometry(1.0, 64, 64);
    const earthMaterial = new THREE.MeshPhongMaterial({
      color: 0xffffff, // Neutral white base to preserve realistic satellite colors
      shininess: 15,
      specular: new THREE.Color(0x333333),
    });
    const earth = new THREE.Mesh(earthGeometry, earthMaterial);
    scene.add(earth);

    // Load actual high definition satellite maps from jsdelivr CDN
    textureLoader.load(
      'https://cdn.jsdelivr.net/gh/mrdoob/three.js@master/examples/textures/planets/earth_atmos_2048.jpg',
      (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        earthMaterial.map = texture;
        earthMaterial.needsUpdate = true;
      }
    );

    // 8. Vector Country Overlay Mesh (renders our transparent boundaries with glowing golden Brazil)
    const overlayGeometry = new THREE.SphereGeometry(1.002, 64, 64);
    const overlayMaterial = new THREE.MeshPhongMaterial({
      map: redrawCanvasTexture.texture,
      transparent: true,
      depthWrite: false,
      shininess: 15,
      specular: new THREE.Color(0x222222),
      emissive: new THREE.Color(0xd97706), // warm golden self-emissive tone to make Brazil gold glow
      emissiveIntensity: 0.35,
    });
    const overlay = new THREE.Mesh(overlayGeometry, overlayMaterial);
    scene.add(overlay);

    // Asynchronously load normal/bump map for natural mountain and seabed depth
    textureLoader.load(
      'https://cdn.jsdelivr.net/gh/mrdoob/three.js@master/examples/textures/planets/earth_normal_2048.jpg',
      (normalTex) => {
        earthMaterial.bumpMap = normalTex;
        earthMaterial.bumpScale = 0.015; // Natural subtle relief depth
        earthMaterial.needsUpdate = true;

        overlayMaterial.bumpMap = normalTex;
        overlayMaterial.bumpScale = 0.012; 
        overlayMaterial.needsUpdate = true;
      }
    );

    // Asynchronously load specular map for glossy/matte surface split
    textureLoader.load(
      'https://cdn.jsdelivr.net/gh/mrdoob/three.js@master/examples/textures/planets/earth_specular_2048.jpg',
      (specularTex) => {
        earthMaterial.specularMap = specularTex;
        earthMaterial.needsUpdate = true;

        overlayMaterial.specularMap = specularTex;
        overlayMaterial.needsUpdate = true;
      }
    );

    // 11. Raycaster for precise interactive hovered country detection
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const handleMouseMove = (event: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      
      mouse.x = (x / rect.width) * 2 - 1;
      mouse.y = -(y / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObject(earth);

      if (intersects.length > 0) {
        const uv = intersects[0].uv;
        if (uv) {
          // Equirectangular mapping coordinates mapping:
          const lon = uv.x * 360 - 180;
          const lat = uv.y * 180 - 90;

          // Highly optimized containment test with cached and bounds filtering
          let foundGroupId: string | null = null;
          
          // 1. Check last matched country first for 60fps performance
          const currentId = hoveredCountryIdRef.current;
          if (currentId) {
            const cachedCountry = countryBounds.find(c => c.id === currentId);
            if (cachedCountry && lat >= cachedCountry.bounds[1] && lat <= cachedCountry.bounds[3] &&
                lon >= cachedCountry.bounds[0] && lon <= cachedCountry.bounds[2]) {
              if (geoContains(cachedCountry.feature, [lon, lat])) {
                foundGroupId = currentId;
              }
            }
          }

          // 2. Full scan bounds check only if cursor left previous country boundary
          if (!foundGroupId) {
            for (const country of countryBounds) {
              const [minLon, minLat, maxLon, maxLat] = country.bounds;
              if (lat >= minLat && lat <= maxLat && lon >= minLon && lon <= maxLon) {
                if (geoContains(country.feature, [lon, lat])) {
                  foundGroupId = country.id;
                  break;
                }
              }
            }
          }

          if (foundGroupId !== hoveredCountryIdRef.current) {
            setHoveredCountryId(foundGroupId);
          }
        }
      } else {
        if (hoveredCountryIdRef.current !== null) {
          setHoveredCountryId(null);
        }
      }
    };

    let mouseDownX = 0;
    let mouseDownY = 0;

    const handleMouseDown = (event: MouseEvent) => {
      mouseDownX = event.clientX;
      mouseDownY = event.clientY;
    };

    const handleClick = (event: MouseEvent) => {
      // Don't trigger click if the user was dragging/panning the camera
      const dx = event.clientX - mouseDownX;
      const dy = event.clientY - mouseDownY;
      const moveDistance = Math.sqrt(dx * dx + dy * dy);
      if (moveDistance > 4) return;

      const rect = renderer.domElement.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      mouse.x = (x / rect.width) * 2 - 1;
      mouse.y = -(y / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObject(earth);

      if (intersects.length > 0 && hoveredCountryIdRef.current) {
        onCountryClick(hoveredCountryIdRef.current);
      }
    };

    renderer.domElement.addEventListener('mousedown', handleMouseDown);
    renderer.domElement.addEventListener('mousemove', handleMouseMove);
    renderer.domElement.addEventListener('click', handleClick);

    // 12. Animation loop
    let animationFrameId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();
      
      // Slow background stars rotation for deep space realism
      stars.rotation.y = elapsedTime * 0.0015;

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    // 13. Responsive resizing
    const handleResize = () => {
      if (!containerRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    // 14. Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      if (renderer.domElement && containerRef.current) {
        renderer.domElement.removeEventListener('mousedown', handleMouseDown);
        renderer.domElement.removeEventListener('mousemove', handleMouseMove);
        renderer.domElement.removeEventListener('click', handleClick);
        containerRef.current.removeChild(renderer.domElement);
      }
      scene.clear();
      renderer.dispose();
      earthGeometry.dispose();
      earthMaterial.dispose();
      overlayGeometry.dispose();
      overlayMaterial.dispose();
      starGeometry.dispose();
      starMaterial.dispose();
    };
  }, [worldGeoJson, countryBounds, redrawCanvasTexture]);

  return (
    <div className="w-full h-full relative" ref={containerRef}>
      {/* Offscreen rendering layer to load canvas and redraw it */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};
