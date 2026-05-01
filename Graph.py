import json
import math

class Node:
    def __init__(self, row, col):
        self._brightness = 0
        self._row = row
        self._col = col
        self._neighbours = set()

class Map:
    def __init__(self):
        # dictionary of maybe nodeId -> node object
        # or maybe the key is the row-col value somehow
        self._nodes = {}

    # read from filename the setup map of nodes
    # this can use the addNode function to add and connect nodes
    def readJSON(self, filename):
        with open(filename, "r") as f:
            data = json.load(f)

        for entry in data["nodes"]:
            row = entry["row"]
            col = entry["col"]
            self.addNode(row, col)
    
    def saveJSON(self):
        # outputs the current saved nodes as a json file
        pass

    # create and add the node to the map, somehow connecting it to the neighbours (this is i am not too sure how to calculate)
    # potentially could calculate closest distance neighbours - based on the row col values? fi they exist up to a certain radius
    # each node object is then saved to a dict for easy access using an id which is based on a unique combination of the row and col
    def addNode(self, row, col):
        node_id = (row, col)

        if node_id in self._nodes:
            raise ValueError(f"Node at {(row, col)} already exists")

        new_node = Node(row, col)
        self._nodes[node_id] = new_node

        if len(self._nodes) < 2:
            return

        found = False
        radius = 1
        
        while not found:
            # we check all the nodes in the current radius (starting at the minimum of 1)
            for other_id, other_node in self._nodes.items():
                if other_id == node_id:
                    continue

                dist = math.dist((row, col), (other_node._row, other_node._col))
                if dist <= radius:
                    new_node._neighbours.add(other_id)
                    other_node._neighbours.add(node_id)
                    found = True
            
            if not found:
                radius += 1

    def removeNode(self, row, col):
        node_id = (row, col)
        if node_id not in self._nodes:
            return

        node = self._nodes[node_id]

        for neighbour_id in node._neighbours:
            if neighbour_id in self._nodes:
                self._nodes[neighbour_id]._neighbours.discard(node_id)

        del self._nodes[node_id]

    def getNode(self, row, col):
        return self._nodes.get((row, col))

    def setNodeBrightness(self, row, col, brightness=9):
        node = self.getNode(row, col)
        if node is None:
            raise ValueError(f"No node at {(row, col)}")
        node._brightness = brightness