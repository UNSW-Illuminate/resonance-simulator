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
import matplotlib.pyplot as plt


LOG_FILE = "log.txt"

class RippleSimulator:
    def __init__(self, size, thickness, tick_delay, max_radius):
        """
        size: the dimesions of the array that we will use
        thickness: thickness of each wave in the ripple
        tick_delay: amount of delay for one tick to pass (then we can make the simulation slow or fast)
        max_radius: maximum radius that the ripple will go to (if bigger than the array then it has no effect)
        """
        self.size = size
        self.thickness = thickness
        self.tick_delay = tick_delay
        self.max_radius = max_radius
        
        self.grid = np.zeros((size, size))
        self.prev_grid = np.zeros((size, size))
        self.value_range = 9
        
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

        # within size of n by n square
        if not (0 <= row < self.size and 0 <= col < self.size):
            return

        # currently just set the value to the max value (update physics should decrease)
        self.grid[row][col] = self.value_range

 
    def update_physics(self):
        """
        The core logic of the whole script
        updates the numpy array
        """

    def render_terminal_values(self):
        """
        prints to terminal the actual values in the array
        """
        print("\033[H\033[J", end="")

        for row in self.grid:
            print("|".join(f"{value:5.2f}" for value in row))

    def render_terminal(self):
        """
        prints out the array in a way that you can see all the values in it in a grid (visualised using shades of red)
        """
        print("\033[H\033[J", end="")
        for row in self.grid:
            line = ""
            for value in row:
                color_escape = self.value_to_color(value)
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


r = RippleSimulator(5, 1, 1, 2)
r.start_loop()
