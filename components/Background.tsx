
import React, { useEffect, useRef } from 'react';

interface BackgroundProps {
  level: number;
}

const Background: React.FC<BackgroundProps> = ({ level }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rotationRef = useRef(0);
  const requestRef = useRef<number>(0);

  // Night: Level 1, 3, 5 | Day: Level 2, 4
  const isDayMode = level % 2 === 0;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };

    window.addEventListener('resize', resize);
    resize();

    const AXIAL_TILT = 23.4 * (Math.PI / 180);
    
    const continentCenters = [
      { lat: 15, lon: 20, size: 0.8 },   // Africa
      { lat: 50, lon: 20, size: 0.6 },   // Europe
      { lat: 45, lon: 90, size: 0.9 },   // Asia
      { lat: -25, lon: 135, size: 0.5 }, // Australia
      { lat: 45, lon: -100, size: 0.8 }, // North America
      { lat: -20, lon: -60, size: 0.7 }, // South America
      { lat: -85, lon: 0, size: 1.0 },   // Antarctica
      { lat: 15, lon: 110, size: 0.4 },  // SE Asia
      { lat: 75, lon: -40, size: 0.4 },  // Greenland
    ];

    const getBasePoint = (lat: number, lon: number) => {
      const phi = (90 - lat) * (Math.PI / 180);
      const theta = (lon + 180) * (Math.PI / 180);
      return {
        x: Math.sin(phi) * Math.cos(theta),
        y: Math.cos(phi),
        z: Math.sin(phi) * Math.sin(theta)
      };
    };

    const isLand = (lat: number, lon: number) => {
      let maxWeight = 0;
      for (const center of continentCenters) {
        const dLat = lat - center.lat;
        let dLon = lon - center.lon;
        if (dLon > 180) dLon -= 360;
        if (dLon < -180) dLon += 360;
        const dist = Math.sqrt(dLat * dLat + dLon * dLon);
        const weight = Math.max(0, (center.size * 55 - dist) / 55);
        maxWeight += weight;
      }
      const noise = Math.sin(lat * 0.8) * Math.cos(lon * 0.8) * 0.2;
      return (maxWeight + noise) > 0.38;
    };

    const points: { x: number; y: number; z: number; color: string; size: number; alpha: number; type: string }[] = [];

    // Extremely low density for maximum performance
    const latSteps = isDayMode ? 40 : 30;
    const lonSteps = isDayMode ? 70 : 50;

    for (let i = 0; i < latSteps; i++) {
        const lat = (i / latSteps) * 180 - 90;
        for (let j = 0; j < lonSteps; j++) {
            const lon = (j / lonSteps) * 360 - 180;
            const p = getBasePoint(lat, lon);
            const land = isLand(lat, lon);

            if (isDayMode) {
                if (land) {
                    points.push({
                        ...p,
                        color: '#15803d', 
                        size: 8.0, // Very large points to cover area with minimal count
                        alpha: 1.0,
                        type: 'land'
                    });
                } else {
                    points.push({
                        ...p,
                        color: '#1e3a8a', 
                        size: 7.0,
                        alpha: 1.0,
                        type: 'water'
                    });
                }
            } else {
                if (land) {
                    const isCity = Math.random() > 0.95;
                    points.push({
                        ...p,
                        color: isCity ? '#fbbf24' : '#064e3b',
                        size: isCity ? 4.0 : 2.0,
                        alpha: isCity ? 0.9 : 0.3,
                        type: isCity ? 'city' : 'land'
                    });
                }
            }
        }
    }

    // Grid Lines (Latitude and Longitude)
    // Longitude lines: 10 lines at equal angles (36 degrees apart)
    for (let lon = 0; lon < 360; lon += 36) {
      const isPrime = lon === 0 || lon === 180;
      for (let lat = -90; lat <= 90; lat += 2) {
        const p = getBasePoint(lat, lon);
        points.push({
          ...p,
          color: isPrime ? '#22d3ee' : (isDayMode ? '#ffffff' : '#64748b'),
          size: isPrime ? 1.8 : 1.2,
          alpha: isPrime ? 0.9 : 0.5,
          type: 'grid'
        });
      }
    }
    
    // Latitude lines: 10 lines (spaced every 18 degrees)
    // "Different size" - Varying point size based on latitude (thicker at equator)
    for (let lat = -90; lat <= 90; lat += 18) {
      const isEquator = lat === 0;
      // Size varies based on latitude: thicker at equator, thinner at poles
      const latSize = isEquator ? 2.2 : (1.4 * Math.cos(lat * Math.PI / 180) + 0.6);
      for (let lon = 0; lon < 360; lon += 2) {
        const p = getBasePoint(lat, lon);
        points.push({
          ...p,
          color: isEquator ? '#22d3ee' : (isDayMode ? '#ffffff' : '#64748b'),
          size: latSize,
          alpha: isEquator ? 0.9 : 0.5,
          type: 'grid'
        });
      }
    }

    const stars = Array.from({ length: 300 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 1.5,
      opacity: Math.random() * 0.4
    }));

    const render = () => {
      ctx.fillStyle = '#000000'; 
      ctx.fillRect(0, 0, width, height);

      if (!isDayMode) {
          stars.forEach(star => {
            ctx.fillStyle = `rgba(255, 255, 255, ${star.opacity})`;
            ctx.fillRect(star.x, star.y, star.size, star.size);
          });
      }

      rotationRef.current += 0.0012;
      const rotation = rotationRef.current;
      
      const centerX = width * 0.5;
      const centerY = height * 0.5;
      const radius = Math.min(width, height) * 0.45;

      const cosR = Math.cos(rotation);
      const sinR = Math.sin(rotation);
      const cosT = Math.cos(AXIAL_TILT);
      const sinT = Math.sin(AXIAL_TILT);

      const projected = points.map(p => {
        const ty = p.y * cosT - p.z * sinT;
        const tz = p.y * sinT + p.z * cosT;
        const tx = p.x;
        const rx = tx * cosR - tz * sinR;
        const rz = tx * sinR + tz * cosR;
        const ry = ty;
        // Offset grid points slightly to ensure they are visible above the surface
        const finalRz = p.type === 'grid' ? rz + 0.02 : rz;
        return { ...p, rx, ry, rz: finalRz };
      }).sort((a, b) => a.rz - b.rz);

      projected.forEach(p => {
        if (p.rz < -0.3 && !isDayMode) return;
        // In day mode, we still only render the front side for clarity, 
        // but sorting handles the "solid" look
        if (p.rz < 0) return;

        const sx = centerX + p.rx * radius;
        const sy = centerY - p.ry * radius;
        
        const scale = (p.rz + 1.5) / 2.5;
        let alpha = p.alpha;

        if (!isDayMode && p.type === 'city') {
          const glow = 0.6 + Math.sin(Date.now() * 0.002 + p.rx) * 0.4;
          alpha *= glow;
          ctx.shadowBlur = 4 * scale;
          ctx.shadowColor = p.color;
        } else {
          ctx.shadowBlur = 0;
        }

        ctx.beginPath();
        // Day mode uses rects for denser "solid" tiling simulation
        if (isDayMode) {
            const size = p.size * scale * (width / 1000);
            ctx.fillStyle = p.color;
            ctx.globalAlpha = 1.0;
            ctx.fillRect(sx - size/2, sy - size/2, size, size);
        } else {
            ctx.arc(sx, sy, p.size * scale, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.globalAlpha = Math.max(0, alpha);
            ctx.fill();
        }
      });

      ctx.globalAlpha = 1.0;
      ctx.shadowBlur = 0;
      requestRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(requestRef.current);
      window.removeEventListener('resize', resize);
    };
  }, [level, isDayMode]);

  return <canvas ref={canvasRef} className="fixed inset-0 -z-10" aria-hidden="true" />;
};

export default Background;
