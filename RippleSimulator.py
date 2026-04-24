# RippleSimulator.py
# Python script to visualise ripple mechanics using simple numpy arrays
# Only one trigger point right now

# Store as many variables as you want 
# Make as many helper functions as you need too

# --- Example usage in main ---
# sim = LEDRippleSim(size=30, thickness=0.85, tick_rate=0.03)
# x = int(input("x"))
# y = int(input("y"))
# sim.trigger_led(x, y)
# sim.start_loop()

import numpy as np
import time
import json
import math


LOG_FILE = "log.txt"
MAP_FILE = "map.json"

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


class RippleSimulator:
    def __init__(self, size, thickness, tick_delay, max_radius):
        """
        size: the dimesions of the array that we will use
        thickness: thickness of each wave in the ripple
        tick_delay: amount of delay for one tick to pass (then we can make the simulation slow or fast)
        max_radius: maximum radius that the ripple will go to (if bigger than the array then it has no effect)
        """
        #self.size = size
        self.thickness = thickness
        self.tick_delay = tick_delay
        self.max_radius = max_radius
        self.band_space = None
        
        #self.grid = np.zeros((size, size))
        #self.prev_grid = np.zeros((size, size))
        self.map = Map()
        self.map.readJSON(MAP_FILE)
        self.value_range = 9
        self.active_ripples = []

        self.wavelength = self.thickness * 2
        self.wave_speed = 1.0

        # this time period (in seconds) ensures we don't retrigger the same square (row, col) within this duration
        self.backoff_duration = 4.0

        # define the number of bands emitted from one source when it is triggered once
        self.num_bands = 3
        
        # ensures file is refreshed so old squares don't get triggered
        open(LOG_FILE, 'w').close()
        self.log = open(LOG_FILE, 'r')

    def trigger_led(self):
        """
        takes in the cell location of the origin of the ripple and stores it
        """
        content = self.log.readline()
        if content == '':
            return

        pair = content.strip().split(",")
        if len(pair) != 2:
            return
        
        # make sure valid int
        try:
            row = int(pair[0])
            col = int(pair[1])
        except ValueError:
            return

        if not (0 <= row and 0 <= col):
            return

        # currently just set the value to the max value (update physics should decrease)
        node = self.map.getNode(row, col)
        if node is None:
            return

        #curTime = time.time()

        for ripple in self.active_ripples:
            # if at least one previous ripple at this location has been activated less than backoff_duration ago, we skip this trigger
            if ripple["source"] == (row, col) and (time.time() - ripple["start"]) < self.backoff_duration:
                return
        

        self.active_ripples.append({
            "source": (row, col),
            "age": 0.0,
            "start": time.time(),
            "num_bands": self.num_bands - 1
        })

 
    def update_physics(self):
        for node in self.map._nodes.values():
            node._brightness = 0

        still_active = []
        for ripple in self.active_ripples:
            source_row, source_col = ripple["source"]
            age = ripple["age"]
            num_bands_remaining = ripple["num_bands"]
            wave_front = age * self.wave_speed

            num_bands_started = self.num_bands - num_bands_remaining
            buffer = 1.5
            # if self.band_space is none, we default to keeping the void the exact distance of the self.thickness variable
            if num_bands_remaining > 0 and ((self.band_space and wave_front > self.band_space * num_bands_started * buffer) or (not self.band_space and wave_front > self.thickness * num_bands_started * buffer)):
                # append new secondary wave (but we don't want extra bands from the secondary waves)
                still_active.append(
                    {
                        "source": (source_row, source_col),
                        "age": 0.0,
                        "start": time.time(),
                        "num_bands": 0
                    }
                )

                ripple["num_bands"] -= 1

            if wave_front <= self.max_radius:
                still_active.append(ripple)

            for node in self.map._nodes.values():
                dist = math.dist((source_row, source_col), (node._row, node._col))

                if dist > self.max_radius:
                    continue

                offset = dist - wave_front

                envelope = max(0, 1 - abs(offset) / self.thickness)
                if envelope > 0:
                    phase = 2 * math.pi * offset / self.wavelength
                    brightness = envelope * ((math.sin(phase) + 1) / 2) * self.value_range
                    node._brightness = max(node._brightness, int(round(brightness)))

            ripple["age"] += 1

        self.active_ripples = still_active
    def render_terminal_values(self):
        """
        prints to terminal the actual values in the array
        """
        print("\033[H\033[J", end="")

        for node_id, node in sorted(self.map._nodes.items()):
            print(f"{node_id}: {node._brightness}")

    def render_terminal(self):
        """
        prints out the array in a way that you can see all the values in it in a grid (visualised using shades of red)
        """
        print("\033[H\033[J", end="")

        if not self.map._nodes:
            print("empty map")
            return
        
        rows = [node._row for node in self.map._nodes.values()]
        cols = [node._col for node in self.map._nodes.values()]
        
        min_row, max_row = min(rows), max(rows)
        min_col, max_col = min(cols), max(cols)

        for r in range(min_row, max_row + 1):
            line = ""
            for c in range(min_col, max_col + 1):
                node = self.map.getNode(r, c)

                if node is None:
                    line += "  "
                else:
                    color_escape = self.value_to_color(node._brightness)
                    line += f"{color_escape}  \033[0m"
            print(line)
    
    def value_to_color(self, value):
        normalized = value / self.value_range
        # currently will convert into a colour in the red range
        intensity = int(5 + normalized * 250)

        return f"\033[48;2;{intensity};0;0m"


    def start_loop(self):
        """
        render_terminal() # empty array
        while True:
            update_physics()
            render_terminal()
            time.sleep(self.tick_delay)
        """

        while True:
            self.trigger_led()
            self.update_physics()
            self.render_terminal()
            #self.render_terminal_values()
            time.sleep(self.tick_delay)


r = RippleSimulator(30, 5, 0.1, 20)
r.start_loop()
