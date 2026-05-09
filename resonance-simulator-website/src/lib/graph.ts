interface NodeData {
  row: number;
  col: number;
}

interface MapData {
  nodes: NodeData[];
}

class GridNode {
  public brightness: number = 0;
  public row: number;
  public col: number;
  // We store neighbor IDs as strings "row,col"
  public neighbours: Set<string> = new Set();

  constructor(row: number, col: number) {
    this.row = row;
    this.col = col;
  }
}

class MapManager {
  // Using a Map for better performance and clear key-value handling
  private nodes: Map<string, GridNode> = new Map();

  private generateId(row: number, col: number): string {
    return `${row},${col}`;
  }

  /**
   * Adds a node and connects it to the closest existing neighbors.
   */
  public addNode(row: number, col: number): void {
    const nodeId = this.generateId(row, col);

    if (this.nodes.has(nodeId)) {
      throw new Error(`Node at ${row},${col} already exists`);
    }

    const newNode = new GridNode(row, col);
    this.nodes.set(nodeId, newNode);

    if (this.nodes.size < 2) return;

    let found = false;
    let radius = 1;

    // Search for the closest neighbor by expanding the radius
    while (!found && radius < 1000) { // Added a safety cap for the radius
      for (const [otherId, otherNode] of this.nodes.entries()) {
        if (otherId === nodeId) continue;

        // math.dist equivalent: sqrt((x2-x1)^2 + (y2-y1)^2)
        const dist = Math.sqrt(
          Math.pow(row - otherNode.row, 2) + Math.pow(col - otherNode.col, 2)
        );

        if (dist <= radius) {
          newNode.neighbours.add(otherId);
          otherNode.neighbours.add(nodeId);
          found = true;
        }
      }

      if (!found) radius++;
    }
  }

  public removeNode(row: number, col: number): void {
    const nodeId = this.generateId(row, col);
    const node = this.nodes.get(nodeId);

    if (!node) return;

    // Remove this node from all its neighbors' lists
    node.neighbours.forEach((neighbourId) => {
      const neighbour = this.nodes.get(neighbourId);
      if (neighbour) {
        neighbour.neighbours.delete(nodeId);
      }
    });

    this.nodes.delete(nodeId);
  }

  public clear(): void {
    this.nodes.clear();
  }

  public getNode(row: number, col: number): GridNode | undefined {
    return this.nodes.get(this.generateId(row, col));
  }

  public setNodeBrightness(row: number, col: number, brightness: number = 9): void {
    const node = this.getNode(row, col);
    if (!node) throw new Error(`No node at ${row},${col}`);
    node.brightness = brightness;
  }

  /**
   * In Node.js, we use 'fs' (File System) to read/write JSON.
   */
  public async readJSON(data: MapData): Promise<void> {
    data.nodes.forEach((entry) => {
      this.addNode(entry.row, entry.col);
    });
  }
}

export {MapManager};
export {GridNode};