#include "NodeGraph.h"
#include "RippleEngine.h"
#include "FastLED.h"


#define DATA_PIN 6
#define NUM_LEDS 27

CRGB leds[NUM_LEDS];

NodeGraph graph;

// Mirrors: RippleSimulator(5, 0.1, 20, 2, 1)
// Python tick_delay is in seconds. Arduino uses milliseconds, so 0.1s -> 100ms.
// parameters in order are thickness, tick_delay (ms), maxRadius, bands, speed
RippleEngine ripple(graph, 3.0f, 200, 20.0f, 1, 0.5f);

// Replace this with the coordinates from map1.json.
// ledIndex lets the geometry be different from the physical LED strip order.
const Coord MAP_COORDS[] = {
  {0, 0}, {1, 1}, {0, 3}
};


// requires a mapping from node (row, col) to the start of the ledIndex (the grp of 9 leds are subsquent)
// or each node has to be labelled 1, 2, 3 etc. (an id that sticks)

const uint16_t MAP_COUNT = sizeof(MAP_COORDS) / sizeof(MAP_COORDS[0]);

String serialLine = "";

void setup() {
  Serial.begin(115200);

  while (!Serial && millis() < 3000) {
    // Allows time for the USB serial monitor to connect on Teensy-style boards.
  }

  FastLED.addLeds<WS2812B, DATA_PIN, GRB>(leds, NUM_LEDS);
  FastLED.clear();
  FastLED.show();

  for (uint16_t i = 0; i < MAP_COUNT; i++) {
    graph.addNode(MAP_COORDS[i].row, MAP_COORDS[i].col, i);
  }

  ripple.begin();

  Serial.println("Ripple simulator ready.");
  Serial.println("Send trigger as: row,col");
  Serial.println("Example: 1,2");
}

void loop() {
  readSerialTrigger();

  if (ripple.readyToTick()) {
    ripple.updatePhysics();

    // Debug output. Comment out once LEDs are connected.
    ripple.printBrightness();

    updateLeds();
  }
}

void readSerialTrigger() {
  while (Serial.available() > 0) {
    char ch = Serial.read();

    if (ch == '\n') {
      parseTrigger(serialLine);
      serialLine = "";
    } else if (ch != '\r') {
      serialLine += ch;
    }
  }
}

void parseTrigger(String line) {
  int commaIndex = line.indexOf(',');

  if (commaIndex == -1) {
    return;
  }

  int row = line.substring(0, commaIndex).toInt();
  int col = line.substring(commaIndex + 1).toInt();

  ripple.trigger(row, col);
}

void updateLeds() {
  for (uint16_t i = 0; i < graph.count(); i++) {
    Node& node = graph.nodeAt(i);

    /*
    OceanColors_p, HeatColors_p, LavaColors_p, RainbowColors_p → debugging / full value spread
    */
    //CRGB colour = CRGB(intensity, 0, 0);

    for (uint8_t j = 0; j < 9; j++) {
      uint16_t ledIndex = node.ledIndex + j;
      leds[ledIndex] = ColorFromPalette(OceanColors_p, node.brightness);
    }
  }

  FastLED.show();
  // or strip.show();
}
