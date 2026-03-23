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
        
    def trigger_led(self, row, col):
        """
        takes in the cell location of the origin of the ripple and stores it
        """
        pass

    def update_physics(self):
        """
        The core logic of the whole script
        updates the numpy array
        """
        pass

    def render_terminal(self):
        """
        prints out the array in a way that you can see all the values in it in a grid
        """



        self.img.set_data(self.grid)

        self.fig.canvas.draw()
        self.fig.canvas.flush_events()


    def start_loop(self):
        """
        render_terminal() # empty array
        while True:
            update_physics()
            render_terminal()
            time.sleep(self.tick_delay)
        """
        self.fig, self.ax = plt.subplots()
        self.img = self.ax.imshow(self.grid, cmap='viridis')
        self.fig.colorbar(self.img, ax=self.ax)

        plt.ion()
        plt.show(block=False)
        while True:
            self.update_physics()
            self.render_terminal()
            time.sleep(self.tick_delay)


r = RippleSimulator(5, 1, 1, 2)
r.start_loop()