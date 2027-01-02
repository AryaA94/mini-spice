// Content for the whole site. Edit the text here; no code changes needed.
// Project fields: summary, specs [[label, value]], sections [{heading, body}], figures, results [{v, l}],
// contribution {mine:[], team:[]}, links, todo. featured:true projects show first; the rest sit under "Show more".
window.PROFILE = {
  "name": "Arya Ananda",
  "role": "Electrical Engineering, AI Systems option · Western University",
  "location": "London, Ontario",
  "mascot": "",
  "intro": "Electrical engineering student at Western. I build hardware that senses things and software that makes sense of it. This is everything I've made so far.",
  "nowRunning": [
    {
      "label": "CNC tool-wear monitor",
      "detail": "Phase 2: training an on-device model",
      "slug": "cnc-tool-wear"
    },
    {
      "label": "E-paper desk display",
      "detail": "In progress since Sep 2026",
      "slug": "epaper-display"
    },
    {
      "label": "Electrical Engineering",
      "detail": "Studying at Western University"
    },
    {
      "label": "Co-op and internship search",
      "detail": "Open to roles",
      "open": true
    }
  ],
  "photo": "img/arya.png",
  "log": [
    {
      "title": "Electrical Engineering, AI Systems option",
      "org": "Western University",
      "dates": "2025 to present",
      "body": "Studying electrical engineering. Outside class I build hardware and the software around it."
    },
    {
      "title": "CNC programming co-op",
      "org": "[Company name]",
      "dates": "[Dates]",
      "body": "Wrote G-code for CNC mills every day. That turned into gcode-sim, and then the CNC tool-wear monitor."
    },
    {
      "title": "Open to roles",
      "org": "",
      "dates": "Now",
      "body": "Open to co-op and internship roles."
    }
  ],
  "about": {
    "lead": "Hey, I'm Arya. I study <em>Electrical Engineering</em> at Western, and I can't leave a machine alone until I know how it works.",
    "paragraphs": [
      "On co-op I wrote G-code for CNC mills every day. That turned into gcode-sim, then a sensor that listens to a mill to tell when its tool is wearing out. Most of my projects start like that: I use something, get curious about what's going on inside, and end up building my own version.",
      "I like work that sits right between hardware and code: wiring up a microcontroller, then writing the firmware, the simulator and the dashboard around it."
    ],
    "now": [
      "Studying Electrical Engineering at Western",
      "Training an on-device model for the tool-wear monitor",
      "Open to co-op and internship roles"
    ]
  },
  "email": "aryaanandawork@gmail.com",
  "links": [
    {
      "label": "GitHub",
      "href": "https://github.com/AryaA94"
    },
    {
      "label": "LinkedIn",
      "href": "https://www.linkedin.com/in/arya-ananda-3a2901280"
    }
  ]
};

window.PROJECTS = [
  {
    "slug": "mini-spice",
    "title": "mini-spice",
    "tagline": "A SPICE-style circuit simulator, written from scratch in C++20.",
    "type": "software",
    "year": 2026,
    "status": "Shipped",
    "role": "Solo build",
    "tags": [
      "C++20",
      "WebAssembly",
      "Numerical methods",
      "CMake"
    ],
    "summary": "Builds a Modified Nodal Analysis system from a netlist and solves it with a hand-written Gaussian elimination routine. Supports DC operating point, transient and AC sweep, and runs in the browser as WebAssembly.",
    "specs": [
      [
        "Language",
        "C++20"
      ],
      [
        "Analyses",
        "DC \u00b7 Transient (backward Euler) \u00b7 AC sweep"
      ],
      [
        "Elements",
        "R, L, C, independent V / I sources"
      ],
      [
        "Validation",
        "Closed-form solutions + ngspice"
      ],
      [
        "Tests",
        "112 test cases"
      ],
      [
        "Targets",
        "CLI \u00b7 WebAssembly"
      ]
    ],
    "sections": [
      {
        "heading": "What it does",
        "body": "Reads a SPICE-style netlist, stamps every element into an MNA matrix and solves it. No Eigen or other linear-algebra library: the solver is a hand-written Gaussian elimination with partial pivoting."
      },
      {
        "heading": "How it was validated",
        "body": "Every reference circuit is checked three ways: against an independently derived analytic formula, against ngspice running the identical netlist, and against a set of edge-case and convergence tests."
      },
      {
        "heading": "In the browser",
        "body": "The same C++ engine is compiled to WebAssembly, so the web version is not a JavaScript rewrite. Build a circuit or load a preset, pick an analysis, and the results are plotted live."
      }
    ],
    "links": [
      {
        "label": "Try it live",
        "href": "https://aryaa94.github.io/mini-spice/"
      },
      {
        "label": "Source on GitHub",
        "href": "https://github.com/AryaA94/mini-spice"
      }
    ],
    "accent": "#e8894a",
    "figures": [
      {
        "after": "approach",
        "type": "flow",
        "caption": "How a netlist becomes results. The same C++ engine runs in the command-line tool and, compiled to WebAssembly, in the browser.",
        "steps": [
          [
            "Netlist",
            "R, L, C and V / I sources"
          ],
          [
            "Stamp",
            "Modified Nodal Analysis matrix"
          ],
          [
            "Solve",
            "Gaussian elimination, partial pivoting"
          ],
          [
            "Analyse",
            "DC, transient, AC sweep"
          ],
          [
            "Run",
            "CLI and WebAssembly"
          ]
        ]
      }
    ],
    "results": [
      {
        "v": "112",
        "l": "test cases"
      },
      {
        "v": "3",
        "l": "independent checks per reference circuit: analytic formula, ngspice, edge cases"
      }
    ],
    "contribution": {
      "mine": [
        "Solo build: the netlist parser, MNA stamping, the hand-written solver, all three analyses, the test suite and the WebAssembly build."
      ],
      "team": []
    },
    "featured": true
  },
  {
    "slug": "cnc-tool-wear",
    "title": "CNC tool-wear monitor",
    "tagline": "An ESP32 vibration sensor that predicts when a CNC cutting tool is wearing out.",
    "type": "hardware",
    "year": 2026,
    "status": "In progress \u00b7 Phase 2",
    "role": "Hardware + firmware",
    "tags": [
      "ESP32",
      "FreeRTOS",
      "Accelerometer",
      "Embedded C++"
    ],
    "summary": "A small sensor package that clamps to a mill, listens to its vibration and flags a dull tool before it ruins a part. It samples an accelerometer at 800 Hz, extracts wear features in real time, shows tool health on an OLED and logs every session to an SD card.",
    "specs": [
      [
        "MCU",
        "ESP32 DevKit (dual-core, FreeRTOS)"
      ],
      [
        "Sensor",
        "ADXL345 3-axis accelerometer, I\u00b2C"
      ],
      [
        "Sampling",
        "800 Hz, 512-sample windows"
      ],
      [
        "Features",
        "RMS (X/Y/Z), peak, crest factor, variance"
      ],
      [
        "Output",
        "SSD1306 OLED \u00b7 green / red LEDs \u00b7 SD card CSV log"
      ],
      [
        "Next",
        "On-device TFLite Micro classifier (Phase 4)"
      ]
    ],
    "sections": [
      {
        "heading": "Why",
        "body": "Worn tools cut badly, chatter and break. Most small shops replace them on a schedule or by ear. I wanted something cheap that could tell from vibration alone when a tool is going."
      },
      {
        "heading": "How it works",
        "body": "One FreeRTOS task samples the accelerometer and computes six statistical features per window; another drives the display. Crest factor turned out to be the most telling one: a worn edge makes sharp impulses that spike it even when overall vibration (RMS) stays low. Right now a threshold model sorts the tool into healthy / caution / worn."
      },
      {
        "heading": "What's next",
        "body": "The SD logs are the training data. Phase 4 swaps the thresholds for a small neural network running on the ESP32 itself with TensorFlow Lite Micro."
      }
    ],
    "links": [
      {
        "label": "Firmware on GitHub",
        "href": "https://github.com/AryaA94/CNC-MACHINE-CODE"
      }
    ],
    "accent": "#4fb3a9",
    "figures": [
      {
        "after": "approach",
        "type": "flow",
        "caption": "Signal path of the monitor, from vibration to the readout on the mill.",
        "steps": [
          [
            "ADXL345",
            "3-axis accelerometer over I\u00b2C"
          ],
          [
            "ESP32",
            "FreeRTOS task, 800 Hz, 512-sample windows"
          ],
          [
            "Features",
            "RMS (X/Y/Z), peak, crest factor, variance"
          ],
          [
            "Readout",
            "OLED, green/red LEDs, SD card CSV log"
          ]
        ]
      }
    ],
    "featured": true
  },
  {
    "slug": "modular-box-fan",
    "title": "Box fan CAD assembly",
    "type": "hardware",
    "year": 2026,
    "featured": true,
    "onBoard": false,
    "status": "CAD complete",
    "role": "Individual assignment",
    "tagline": "A box fan modelled and assembled in Onshape: a case body built from a technical drawing, and an original front cover designed for finger safety.",
    "tags": [
      "Onshape",
      "CAD",
      "Assembly design",
      "Mechanical design",
      "PLA (design material)"
    ],
    "summary": "For Western Engineering's ES 1050 course I modelled a small box fan in Onshape. I built the case body from a technical drawing, designed an original front cover that keeps fingers away from the fan blades while still letting air through, and assembled everything with the provided fan parts.",
    "specs": [
      [
        "Course",
        "ES 1050 (2025-26), Western Engineering"
      ],
      [
        "Tool",
        "Onshape, in the course workspace"
      ],
      [
        "Case body",
        "164 \u00d7 164 mm face, 58 mm deep, PLA on the drawing"
      ],
      [
        "Air vents",
        "5 mm slots on a 10 mm repeat, from two linear patterns"
      ],
      [
        "Cover attachment",
        "8 magnets: 4 in the body corners (\u00d84.5 mm, 0.8 mm deep) and 4 in the cover"
      ],
      [
        "Cover safety rule",
        "No opening wider than 5 mm, to keep fingers out"
      ],
      [
        "Assembly",
        "65 instances and 18 mates; motor, fan, button, Arduino Uno and magnets"
      ]
    ],
    "sections": [
      {
        "heading": "The brief",
        "body": "The assignment had three parts: model the fan's case body from a provided technical drawing (DWG 001), design and model an original front cover that protects users from touching the fan blades, and assemble all the fan parts together. The course provided a partially modelled case body and the parts needed for the assembly."
      },
      {
        "heading": "Case body",
        "body": "I completed the case body from the drawing. That meant the external geometry, the internal motor-mount standoff with its front ledge, the magnet recesses in the corners, the cutouts for the button and the cables, and the air-vent grill, plus every fillet and chamfer on the drawing. The grill is one rectangular cut patterned two ways, a feature pattern one direction and a face pattern the other, with 5 mm slots every 10 mm. Sketches were fully defined, features were named and ordered logically, and the part was recoloured and renamed."
      },
      {
        "heading": "Front cover",
        "body": "The cover matches the rectangular profile of the case and attaches with four magnets. The design goals were safety, airflow and looks: a grille of small triangular openings, none wider than 5 mm so a finger cannot reach the blades, with enough open area for air to pass, and a raised logo for visual identity."
      },
      {
        "heading": "Assembly",
        "body": "The provided parts (Arduino Uno, motor and shaft, fan blade, button body, cap and nut, and magnets) were assembled with fastened, revolute, cylindrical and slider mates, so the fan turns and the button sits in its cutout."
      },
      {
        "heading": "Design decision: the triangle grille",
        "body": "I chose triangles because they tile densely, and I sized every opening to fit inside the 5 mm limit so a finger can't reach the blades, while keeping enough open area for airflow."
      },
      {
        "heading": "Status and what I'd change",
        "body": "This was a CAD assignment. The model was not printed. In another iteration I'd test the grille for airflow before committing to the pattern, since the triangles reduce open area compared with the course's slotted example."
      }
    ],
    "figures": [
      {
        "type": "image",
        "src": "img/boxfan-30.png",
        "caption": "Front cover seen from the front: a grid of triangle cut-outs with a raised logo.",
        "after": "overview"
      },
      {
        "type": "image",
        "src": "img/boxfan-28.png",
        "caption": "Exploded view with the cover off, showing the fan wheel and mounting inside the case body.",
        "after": "approach"
      },
      {
        "type": "image",
        "src": "img/boxfan-31.png",
        "caption": "The assembled fan at an angle.",
        "after": "approach"
      },
      {
        "type": "image",
        "src": "img/boxfan-29.png",
        "caption": "Side view: the cover is a thin plate and the case is the deep part, with the button on the side.",
        "after": "approach"
      },
      {
        "type": "image",
        "src": "img/boxfan-27.png",
        "caption": "Back of the case: slotted vent openings, a push button, and the fan visible through the slots.",
        "after": "approach"
      }
    ],
    "results": [],
    "links": [],
    "todo": [],
    "dates": "ES 1050 \u00b7 2025-26",
    "team": "Solo",
    "contribution": {
      "mine": [
        "Modelled the case body from the technical drawing and completed all its features",
        "Designed the original front cover, including the magnet holes and the grille",
        "Assembled the fan from the provided parts with mates"
      ],
      "team": [
        "The technical drawing, the partially modelled case body and the parts for assembly (Arduino Uno, motor, fan blade, button parts, magnets) came with the assignment"
      ],
      "teamLabel": "Provided"
    }
  },
  {
    "slug": "led-matrix",
    "title": "3\u00d73\u00d73 LED cube",
    "tagline": "27 LEDs in a cube, driven by an Arduino Uno through multiplexing.",
    "type": "hardware",
    "year": 2026,
    "status": "Built",
    "role": "Design, soldering, firmware",
    "tags": [
      "Arduino",
      "C++",
      "Multiplexing",
      "Soldering",
      "Tinkercad"
    ],
    "cover": "img/led-matrix.jpg",
    "summary": "A 3D LED matrix where all 27 LEDs can be addressed one at a time, using multiplexing to get around the Uno's limited GPIO pins. A DIP switch on the breadboard picks which lighting pattern runs.",
    "specs": [
      [
        "Controller",
        "Arduino Uno"
      ],
      [
        "LEDs",
        "27 (3 layers \u00d7 9 columns)"
      ],
      [
        "Addressing",
        "Multiplexed: 9 column pins + 3 layer pins"
      ],
      [
        "Input",
        "8-position DIP switch selects the pattern"
      ],
      [
        "Firmware",
        "C++ (Arduino)"
      ],
      [
        "Prototyped in",
        "Tinkercad"
      ]
    ],
    "sections": [
      {
        "heading": "How it works",
        "body": "Each column of three LEDs shares an anode pin and each layer shares a cathode, so 12 pins control 27 LEDs. The firmware lights one layer at a time fast enough that the eye sees the whole pattern at once."
      },
      {
        "heading": "Build",
        "body": "I simulated the circuit and wiring in Tinkercad first, then built the cube on cardboard jigs so the legs lined up before soldering, which kept it mechanically solid and the wiring reliable."
      },
      {
        "heading": "Firmware",
        "body": "Multi-layer lighting patterns written in C++, with the DIP switch read at runtime to switch between them."
      }
    ],
    "links": [],
    "accent": "#4f8ef0",
    "figures": [
      {
        "hero": true,
        "type": "image",
        "src": "img/led-matrix.jpg",
        "caption": "The 3\u00d73\u00d73 LED cube built on perfboard."
      }
    ],
    "featured": true
  },
  {
    "slug": "epaper-display",
    "title": "E-paper desk display",
    "tagline": "A desk display that shows only what I need while studying.",
    "type": "hardware",
    "year": 2026,
    "dates": "Sep 2026 to present",
    "status": "In progress",
    "tags": [
      "Raspberry Pi",
      "Python",
      "Altium Designer",
      "Power electronics",
      "I2C",
      "3D printing",
      "CAD"
    ],
    "summary": "Spotify now playing, a Pomodoro timer, weather and my calendar on a 4.2 inch e-paper screen. It runs on a Raspberry Pi Zero, gets power from a 12V to 5V converter board I designed, is controlled with a joystick, and sits in a 3D-printed case.",
    "specs": [
      [
        "Computer",
        "Raspberry Pi Zero WH"
      ],
      [
        "Display",
        "WeAct Studio 4.2 inch e-paper, 400 \u00d7 300 px, SPI"
      ],
      [
        "Input",
        "KY-023 joystick through an ADS1115 16-bit ADC, I2C"
      ],
      [
        "Power",
        "Own 12V to 5V buck converter PCB, TI TPS54302, 44 \u00d7 22 mm"
      ],
      [
        "Software",
        "Python, Spotify Web API, systemd service"
      ],
      [
        "Case",
        "About 135 \u00d7 84 \u00d7 31 mm, PLA, prints without supports"
      ],
      [
        "Refresh times",
        "[Placeholder: full and partial refresh times]"
      ]
    ],
    "sections": [
      {
        "heading": "What it does",
        "body": "Shows album art and track info from Spotify, converted to 1-bit with dithering so it looks right on e-paper. It also has a Pomodoro study timer, the weather and my Google Calendar events. I set it up and control it from a web page on my phone, so it needs no keyboard or screen, and it starts on its own at boot. On the device itself, the joystick does play/pause, next and previous, and holding it down shuts the Pi down safely."
      },
      {
        "heading": "Hardware",
        "body": "A Raspberry Pi Zero WH drives a WeAct Studio 4.2 inch e-paper module (400 \u00d7 300 pixels) over SPI. The KY-023 joystick is analog and the Pi has no analog inputs, so it goes through an ADS1115 16-bit ADC over I2C. Press is play/pause, left and right are previous and next, up and down change volume or mode, and a long hold shuts down."
      },
      {
        "heading": "Power board",
        "body": "A 12V to 5V buck converter I designed in Altium Designer to replace an off-the-shelf converter cable. It uses a TI TPS54302 regulator with a 10 \u00b5H inductor and follows TI's 5V reference design. The board is 44 \u00d7 22 mm and I soldered it by hand. I followed the datasheet's layout rules: input capacitors tight to VIN and a short switch node."
      },
      {
        "heading": "Software",
        "body": "A Python app that talks to the Spotify Web API using the OAuth2 authorization code flow, refreshing the token when it expires. It draws the screen layouts, decides when to do a full or a partial e-paper refresh, and runs as a systemd service. A small web server serves the phone control page and the settings."
      },
      {
        "heading": "Enclosure",
        "body": "A two-part case: a front body and a flat back lid, held together by six small magnets and a locating lip. It is about 135 \u00d7 84 \u00d7 31 mm with a slim bezel around the screen, the joystick on the right side with a separate knurled collar, and shallow V-groove panel lines. All ports are on the back, and there is an optional 15 degree desk dock. I modeled it as parametric CAD in Python with CadQuery, checked it for part collisions and printability, and designed every part to print without supports. It is printed in PLA on an Ultimaker S3 at the Mississauga library, about 6 to 8 hours of printing in total."
      },
      {
        "heading": "What I learned",
        "body": "The difference between SPI and I2C, and why the joystick needed an ADC. How OAuth2 token refresh works. The trade-offs between full and partial e-paper refreshes. Buck converter layout rules from the datasheet. And how to design parts so they print without supports."
      },
      {
        "heading": "Status",
        "body": "<b>Done:</b> the Pi software, Spotify, the timer, weather, calendar, the phone page, auto-start, the buck converter prototype and the enclosure CAD. <b>Still finishing:</b> joystick wiring and code, printing and assembling the case, and final photos."
      }
    ],
    "gallery": [
      {
        "placeholder": "[Photo: finished device on desk]"
      },
      {
        "placeholder": "[Photo: buck converter PCB]"
      },
      {
        "placeholder": "[Photo or render: enclosure, open and closed]"
      }
    ],
    "todo": [
      "[GitHub repo link]",
      "[Short demo video, optional]",
      "[Refresh rate and other measured data]"
    ],
    "links": [],
    "accent": "#c9c4b6",
    "featured": true
  },
  {
    "slug": "gcode-sim",
    "title": "gcode-sim",
    "tagline": "Check, time, cost and plan CNC milling programs in the browser.",
    "type": "software",
    "year": 2026,
    "status": "Shipped",
    "role": "Solo build",
    "tags": [
      "C++20",
      "WebAssembly",
      "CNC / G-code",
      "3D visualization"
    ],
    "summary": "Reads a G-code program before it goes to the machine and tells you what's wrong, how long it will take, what it will cost and what the finished part will weigh. Built for people who machine parts but don't have time to fight their software: Formula SAE teams, makerspaces and small shops.",
    "specs": [
      [
        "Engine",
        "C++20, compiled to WebAssembly"
      ],
      [
        "Checks",
        "11 lint rules with line numbers"
      ],
      [
        "Timing",
        "Per-axis accel limits + look-ahead"
      ],
      [
        "Extras",
        "Drilling-program generator, setup sheets, job quotes"
      ],
      [
        "Tests",
        "132 test cases \u00b7 2,824 checks"
      ],
      [
        "Runs",
        "In the browser, offline, nothing to install"
      ]
    ],
    "sections": [
      {
        "heading": "Why I built it",
        "body": "On co-op I worked as a CAD/CAM programmer, writing and checking G-code for CNC mills every day. I wanted to understand what happens between \"export from CAM\" and \"the machine starts cutting\": how a controller catches a mistake, how it decides how long a job takes, how fast it can take a corner."
      },
      {
        "heading": "What it does",
        "body": "Flags mistakes like a rapid move into the stock or a spindle speed too fast for the material, plays the toolpath back in 3D, breaks cycle time down by operation, and prints a setup sheet for the machinist. It can also write a full drilling-and-tapping program from a list of hole positions."
      }
    ],
    "links": [
      {
        "label": "Open it",
        "href": "https://aryaa94.github.io/G-Code/"
      },
      {
        "label": "Source on GitHub",
        "href": "https://github.com/AryaA94/G-Code"
      }
    ],
    "accent": "#d6b04a",
    "featured": true
  },
  {
    "type": "hardware",
    "year": 2026,
    "role": "Personal project",
    "onBoard": false,
    "figures": [
      {
        "type": "image",
        "src": "img/spi-waves.png",
        "caption": "Waveforms of the SPI master in all four modes, drawn from a real Verilator VCD. Each panel sends 0xB4 on MOSI while the slave model sends 0x4D on MISO.",
        "after": "approach"
      }
    ],
    "results": [
      {
        "v": "11 of 11",
        "l": "deliberately injected bugs were caught by the test suite, and the no-bug control run passed"
      },
      {
        "v": "4",
        "l": "SPI modes covered by the directed tests"
      }
    ],
    "links": [
      {
        "label": "Source on GitHub",
        "href": "https://github.com/AryaA94/spi-master-verif"
      }
    ],
    "sections": [
      {
        "heading": "What it does",
        "body": "The master sends a word MSB first and reports done exactly (2N+1) times CLK_DIV clocks after a start is accepted. A host side (start, tx_data, rx_data, busy, done) sits on one side and the SPI bus (cs_n, sclk, mosi, miso) on the other."
      },
      {
        "heading": "How it was verified",
        "body": "Directed tests run at several parameter sets in all four modes. Seeded constrained-random runs send 200 transfers each against a scoreboard. Protocol monitors and functional coverage check the bus, and mutation testing injects deliberate bugs to see whether the tests notice."
      },
      {
        "heading": "Limits",
        "body": "This is simulation only. Nothing has run on an FPGA or talked to a real SPI device."
      }
    ],
    "specs": [
      [
        "Design",
        "spi_master.sv, specified as rules R1 to R11"
      ],
      [
        "SPI modes",
        "All four, chosen at runtime by cpol and cpha"
      ],
      [
        "Parameters",
        "DATA_WIDTH (tested 8 and 16), CLK_DIV (tested 1 to 8)"
      ],
      [
        "Simulators",
        "Verilator and Icarus Verilog"
      ],
      [
        "Testbench",
        "cocotb (Python), directed and constrained-random"
      ],
      [
        "Scope",
        "Simulation only. Never run on an FPGA or a real SPI device"
      ]
    ],
    "tags": [
      "SystemVerilog",
      "cocotb",
      "Verilator",
      "Icarus Verilog"
    ],
    "slug": "spi-master-verif",
    "title": "SPI master and its verification",
    "featured": true,
    "status": "Simulation only",
    "tagline": "A parameterized SPI master in SystemVerilog, verified with a Python (cocotb) testbench.",
    "summary": "A parameterized SPI master in SystemVerilog, verified with a cocotb testbench on Verilator and Icarus Verilog: directed tests, seeded constrained-random tests with a scoreboard, protocol monitors, functional coverage and mutation testing, all run in GitHub Actions."
  },
  {
    "type": "software",
    "year": 2026,
    "role": "Personal project",
    "onBoard": false,
    "figures": [],
    "results": [
      {
        "v": "184",
        "l": "Unity test functions in 9 suites, all passing (26 CTest entries in total)"
      },
      {
        "v": "98%",
        "l": "line coverage (736 of 747) and branch coverage (623 of 633) of the core library"
      }
    ],
    "links": [
      {
        "label": "Source on GitHub",
        "href": "https://github.com/AryaA94/can-isotp-c"
      }
    ],
    "sections": [
      {
        "heading": "What it does",
        "body": "The core library decodes and encodes signals in classic CAN frames. A host tool reads a SocketCAN log and a DBC subset and prints the decoded signals. A simulated UDS ECU answers service 0x22 (ReadDataByIdentifier) in-process, with the request and reply carried by the ISO-TP layer."
      },
      {
        "heading": "How it was checked",
        "body": "Decoding is checked against cantools and python-can on generated data, and the ISO-TP layer frame by frame against python-can-isotp. The library is fuzzed and run under AddressSanitizer and UndefinedBehaviorSanitizer."
      },
      {
        "heading": "Limits",
        "body": "All test data is synthetic. The code has not been run on any hardware. The README lists further limitations."
      }
    ],
    "specs": [
      [
        "Language",
        "C11, CMake 3.16+"
      ],
      [
        "Signals",
        "Intel and Motorola byte order, signed, factor and offset"
      ],
      [
        "Transport",
        "ISO-TP with flow control, classic CAN and CAN FD sizes (up to 64 bytes)"
      ],
      [
        "Cross-checked against",
        "cantools, python-can, python-can-isotp"
      ],
      [
        "Also run under",
        "Fuzzing, AddressSanitizer, UndefinedBehaviorSanitizer"
      ],
      [
        "Test data",
        "All synthetic. Nothing recorded from a real vehicle or bus"
      ]
    ],
    "tags": [
      "C11",
      "CAN",
      "ISO-TP",
      "CMake",
      "Fuzzing"
    ],
    "slug": "can-isotp-c",
    "title": "CAN signal decoder and ISO-TP in C",
    "featured": true,
    "status": "Tested, not run on hardware",
    "tagline": "An embedded-style C11 library for decoding CAN signals and moving data over ISO-TP.",
    "summary": "A C11 library that decodes and encodes signals in classic CAN frames (Intel and Motorola byte order, signed values, factor and offset), plus a host tool that reads a SocketCAN log and a DBC subset. It also contains an ISO-TP transport with flow control and a simulated UDS ECU."
  },
  {
    "type": "hardware",
    "year": 2026,
    "role": "Personal project",
    "onBoard": false,
    "figures": [
      {
        "type": "image",
        "src": "img/rf-report.png",
        "caption": "The fleet report the harness generates from a run of simulated amplifiers.",
        "after": "results"
      }
    ],
    "results": [
      {
        "v": "348",
        "l": "tests: 184 unit, 144 integration and 20 in the RF suite"
      }
    ],
    "links": [
      {
        "label": "Source on GitHub",
        "href": "https://github.com/AryaA94/rf-test-harness"
      }
    ],
    "sections": [
      {
        "heading": "What is simulated and what is real",
        "body": "The instruments and the amplifiers are stand-ins: an amplifier model with gain ripple, compression, harmonics and noise, unit-to-unit variation, injected faults and cable loss. The software around them is the real work: the drivers, the measurement routines, limit checking with PASS, FAIL and ERROR outcomes, calibration of path loss, retry and error handling, the data log and the report."
      },
      {
        "heading": "Testing it",
        "body": "Tests inject dropped, late, garbled and truncated replies and device errors, to prove that link faults never turn into a wrong pass."
      }
    ],
    "specs": [
      [
        "Language",
        "Python"
      ],
      [
        "Instruments",
        "Simulated signal generator and spectrum analyzer, SCPI over TCP"
      ],
      [
        "Drivers",
        "PyVISA / pyvisa-py, as for real LAN instruments"
      ],
      [
        "Measurements",
        "Gain, flatness, P1dB search, harmonics with noise-floor check"
      ],
      [
        "Results logged to",
        "SQLite, with yield, Cp and Cpk statistics and an HTML report"
      ],
      [
        "Scope",
        "No real hardware was used. No result describes a real part"
      ]
    ],
    "tags": [
      "Python",
      "SCPI",
      "PyVISA",
      "SQLite"
    ],
    "slug": "rf-test-harness",
    "title": "RF amplifier test harness",
    "featured": true,
    "status": "Simulated instruments and devices",
    "tagline": "Test automation for RF amplifiers, built so that a bad reading is never reported as a pass.",
    "summary": "A Python test harness for RF amplifiers. The signal generator, spectrum analyzer and amplifiers are all simulated in software: the instruments are mock SCPI servers on local TCP sockets. The project is the test software itself: drivers, measurements, limit checking, data logging, statistics and reporting."
  },
  {
    "slug": "purple-plow",
    "title": "Purple Plow",
    "tagline": "An autonomous snow-clearing and salting robot for Western's campus walkways.",
    "type": "software",
    "year": 2026,
    "status": "Design project",
    "role": "ES1050 \u00b7 Team 14",
    "tags": [
      "Java",
      "Simulation",
      "Dashboard UI",
      "Robotics"
    ],
    "summary": "Our first-year design team's concept for a robot that plows and salts campus paths on its own. I built the software side: a coverage simulator for the robot's sweep pattern, a battery and thermal model, and the operator dashboard for running it.",
    "specs": [
      [
        "Course",
        "ES1050, Western Engineering"
      ],
      [
        "Coverage sim",
        "Java / Swing grid with pedestrians and obstacles"
      ],
      [
        "Battery model",
        "Peukert's law + cold-weather heater logic"
      ],
      [
        "Dashboard",
        "HTML/CSS/JS operator console"
      ]
    ],
    "sections": [
      {
        "heading": "Salting simulator",
        "body": "A grid model of a campus sidewalk where the robot sweeps back and forth, salting snow tiles while avoiding pedestrians and obstacles, and tracks battery and salt-hopper levels as it goes."
      },
      {
        "heading": "Battery manager",
        "body": "Lead-acid batteries lose capacity in the cold. The model drains the battery with Peukert's law and decides when it's worth spending current on a heater to win capacity back."
      },
      {
        "heading": "Operator dashboard",
        "body": "A live console with routes across campus (UC \u2192 SEB, Alumni Hall, Middlesex), telemetry, a system log and a manual override when the robot gets boxed in."
      }
    ],
    "links": [
      {
        "label": "Dashboard code",
        "href": "https://github.com/AryaA94/Purple-Plow-Website-Draft-"
      },
      {
        "label": "Salting simulator",
        "href": "https://github.com/AryaA94/Salting-Simulator"
      },
      {
        "label": "Battery manager",
        "href": "https://github.com/AryaA94/Battery-Manager"
      }
    ],
    "accent": "#8a5cd0"
  },
  {
    "type": "software",
    "year": 2026,
    "role": "Personal project",
    "onBoard": false,
    "figures": [
      {
        "type": "image",
        "src": "img/ieee14.png",
        "caption": "The IEEE 14-bus single-line diagram, coloured by solved bus voltage.",
        "after": "overview"
      },
      {
        "type": "image",
        "src": "img/relay-tcc.png",
        "caption": "Relay time-current curves from the protection example.",
        "after": "approach"
      }
    ],
    "results": [
      {
        "v": "1e-9 pu",
        "l": "agreement with the published textbook 3-bus load flow"
      },
      {
        "v": "20 of 20",
        "l": "IEEE 14-bus branches agree with pandapower to within 1e-6 MW and Mvar"
      }
    ],
    "links": [
      {
        "label": "Source on GitHub",
        "href": "https://github.com/AryaA94/power-systems-toolkit"
      }
    ],
    "sections": [
      {
        "heading": "Why I built it",
        "body": "I had not yet taken a power systems course. I learned these methods from textbooks and built this to understand them."
      },
      {
        "heading": "How it was built",
        "body": "I wrote my own first version of the solvers, then used Claude as a coding partner to rewrite it into the cleaner, tested version in the repository. I designed the project and its validation plan and checked the results."
      },
      {
        "heading": "Limits",
        "body": "It uses public test data and some values I had to assume, which are listed in assumptions.md. The short-circuit comparison against pandapower's IEC 60909 method is a sanity check only, because the methods differ."
      }
    ],
    "specs": [
      [
        "Language",
        "Python, numpy"
      ],
      [
        "Methods",
        "Newton-Raphson load flow, Zbus short circuit, IEEE C37.112 relay curves"
      ],
      [
        "Checked against",
        "A textbook example, hand calculations and pandapower"
      ],
      [
        "Status",
        "Educational. Not engineering software, and the protection example is not a protection study"
      ]
    ],
    "tags": [
      "Python",
      "NumPy",
      "Load flow",
      "pandapower"
    ],
    "slug": "power-systems-toolkit",
    "title": "Power systems toolkit (gridsolve)",
    "featured": false,
    "status": "Self-taught, educational",
    "tagline": "Newton-Raphson load flow, Zbus short-circuit analysis and IEEE C37.112 relay curves, written from scratch.",
    "summary": "Load flow, short-circuit analysis and relay curves written from scratch in Python with numpy, and checked against hand calculations, a textbook example and the open-source tool pandapower."
  },
  {
    "type": "software",
    "year": 2026,
    "role": "Personal project",
    "onBoard": false,
    "figures": [
      {
        "type": "image",
        "src": "img/asset-dashboard.png",
        "caption": "The fleet view of the Streamlit dashboard.",
        "after": "overview"
      }
    ],
    "results": [
      {
        "v": "21.54",
        "l": "cycles RMSE on NASA's official test set with the target capped at 125, against 40.20 for the baseline"
      },
      {
        "v": "52",
        "l": "tests"
      }
    ],
    "links": [
      {
        "label": "Live demo",
        "href": "https://asset-reliability-dashboard.streamlit.app/"
      },
      {
        "label": "Source on GitHub",
        "href": "https://github.com/AryaA94/asset-reliability-dashboard"
      }
    ],
    "sections": [
      {
        "heading": "What it does",
        "body": "The data is loaded into SQLite with views and analysis queries. Reliability statistics are fitted with censored engines handled properly, remaining useful life is predicted from sensor data, and an age-replacement policy picks the replacement age that minimises expected cost per cycle."
      },
      {
        "heading": "Limits",
        "body": "Everything here uses simulated data. Nothing reflects real-industry maintenance experience."
      }
    ],
    "specs": [
      [
        "Data",
        "NASA C-MAPSS FD001. Simulated, not from real engines"
      ],
      [
        "Statistics",
        "Weibull MLE with bootstrap intervals, B10 life, Kaplan-Meier with censoring"
      ],
      [
        "Prediction",
        "Health index, baseline and gradient boosting"
      ],
      [
        "Decision layer",
        "Age-replacement policy minimising expected cost per cycle"
      ],
      [
        "Interface",
        "Streamlit dashboard and one-click Excel report"
      ],
      [
        "Tests",
        "52 (2 need the downloaded data)"
      ]
    ],
    "tags": [
      "Python",
      "SQL",
      "Streamlit",
      "Weibull"
    ],
    "slug": "asset-reliability-dashboard",
    "title": "Asset reliability dashboard",
    "featured": false,
    "status": "Live demo",
    "tagline": "Reliability statistics and remaining-useful-life prediction on simulated turbofan data.",
    "summary": "A reliability analytics pipeline in Python and SQL on the NASA C-MAPSS turbofan degradation dataset (FD001): ETL into SQLite, Weibull and Kaplan-Meier statistics, remaining-useful-life prediction, a maintenance cost policy, a Streamlit dashboard and an Excel report. All data is simulated."
  },
  {
    "type": "software",
    "year": 2026,
    "role": "Personal project",
    "onBoard": false,
    "figures": [],
    "results": [
      {
        "v": "-75%",
        "l": "ResNet-18 size with static INT8 (46.8 to 11.8 MB), top-1 80.86 to 80.84%"
      },
      {
        "v": "1.77x",
        "l": "fused add + LayerNorm vs unfused PyTorch at the larger size (1.86x at the other)"
      },
      {
        "v": "-0.23 pt",
        "l": "DistilBERT accuracy cost of dynamic INT8, at 48% smaller"
      }
    ],
    "links": [
      {
        "label": "Source on GitHub",
        "href": "https://github.com/AryaA94/model-opt-bench"
      }
    ],
    "sections": [
      {
        "heading": "Results in context",
        "body": "ResNet-18 with static INT8 was 3.56x, 6.78x and 7.95x faster than compiled FP32 at batch 1, 8 and 32. DistilBERT with dynamic INT8 was 1.29x to 2.12x faster than FP32 eager. torch.compile helped ResNet-18 by 1.18x to 1.26x at larger batches and gave DistilBERT no measurable gain."
      },
      {
        "heading": "Limits",
        "body": "One machine, small models. The optional GPU kernel has no GPU numbers because it was never run on a GPU."
      }
    ],
    "specs": [
      [
        "Models",
        "ResNet-18 and DistilBERT"
      ],
      [
        "Techniques",
        "Static and dynamic INT8, torch.compile, fused add + LayerNorm in C++"
      ],
      [
        "Hardware",
        "One 4-vCPU cloud VM. Not datacenter hardware"
      ],
      [
        "GPU kernel",
        "Triton kernel written and logic-tested on CPU, never run on a GPU"
      ]
    ],
    "tags": [
      "PyTorch",
      "INT8",
      "C++",
      "torch.compile"
    ],
    "slug": "model-opt-bench",
    "title": "Model optimization benchmark",
    "featured": false,
    "status": "Milestones 0 to 5 and 7 complete",
    "tagline": "INT8 quantization, torch.compile and a hand-written C++ operator, measured for speed and accuracy on a CPU.",
    "summary": "Benchmarking and optimizing two small PyTorch models on a CPU: INT8 post-training quantization, torch.compile and a hand-written fused C++ operator, each measured for speed and accuracy. Every number was measured on one 4-core cloud virtual machine."
  },
  {
    "type": "software",
    "year": 2026,
    "role": "Personal project",
    "onBoard": false,
    "figures": [
      {
        "type": "image",
        "src": "img/dxf-markup.png",
        "caption": "The coloured markup of what was measured, from a generated sample drawing.",
        "after": "approach"
      }
    ],
    "results": [
      {
        "v": "71",
        "l": "tests"
      },
      {
        "v": "34 of 34",
        "l": "checks pass at a relative tolerance of 1e-6"
      }
    ],
    "links": [
      {
        "label": "Live demo",
        "href": "https://dxf-takeoff-tanjmbp3uezlm2uyyvzgyf.streamlit.app"
      },
      {
        "label": "Source on GitHub",
        "href": "https://github.com/AryaA94/dxf-takeoff"
      }
    ],
    "sections": [
      {
        "heading": "How it works",
        "body": "A YAML mapping file says which layer or block is which item and how to measure it. Lengths cover lines, arcs, circles and polylines, where a bulge segment is treated exactly as an arc. Areas come from the shoelace formula, with arcs flattened into chords. Block counts include array inserts and nested blocks."
      }
    ],
    "specs": [
      [
        "Language",
        "Python, optional Streamlit page"
      ],
      [
        "Measures",
        "Lengths, areas and block counts by layer"
      ],
      [
        "Outputs",
        "Excel schedule with live formulas, coloured PDF markup"
      ],
      [
        "Tests",
        "71, plus 34 of 34 numerical checks passing at 1e-6 relative tolerance"
      ]
    ],
    "tags": [
      "Python",
      "DXF",
      "Excel",
      "Streamlit"
    ],
    "slug": "dxf-takeoff",
    "title": "DXF quantity take-off",
    "featured": false,
    "status": "Live demo",
    "tagline": "Measures lengths, areas and block counts from a DXF drawing and writes an Excel schedule.",
    "summary": "A Python command-line tool that does a quantity take-off from a DXF drawing: lengths, areas and block counts by layer, converted to metres, with an Excel schedule that keeps live formulas and a coloured markup of what was measured. An optional Streamlit page does the same from a browser."
  },
  {
    "type": "hardware",
    "year": 2026,
    "role": "Personal project",
    "onBoard": false,
    "figures": [],
    "results": [],
    "links": [
      {
        "label": "Source on GitHub",
        "href": "https://github.com/AryaA94/envi-daq"
      }
    ],
    "sections": [
      {
        "heading": "Handling bad Wi-Fi",
        "body": "A dropped transfer resumes from the byte where it stopped instead of starting over. A file that arrives corrupted fails its checksum, is thrown away and is downloaded again. Every attempt is recorded in the transfer history."
      }
    ],
    "specs": [
      [
        "Language",
        "Python 3.11+, standard library only"
      ],
      [
        "Data",
        "Temperature, humidity, pressure and battery voltage, one CSV per session"
      ],
      [
        "Reliability",
        "Resumable transfers, checksum verification, nothing saved under its final name until it passes"
      ],
      [
        "Testing without hardware",
        "A simulator that can drop connections, flip bytes and return errors"
      ]
    ],
    "tags": [
      "Python",
      "SQLite",
      "Wi-Fi",
      "Data integrity"
    ],
    "slug": "envi-daq",
    "title": "Environmental logger data pull",
    "featured": false,
    "status": "Tested against a simulator",
    "tagline": "Host software that pulls data off environmental loggers over bad Wi-Fi.",
    "summary": "Host software for pulling data off environmental loggers over Wi-Fi. It downloads finished sessions, checks every file and logs every transfer attempt in SQLite. Most of the work is handling a bad connection: transfers resume where they dropped and corrupted files are downloaded again."
  },
  {
    "type": "software",
    "year": 2026,
    "role": "Personal project",
    "onBoard": false,
    "figures": [
      {
        "type": "image",
        "src": "img/noise-floor.webp",
        "caption": "The cover of Noise Floor.",
        "after": "overview"
      }
    ],
    "results": [],
    "links": [
      {
        "label": "Source on GitHub",
        "href": "https://github.com/AryaA94/noise-floor"
      }
    ],
    "sections": [
      {
        "heading": "How the modes work",
        "body": "The daily dive is a new set of 7 prompts each day, the same for everyone, with one attempt. The course dive goes through every prompt in one course. The precision dive gives calculation problems with random component values, where accuracy decides how deep you go and each problem ends with the worked solution."
      }
    ],
    "specs": [
      [
        "Modes",
        "Daily dive (7 prompts), course dive, precision dive for exam prep"
      ],
      [
        "Scoring",
        "15.6 m per point. A perfect daily dive reaches 10,935 m, the bottom of the Challenger Deep"
      ],
      [
        "Interface",
        "Browser (one HTML file, no server) and a terminal player"
      ],
      [
        "Tests",
        "Catch2, including checks on the real question banks"
      ]
    ],
    "tags": [
      "C++",
      "Catch2",
      "Game design",
      "Browser"
    ],
    "slug": "noise-floor",
    "title": "Noise Floor",
    "featured": false,
    "status": "Built",
    "tagline": "An Electrical Engineering quiz game where every answer takes you deeper into the ocean.",
    "summary": "A quiz game over Electrical Engineering course content, built to study for exams and to give friends something to compete over. The rarer your correct answer, the deeper it takes you. It runs in the browser as one self-contained file and in the terminal."
  },
  {
    "type": "software",
    "year": 2026,
    "role": "Personal project",
    "onBoard": false,
    "figures": [
      {
        "type": "image",
        "src": "img/westerndle-1.jpg",
        "caption": "A round of Westerndle.",
        "after": "overview"
      }
    ],
    "results": [],
    "links": [
      {
        "label": "Play it",
        "href": "https://westerndle.onrender.com"
      },
      {
        "label": "Source on GitHub",
        "href": "https://github.com/AryaA94/Westerndle"
      }
    ],
    "sections": [
      {
        "heading": "How it was built",
        "body": "Westerndle was built together with Claude Code, an AI coding assistant, as the project's README states."
      },
      {
        "heading": "Design details",
        "body": "The daily schedule is shuffled with a secret seed so each building comes up once per cycle in an order that cannot be predicted, and each day's answer is recorded once chosen. Facts shown after a game link to their source, and unverified student stories are kept in a separate card."
      }
    ],
    "specs": [
      [
        "Frontend",
        "React, TypeScript, Leaflet map"
      ],
      [
        "Backend",
        "FastAPI. Every guess is scored on the server, so the answer never reaches the browser"
      ],
      [
        "Modes",
        "Daily (7 guesses), photo (5 guesses), endless (one miss ends the run)"
      ],
      [
        "Endless mode state",
        "HMAC-signed tokens, so the server stores nothing per game"
      ],
      [
        "Note",
        "Fan-made. Not affiliated with Western University"
      ]
    ],
    "tags": [
      "React",
      "TypeScript",
      "FastAPI",
      "Leaflet"
    ],
    "slug": "westerndle",
    "title": "Westerndle",
    "featured": false,
    "status": "Live",
    "tagline": "A daily guessing game for Western University campus buildings.",
    "summary": "A daily guessing game for Western campus buildings. Each guess shows how close you are: the campus zone, the building type, the year built, its size, and the distance and compass direction to the answer. It has a daily mode, a photo mode that zooms out after each miss, and an endless mode."
  },
  {
    "type": "software",
    "year": 2026,
    "role": "Personal project",
    "onBoard": false,
    "figures": [
      {
        "type": "image",
        "src": "img/arcadia-westerndle.webp",
        "caption": "Westerndle, the first external game, as listed in Arcadia.",
        "after": "overview"
      }
    ],
    "results": [
      {
        "v": "~350",
        "l": "backend tests, on SQLite and PostgreSQL 16"
      },
      {
        "v": "~85",
        "l": "frontend tests"
      }
    ],
    "links": [
      {
        "label": "Open Arcadia",
        "href": "https://arcadia-r7vd.onrender.com"
      },
      {
        "label": "Source on GitHub",
        "href": "https://github.com/AryaA94/arcadia"
      }
    ],
    "sections": [
      {
        "heading": "Verified and unverified scores",
        "body": "On a verified game the server runs the game and writes the score. A sandboxed browser game runs in an iframe with a small SDK, and its scores are always marked unverified and never count in leagues or friend totals."
      },
      {
        "heading": "Testing",
        "body": "The backend has about 350 tests, run on SQLite and again on PostgreSQL 16, including a check that every migration only adds and keeps existing rows. The frontend has about 85 tests."
      }
    ],
    "specs": [
      [
        "Backend",
        "Python, FastAPI, SQLAlchemy, PostgreSQL"
      ],
      [
        "Frontend",
        "TypeScript, React, Tailwind"
      ],
      [
        "Game kinds",
        "Verified (server runs it), external (reports its score back), sandboxed (iframe, always unverified)"
      ],
      [
        "Safety",
        "Block and report, admin review with an audit log, data download and delete"
      ]
    ],
    "tags": [
      "FastAPI",
      "PostgreSQL",
      "React",
      "TypeScript"
    ],
    "slug": "arcadia",
    "title": "Arcadia",
    "featured": false,
    "status": "Live",
    "tagline": "A game hub where games are folders: verified, external or sandboxed.",
    "summary": "A game hub with five tabs (Today, Arcade, League, Friends, Profile). Games are folders: add one and it appears. Scores are converted to a 0 to 100 scale using each game's own rule. Westerndle is its first external game."
  },
  {
    "slug": "wfr-swan-mount",
    "title": "Rear wing swan mount",
    "tagline": "Choosing the material and shape of a Formula car's rear-wing swan mount, using SolidWorks FEA and topology studies.",
    "type": "hardware",
    "year": 2026,
    "status": "Used on the car",
    "tags": [
      "SolidWorks",
      "FEA",
      "Topology optimization",
      "Carbon fibre",
      "Western Formula Racing"
    ],
    "summary": "For Western Formula Racing's rear wing, a friend (Anthony) and I compared designs and materials for the swan mount, the bracket that carries the wing's aerodynamic loads. We analysed the existing part in SolidWorks, tested a ribbed concept and a solid concept with FEA, ran a topology study, and recommended a solid carbon-fibre laminate about 3 mm thick. The team leads liked the design, made minor adjustments, and used it on the car, with our design as their starting point.",
    "specs": [
      [
        "Tool",
        "SolidWorks (static studies and a topology study)"
      ],
      [
        "Loads applied",
        "Two forces from the study: 125.4 N and -11.9 N, with the mounting points fixed"
      ],
      [
        "Original part peak strain",
        "5.926e-05 (AR25-03004)"
      ],
      [
        "Ribbed concept peak strain",
        "2.875e-05, concentrated at one cutout"
      ],
      [
        "Solid concept peak strain",
        "3.020e-05"
      ],
      [
        "Recommended layup",
        "Solid carbon-fibre laminate, 3.0 mm (10 to 12 plies)"
      ],
      [
        "Topology study mass",
        "3.406 kg element mass (study result)"
      ]
    ],
    "sections": [
      {
        "heading": "Objective",
        "body": "Select the safest, stiffest and most reliable material for the rear-wing swan mount and arrive at the most optimal design. The requirements were high stiffness under aerodynamic loads, resistance to shear and torsion, minimal deflection, low weight, and predictable failure behaviour."
      },
      {
        "heading": "Starting point",
        "body": "We began with the existing swan mount, part AR25-03004 in the rear wing assembly, a bracket with triangular cutouts, and sketched its key dimensions in SolidWorks. Its FEA gave the baseline strain to beat."
      },
      {
        "heading": "Concepts we compared",
        "body": "We modelled a new concept in a static study, then tried an alternate, smoother solid shape. A topology study on the concept showed where material could be removed and where it had to stay,."
      },
      {
        "heading": "Why not a foam-core sandwich",
        "body": "A foam core has far lower shear strength than the carbon skins around it: the deck cites 0.8 to 1.1 MPa for the core against 70 to 90 MPa for the facesheet. Under a point load the weak core bulges, the skins separate and the panel delaminates. A solid carbon plate has no core and no core-to-skin interface, so that failure mode is gone and failure is strength-based and predictable."
      },
      {
        "heading": "Carbon fibre or aluminium",
        "body": "Carbon fibre against 6061-T6 aluminium, using the figures in our comparison: density 1.5 against 2.7 g/cc, tensile strength 900 to 1500 against 280 to 320 MPa, stiffness 125 against 69 GPa. For the swan mount that gives higher stiffness-to-weight and strength-to-weight, no plastic deformation and better fatigue resistance."
      },
      {
        "heading": "Thickness",
        "body": "We recommended 3.0 mm, about 10 to 12 plies: thick enough to carry the wing loads, thin enough to stay light, and consistent with the strain levels seen in the FEA."
      },
      {
        "heading": "Recommendation",
        "body": "A solid carbon-fibre laminate. It removes the weak-core problem and spreads the load smoothly, while the ribbed cutout version showed localized strain spikes in FEA, which we compared to the risk zones of core shear failure."
      },
      {
        "heading": "Outcome",
        "body": "The Western Formula Racing leads liked the design. They took it, made some minor adjustments, and used it on the car, with our design as the starting point."
      },
      {
        "heading": "Limitations",
        "body": "This study compares static strain under two loads. It does not cover fatigue, vibration or fibre orientation, so those would be the next things to check on the final part."
      }
    ],
    "links": [],
    "todo": [
      "Where the two load cases (125.4 N and -11.9 N) came from",
      "Whether the '40% lower strain' figure compares against the original or between the two concepts (screenshots show 2.875e-05 and 3.020e-05)",
      "What the leads changed in their minor adjustments, if you know"
    ],
    "onBoard": false,
    "dates": "Fall 2025 \u00b7 presented 2025-12-04",
    "team": "2 (Arya and Anthony)",
    "role": "Team of two, equal split",
    "featured": true,
    "figures": [
      {
        "type": "image",
        "src": "img/swan-initial.jpg",
        "caption": "The existing swan mount sketched in SolidWorks inside the rear wing assembly, with its key dimensions.",
        "after": "overview"
      },
      {
        "type": "image",
        "src": "img/swan-original-fea.jpg",
        "caption": "FEA of the original part: equivalent strain with the mounting points fixed. Peak strain is 5.926e-05.",
        "after": "approach"
      },
      {
        "type": "image",
        "src": "img/swan-ribbed-fea.jpg",
        "caption": "FEA of our ribbed concept under the same loads. Peak strain is 2.875e-05, with a local hot spot near one cutout (red).",
        "after": "approach"
      },
      {
        "type": "image",
        "src": "img/swan-solid-fea.jpg",
        "caption": "FEA of the alternate solid shape. Strain is spread smoothly with no isolated hot spot; peak 3.020e-05.",
        "after": "approach"
      },
      {
        "type": "image",
        "src": "img/swan-topology.jpg",
        "caption": "Topology study: yellow and green regions must be kept, dark purple regions can be removed.",
        "after": "approach"
      },
      {
        "type": "image",
        "src": "img/swan-evidence.jpg",
        "caption": "Side by side: the ribbed version (top) against the solid version (bottom).",
        "after": "results"
      }
    ],
    "results": [
      {
        "v": "5.926e-05",
        "l": "peak strain on the original part under the study loads"
      },
      {
        "v": "2.875e-05",
        "l": "peak strain on the ribbed concept, localized at one cutout"
      },
      {
        "v": "3.020e-05",
        "l": "peak strain on the solid concept, with no isolated hot spot"
      },
      {
        "v": "3.0 mm",
        "l": "recommended carbon-fibre thickness, 10 to 12 plies"
      }
    ],
    "contribution": {
      "mine": [
        "Worked on every stage with Anthony as a pair, since the process was new to both of us: the SolidWorks models, the FEA studies, the material comparison and the presentation",
        "Split the CAD work roughly evenly, working on it whenever we could"
      ],
      "team": [
        "Anthony did the same, as an equal partner. A third teammate, Luca, left at the start of the project."
      ],
      "teamLabel": "Partner"
    }
  },
  {
    "slug": "buck-converter",
    "title": "12 V to 5 V buck converter",
    "tagline": "A custom buck converter PCB, from schematic to board layout.",
    "type": "hardware",
    "year": 2026,
    "status": "Write-up in progress",
    "tags": [
      "Altium Designer",
      "PCB design",
      "Power electronics"
    ],
    "summary": "",
    "specs": [],
    "sections": [],
    "links": [],
    "stub": true,
    "todo": [
      "Requirements and component selection",
      "Schematic and PCB layout images",
      "Test results",
      "What I would change in another revision"
    ],
    "onBoard": false
  },
  {
    "slug": "line-follower",
    "title": "Arduino line-following robot",
    "tagline": "A line-following robot with a custom chassis, wired sensors and its own program.",
    "type": "hardware",
    "year": 2026,
    "status": "Write-up in progress",
    "tags": [
      "Arduino",
      "Sensors",
      "Chassis design"
    ],
    "summary": "",
    "specs": [],
    "sections": [],
    "links": [],
    "stub": true,
    "todo": [
      "Photos of the robot",
      "Chassis design and sensor layout",
      "How the control program works",
      "Results and what I would improve"
    ],
    "onBoard": false
  }
];

// Smaller builds, course exercises and experiments: shown in a quieter list under the main projects.
window.BUILDS = [
  {
    "slug": "light-alarm",
    "title": "Light-triggered alarm",
    "line": "An Arduino circuit that sounds an alarm when it stays bright for two seconds.",
    "context": "Assignment \u00b7 Tinkercad Circuits",
    "year": 2026,
    "tags": [
      "Arduino Uno",
      "C++",
      "Photoresistor",
      "I2C LCD",
      "Tinkercad"
    ],
    "summary": "A small Arduino project built and simulated in Tinkercad Circuits. A photoresistor measures the light level. If the light stays above a threshold for two seconds, the circuit raises an alarm: two LEDs flash in opposite order, a buzzer beeps, and the LCD shows a warning.",
    "facts": [
      [
        "Board",
        "Arduino Uno R3 (simulated in Tinkercad Circuits)"
      ],
      [
        "Input",
        "Photoresistor voltage divider on A0, mapped from the raw reading to 0 to 255"
      ],
      [
        "Trigger",
        "Light value above 60 for 2 seconds in a row, so a brief flash does not set it off"
      ],
      [
        "Outputs",
        "Two LEDs (D7, D6) that alternate every 100 ms, and a buzzer (D8) that beeps for 100 ms every 500 ms"
      ],
      [
        "Display",
        "16x2 I2C LCD showing the seconds since start and the light value, plus DNGR during an alarm"
      ],
      [
        "Library",
        "Adafruit_LiquidCrystal"
      ]
    ],
    "points": [
      "The hold time is the interesting part: the code remembers when the light first went above the threshold and only raises the alarm once 2000 ms have passed.",
      "The blinking and beeping are timed with millis() instead of long delays, so the display keeps updating while the alarm runs.",
      "The alarm clears itself and silences everything as soon as the light drops back below the threshold."
    ],
    "code": "// Assignment Activity for Ananda\n\n/* include library for LCD display\n more documentation at \n https://github.com/adafruit/Adafruit_LiquidCrystal/blob/master/Adafruit_LiquidCrystal.h\n */\n#include <Adafruit_LiquidCrystal.h>\n\n// declare a globally accessible lcd object for display\nAdafruit_LiquidCrystal lcd_1(0);\n\n//inputs and outputs\n#define dialPin A0 // where to read the photoresistor divider from\n#define ledMain 7   // main LED with 220 ohm resistor\n#define ledAlt 6    // second LED that flashes opposite\n#define buzzerPin 8 // buzzer + end connected to D8 & - end connected to GND\n\n// light alert settings\nconst int limit = 60;                 // brightness threshold\nconst unsigned long holdTime = 2000;  // must stay bright for 2 seconds to activate alarm\n\n// timing values for blinking and sound\nunsigned long brightStart = 0;\nunsigned long lastFlash = 0;\nunsigned long lastBeep = 0;\n\n// state (timed behaviour)\nbool alert = false;\nbool ledState = false;\n\nvoid setup()\n{\n  // lcd screen has 2 rows of 16 characters\n  lcd_1.begin(16, 2); // specify size of LCD being used \n  lcd_1.print(\"Seconds: \"); // write out greeting starting top row\n  lcd_1.setCursor(0, 1); // move to col 0, row 1 of LCD\n  lcd_1.print(\"Light: \"); // add label to display\n  lcd_1.setBacklight(1); // turn on LCD backlight\n\n  // set up the inputs and outputs\n  pinMode(dialPin, INPUT);\n  pinMode(ledMain, OUTPUT);\n  pinMode(ledAlt, OUTPUT);\n  pinMode(buzzerPin, OUTPUT);\n\n  // start off quiet\n  digitalWrite(ledMain, LOW);\n  digitalWrite(ledAlt, LOW);\n  digitalWrite(buzzerPin, LOW);\n}\n\nvoid loop()\n{\n  int seconds = millis() / 1000.0; // get time since start in seconds\n  lcd_1.setCursor(9, 0); // position cursor col 9, Row 0 (top)\n  lcd_1.print(seconds); // print count of seconds\n\n  lcd_1.setCursor(6, 1); // position cursor col 6, Row 1 (bottom)\n\n  // read the photoresistor value and map it to 0-255\n  int raw = analogRead(dialPin); \n  int value = map(raw, 6, 679, 0, 255);\n  value = constrain(value, 0, 255);\n\n  lcd_1.print(value); // display light value\n  lcd_1.print(\"   \"); // clear leftover digits if needed\n\n  unsigned long now = millis();\n\n  // check if bright for long enough\n  if (value > limit) {\n    if (brightStart == 0) brightStart = now;\n    if (now - brightStart >= holdTime) alert = true;\n  } else {\n    brightStart = 0;\n    alert = false;\n  }\n\n  // if alert is active show danger text and turn on outputs\n  if (alert) {\n    lcd_1.setCursor(12, 1);\n    lcd_1.print(\"DNGR\");  // shows warning\n\n    // flash both the main and opposite LEDs \n    if (now - lastFlash >= 100) {\n      ledState = !ledState;\n      digitalWrite(ledMain, ledState);\n      digitalWrite(ledAlt, !ledState);\n      lastFlash = now;\n    }\n\n    // short buzzer beep every half second\n    if (now - lastBeep >= 500) {\n      digitalWrite(buzzerPin, HIGH);\n      delay(100);\n      digitalWrite(buzzerPin, LOW);\n      lastBeep = now;\n    }\n\n  } else {\n    // go back to normal if below light threshold\n    digitalWrite(ledMain, LOW);\n    digitalWrite(ledAlt, LOW);\n    digitalWrite(buzzerPin, LOW);\n    lcd_1.setCursor(12, 1);\n    lcd_1.print(\"     \");\n  }\n\n  delay(20); // small delay helps display updates smoothly\n}\n",
    "codeName": "light_alarm.ino",
    "images": [
      {
        "src": "img/light-alarm.jpg",
        "alt": "Tinkercad circuit: an Arduino Uno wired to an LCD, a buzzer, two LEDs with resistors and a photoresistor divider",
        "caption": "The circuit in Tinkercad Circuits."
      },
      {
        "src": "img/light-alarm-running.jpg",
        "alt": "The same circuit running in the simulator, with the LCD showing Seconds: 4 and Light: 212",
        "caption": "Running in the simulator, 4 seconds in, with a light reading of 212 on the LCD."
      }
    ]
  }
];
