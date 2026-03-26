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

LOG_FILE = "log.txt"

class RippleSimulator:
    def __init__(self, size, thickness, tick_delay, max_radius):
        """
        size: the dimensions of the array that we will use
        thickness: thickness of each wave in the ripple
        tick_delay: amount of delay for one tick to pass (controls speed)
        max_radius: maximum radius that the ripple will go to
        """
        self.size = size
        self.thickness = thickness
        self.tick_delay = tick_delay
        self.max_radius = max_radius
        
        self.grid = np.zeros((size, size))
        self.prev_grid = np.zeros((size, size))
        self.value_range = 9
        
        # ✅ NEW: instead of directly lighting LEDs, we store ripples
        # each ripple = [row, col, radius]
        self.ripples = []
        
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

        try:
            row, col = map(int, content.strip().split(","))
        except:
            return

        # within size of n by n square
        if 0 <= row < self.size and 0 <= col < self.size:
            # ✅ CHANGED:
            # instead of setting brightness directly,
            # we create a ripple starting at this point
            self.ripples.append([row, col, 0])

    def update_physics(self):
        """
        The core logic of the whole script
        updates the numpy array
        """

        # ✅ CHANGED:
        # clear grid every frame (grid is now recomputed, not stored)
        self.grid.fill(0)

        # list to store updated ripples for next frame
        new_ripples = []

        # loop through all active ripples
        for row, col, radius in self.ripples:
            # ripple expands outward each tick
            radius += 1

            # keep ripple only if within max radius
            if radius <= self.max_radius:
                new_ripples.append([row, col, radius])

            # go through every cell in grid
            for i in range(self.size):
                for j in range(self.size):
                    # distance from ripple center
                    dist = ((i - row)**2 + (j - col)**2) ** 0.5

                    # ✅ NEW:
                    # gaussian function creates smooth circular wave
                    # gives fading effect instead of sharp edges
                    wave = np.exp(-((dist - radius)**2) / (2 * (self.thickness**2)))

                    # convert wave to brightness value
                    intensity = int(self.value_range * wave)

                    # if multiple ripples overlap, keep strongest value
                    if intensity > self.grid[i][j]:
                        self.grid[i][j] = intensity

        # update ripple list for next frame
        self.ripples = new_ripples

    def render_terminal_values(self):
        """
        prints to terminal the actual values in the array
        """
        print("\033[H\033[J", end="")
        for row in self.grid:
            print("|".join(f"{value:5.2f}" for value in row))

    def render_terminal(self):
        """
        prints out the array in a way that you can see all the values in it 
        in a grid (visualised using shades of red)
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


r = RippleSimulator(size=5, thickness=0.4, tick_delay=0.1, max_radius=3)
r.start_loop()