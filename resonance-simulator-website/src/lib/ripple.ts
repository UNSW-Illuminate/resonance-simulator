import { MapManager, GridNode } from './graph.ts';

interface Ripple {
  source: { row: number; col: number };
  age: number;
  start: number; // timestamp
  numBands: number;
}

class RippleSimulator {
  private thickness: number;
  // private tickDelay: number;
  private maxRadius: number;
  private numBands: number;
  private waveSpeed: number;
  private valueRange: number = 9;
  private backoffDuration: number = 4000; // milliseconds (4 seconds)
  
  private map: MapManager;
  private activeRipples: Ripple[] = [];
  private wavelength: number;

  constructor(
    map: MapManager,
    thickness: number,
    // tickDelay: number,
    maxRadius: number,
    bands: number,
    speed: number
  ) {
    this.map = map;
    this.thickness = thickness;
    // this.tickDelay = tickDelay;
    this.maxRadius = maxRadius;
    this.numBands = bands;
    this.waveSpeed = speed;
    this.wavelength = this.thickness * 2;
  }

  /**
   * Instead of reading a log file, we provide a manual trigger function
   * that your React components can call when a cell is clicked.
   */
  public triggerRipple(row: number, col: number): void {
    const node = this.map.getNode(row, col);
    if (!node) return;

    const now = Date.now();

    // Backoff check: Don't re-trigger if a ripple started here recently
    const isTooSoon = this.activeRipples.some(
      (r) => r.source.row === row && 
             r.source.col === col && 
             (now - r.start) < this.backoffDuration
    );

    if (isTooSoon) return;

    this.activeRipples.push({
      source: { row, col },
      age: 0,
      start: now,
      numBands: this.numBands - 1
    });
  }

  public updatePhysics(): void {
    // Reset all brightness to 0 first (Direct access to map's internal nodes)
    // Note: You may need to expose a 'getAllNodes' method in MapManager
    const allNodes = (this.map as any).nodes as Map<string, GridNode>;
    allNodes.forEach(node => node.brightness = 0);

    const stillActive: Ripple[] = [];
    const buffer = 1.5;

    for (let i = 0; i < this.activeRipples.length; i++) {
      const ripple = this.activeRipples[i];
      const { row: sRow, col: sCol } = ripple.source;
      const wavefront = ripple.age * this.waveSpeed;

      // Handle secondary bands
      const numBandsStarted = this.numBands - ripple.numBands;
      if (ripple.numBands > 0 && wavefront > (this.thickness * numBandsStarted * buffer)) {
        stillActive.push({
          source: { row: sRow, col: sCol },
          age: 0,
          start: Date.now(),
          numBands: 0
        });
        ripple.numBands -= 1;
      }

      // Check if ripple is still within max radius
      if (wavefront <= this.maxRadius) {
        stillActive.push(ripple);
      }

      // Calculate brightness for every node based on this ripple
      allNodes.forEach((node) => {
        const dist = Math.sqrt(
          Math.pow(sRow - node.row, 2) + Math.pow(sCol - node.col, 2)
        );

        if (dist <= this.maxRadius) {
          const offset = dist - wavefront;
          const envelope = Math.max(0, 1 - Math.abs(offset) / this.thickness);

          if (envelope > 0) {
            const phase = (2 * Math.PI * offset) / this.wavelength;
            const brightness = envelope * ((Math.sin(phase) + 1) / 2) * this.valueRange;
            node.brightness = Math.max(node.brightness, Math.round(brightness));
          }
        }
      });

      ripple.age += 1;
    }

    this.activeRipples = stillActive;
  }

  /**
   * In React, you won't use a 'while(true)' loop. 
   * You'll use requestAnimationFrame or setInterval in a useEffect.
   */
  public step(): void {
    this.updatePhysics();
  }
}

export { RippleSimulator };