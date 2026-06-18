export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string; // HTML string
  author: string;
  authorRole: string;
  date: string;
  readTime: string;
  category: string;
  image: string;
  tags: string[];
}

export const blogPosts: BlogPost[] = [
  // {
  //   id: "mars-rover-autonomy",
  //   title: "Navigating the Red Planet: The Future of Autonomous Rovers",
  //   excerpt: "How AI and machine learning are enabling the next generation of Mars rovers to make decisions in real-time without Earth-based intervention.",
  //   content: `
  //     <p class="lead">The delay in communication between Earth and Mars can range from 4 to 24 minutes. In critical situations, this latency is the difference between a successful mission and a catastrophic failure. Enter autonomous navigation: the ability for a rover to perceive its environment, make decisions, and execute actions without human input.</p>
      
  //     <h2 id="the-latency-problem">The Latency Problem</h2>
  //     <p>Imagine driving a car where your steering inputs take 20 minutes to register. You turn the wheel, wait 20 minutes, and then see if you hit the wall. This is the reality of teleoperating a Mars rover. Traditional rovers rely heavily on "ground-in-the-loop" cycles: mission control analyzes images, plans a short drive, uploads commands, and waits for confirmation. This micro-management is safe but excruciatingly slow, often limiting travel to just tens of meters per sol (Martian day).</p>
  //     <p>To explore more of the Martian surface and access scientifically rich but hazardous terrains, we need rovers that can "think" for themselves. Future missions aim to cover kilometers, not meters, in a single day. This requires a paradigm shift from remote control to true autonomy.</p>
      
  //     <h2 id="visual-odometry-slam">Visual Odometry & SLAM</h2>
  //     <p>At the heart of rover autonomy is the ability to know "Where am I?" and "What is around me?". Modern rovers utilize <strong>Visual Odometry (VO)</strong> to track their position by analyzing changes in camera images frame-by-frame. By detecting features like rocks or dune edges and tracking their movement, the rover can estimate its own motion with high precision.</p>
  //     <p>Combined with <strong>Simultaneous Localization and Mapping (SLAM)</strong>, the rover builds a 3D map of its surroundings in real-time. This isn't just a flat map; it's a voxel-based representation of the terrain's geometry, identifying slopes, obstacles, and negative obstacles (like cliffs) that could spell doom for the mission.</p>
      
  //     <h2 id="path-planning-algorithms">Path Planning Algorithms</h2>
  //     <p>Once the rover knows where it is and what the world looks like, it needs to decide how to get to its goal. This is where path planning comes in. Using algorithms like <strong>A* (A-star)</strong> and its dynamic variant <strong>D* Lite</strong>, rovers can calculate the most efficient path to a target while minimizing risk.</p>
  //     <p>The software evaluates thousands of potential paths per second, assigning a "cost" to each based on factors like slope, roughness, and wheel slip. It then selects the path with the lowest cost. If the rover encounters an unexpected obstacle, it doesn't stop and wait for Earth; it simply re-plans a new path around it, much like your GPS rerouting you around traffic.</p>

  //     <h2 id="key-technologies">Key Technologies</h2>
  //     <p>Several hardware and software components make this possible:</p>
  //     <ul>
  //       <li><strong>Stereo Cameras:</strong> Provide depth perception, similar to human eyes, allowing the rover to generate 3D point clouds of the terrain.</li>
  //       <li><strong>IMUs (Inertial Measurement Units):</strong> Track orientation and acceleration to correct drift in visual odometry, especially when visual features are sparse (like in a dust storm).</li>
  //       <li><strong>FPGA & Dedicated Compute:</strong> Processing 3D vision data is computationally expensive. Future rovers will carry dedicated AI accelerators to handle this load without draining the batteries.</li>
  //       <li><strong>LiDAR:</strong> While not yet standard on Mars rovers due to power and mass constraints, future missions may employ solid-state LiDAR for even more precise mapping, especially in low-light conditions.</li>
  //     </ul>

  //     <h2 id="future-outlook">Future Outlook</h2>
  //     <p>As we look toward human exploration of Mars, these autonomous systems will be the scouts that pave the way. Before the first astronaut boots touch the red dust, fleets of autonomous rovers will have already mapped the landing zones, located water ice resources, and perhaps even built the initial habitats.</p>
  //     <p>The technology developed for Mars also has profound implications for Earth. The same algorithms helping a rover navigate Jezero Crater are being adapted for self-driving cars, search-and-rescue robots, and automated mining equipment here at home.</p>
  //   `,
  //   author: "Dr. Arin Saha",
  //   authorRole: "Lead Robotics Engineer",
  //   date: "November 15, 2025",
  //   readTime: "8 min read",
  //   category: "Robotics",
  //   image: "/images/blogs/rover.png",
  //   tags: ["Mars", "AI", "Autonomous Systems", "Space", "SLAM"],
  // },
  {
  id: "team-obseract-irc-2026",
  title: "Mission Mars on Earth: Team Obseract at SPROS International Rover Challenge 2026",
  excerpt: "From astrobiology to autonomous delivery, Team Obseract of JU Mechatronics Club gears up for the SPROS International Rover Challenge 2026 with a multi-disciplinary Mars rover built for real-world exploration tasks.",
  content: `
    <p class="lead">
      Space exploration is no longer confined to national space agencies. At the <strong>SPROS International Rover Challenge (IRC) 2026</strong>, student teams from across the globe come together to design, build, and operate rovers capable of performing realistic Martian missions. Representing <strong>JU Mechatronics Club</strong>, <strong>Team Obseract</strong> is proud to take on this challenge with a rover engineered for autonomy, precision, and reliability.
    </p>

    <h2 id="about-irc">About IRC 2026</h2>
    <p>
      Scheduled from <strong>28th January to 2nd February 2026</strong> in <strong>Udupi, Karnataka</strong>, the SPROS International Rover Challenge is a global university-level competition that simulates Mars exploration scenarios. Teams are evaluated not only on rover performance but also on engineering design, project management, and operational strategy.
    </p>

    <h2 id="team-obseract">Team Obseract: JU Mechatronics Club</h2>
    <p>
      Team Obseract is a multidisciplinary team comprising students from mechanical design, electronics, embedded systems, robotics, and artificial intelligence. Backed by the JU Mechatronics Club, the team focuses on building robust space-grade systems while maintaining a strong emphasis on innovation, system integration, and real-world constraints.
    </p>

    <h2 id="abex">ABEx: Astrobiology Expedition</h2>
    <p>
      The Astrobiology Expedition task transforms the rover into a <strong>mobile science laboratory</strong>. In this module, Team Obseract’s rover is designed to autonomously collect soil samples, analyze them using onboard sensors, and identify potential biosignatures that may indicate the presence of life.
    </p>
    <p>
      This task integrates precision actuation, sensor fusion, and intelligent decision-making. The focus is on contamination-free sample handling, accurate localization, and efficient scientific workflows, mirroring real astrobiology missions on Mars.
    </p>

    <h2 id="rdo">R&DO: Reconnaissance & Delivery Operation</h2>
    <p>
      In the Reconnaissance & Delivery Operation, the rover must search an unknown terrain, locate specific objects, pick them up, and deliver them to designated locations. This task emphasizes <strong>autonomous navigation, object detection, and manipulation</strong>.
    </p>
    <p>
      Team Obseract leverages computer vision, path planning algorithms, and a custom-designed robotic arm to ensure reliable performance in unstructured environments. Dynamic obstacle avoidance and precise end-effector control are key to success in this module.
    </p>

    <h2 id="idmo">ID&MO: Instrument Deployment & Maintenance Operation</h2>
    <p>
      The Instrument Deployment & Maintenance Operation tests the rover’s ability to interact with a mock-up instrument panel. The rover must traverse a short distance and perform a series of <strong>high-precision mechanical operations</strong>.
    </p>
    <p>
      This task highlights the importance of mechanical robustness, accurate kinematics, and intuitive teleoperation. For Team Obseract, it is a demonstration of fine control, system stability, and repeatable performance under competition conditions.
    </p>

    <h2 id="pima">PIMA: Project Implementation Management Assessment</h2>
    <p>
      PIMA evaluates the team beyond hardware and software. It involves one-to-one interactions with judges to assess the <strong>engineering process, project planning, risk management, and system documentation</strong>.
    </p>
    <p>
      Team Obseract approaches PIMA as an opportunity to showcase structured development, design trade-offs, testing methodologies, and lessons learned—core skills essential for real-world aerospace and robotics projects.
    </p>

    <h2 id="vision">Our Vision</h2>
    <p>
      Through IRC 2026, Team Obseract aims to bridge the gap between academic learning and real-world space robotics. The competition is not just about winning tasks—it is about building systems that reflect the challenges of extraterrestrial exploration.
    </p>
    <p>
      As we move closer to human missions to Mars, student-led initiatives like IRC play a vital role in shaping the next generation of space engineers. Team Obseract is excited to contribute to this journey, one autonomous rover at a time.
    </p>
  `,
  author: "Team Obseract",
  authorRole: "JU Mechatronics Club",
  date: "January 2026",
  readTime: "6 min read",
  category: "Space Robotics",
  image: "/images/blogs/irc-2026-obseract.png",
  tags: ["IRC 2026", "Mars Rover", "Space Robotics", "JU Mechatronics Club", "SPROS"]
},

  // {
  //   id: "ai-in-robotics",
  //   title: "Neural Networks in Motion: Integrating AI with Hardware",
  //   excerpt: "Bridging the gap between software intelligence and mechanical execution. A deep dive into how neural networks are controlling robotic arms.",
  //   content: `
  //     <p class="lead">Code is logical. Physics is chaotic. In the digital world, 1 + 1 always equals 2. In the physical world, friction, backlash, thermal expansion, and sensor noise mean that the same command rarely produces the exact same result twice. When you try to apply a perfect neural network to imperfect hardware, things get interesting.</p>

  //     <h2 id="the-reality-gap">The Reality Gap</h2>
  //     <p>In simulations, a robot arm moves perfectly. It has infinite torque, zero joint flexibility, and perfect sensors. You can train an AI agent to pick up a virtual cup in minutes. But transfer that same "brain" to a physical robot, and it flails wildly. This is known as the <strong>"Sim-to-Real" gap</strong>.</p>
  //     <p>Overcoming this gap is the holy grail of modern robotics. Researchers are using techniques like <strong>Domain Randomization</strong>, where the simulation is intentionally made "messy"—randomizing friction, mass, and lighting—so the AI learns to be robust against the imperfections of the real world.</p>

  //     <h2 id="reinforcement-learning">Reinforcement Learning</h2>
  //     <p>Traditional robotics relies on inverse kinematics and hard-coded trajectories. If the environment changes (e.g., the part is moved 5mm to the left), the robot fails. We are now moving towards <strong>Reinforcement Learning (RL)</strong>, where the robot learns by trial and error.</p>
  //     <p>The robot "plays" with the task—failing millions of times in simulation—until it learns the optimal strategy (policy). It gets a "reward" for success and a "penalty" for failure. Over time, it discovers complex manipulation strategies that no human engineer could explicitly program.</p>
  //     <blockquote>
  //       "It's like teaching a child to walk. You don't explain the physics of gravity and muscle tension; you let them stumble until they find their balance."
  //     </blockquote>

  //     <h2 id="edge-computing">Edge Computing</h2>
  //     <p>To react fast enough to catch a falling object or adjust to a slip, these AI models must run on the robot itself, not in the cloud. Latency is the enemy. This requires powerful edge computing devices like the <strong>NVIDIA Jetson Orin</strong> or custom FPGA solutions.</p>
  //     <p>These devices are capable of processing terabytes of sensor data (cameras, lidar, tactile sensors) locally, running deep neural networks in milliseconds to close the control loop. This autonomy makes robots safer and more reliable in dynamic environments like factories or homes.</p>

  //     <h2 id="applications">Real-World Applications</h2>
  //     <p>The integration of AI and hardware is already transforming industries:</p>
  //     <ul>
  //       <li><strong>Surgical Robots:</strong> AI assists surgeons by filtering out hand tremors and even automating suturing tasks with sub-millimeter precision.</li>
  //       <li><strong>Industrial Automation:</strong> "Cobots" (collaborative robots) can now work safely alongside humans, adapting their speed and path if a person steps into their workspace.</li>
  //       <li><strong>Agri-Tech:</strong> AI-powered arms on tractors can identify and pick ripe fruit while leaving unripe ones, or target weeds with lasers instead of chemicals.</li>
  //       <li><strong>Logistics:</strong> Warehouse robots that can grasp objects of varying shapes, sizes, and stiffness without crushing them or dropping them.</li>
  //     </ul>
  //   `,
  //   author: "Priya Das",
  //   authorRole: "AI Researcher",
  //   date: "October 28, 2025",
  //   readTime: "10 min read",
  //   category: "Artificial Intelligence",
  //   image: "/images/blogs/ai.png",
  //   tags: ["Neural Networks", "Hardware", "Edge Computing", "Reinforcement Learning"],
  // },
  // {
  //   id: "drone-swarm-tech",
  //   title: "Swarm Intelligence: The Next Frontier in UAV Technology",
  //   excerpt: "Inspired by nature, drone swarms are revolutionizing surveillance and disaster relief. How do hundreds of drones coordinate without colliding?",
  //   content: `
  //     <p class="lead">A single drone is a tool. A swarm of drones is an organism. By mimicking the behavior of birds, fish, and insects, we are creating aerial systems that are robust, scalable, and intelligent. This is the field of Swarm Intelligence.</p>

  //     <h2 id="decentralized-control">Decentralized Control</h2>
  //     <p>The key to a successful swarm is the absence of a "leader." In a centralized system, if the leader fails, the mission fails. In a swarm, every drone is equal. They follow simple local rules based on their immediate neighbors:</p>
  //     <ol>
  //       <li><strong>Separation:</strong> "Don't crash into your neighbors." Each drone maintains a minimum distance from others.</li>
  //       <li><strong>Alignment:</strong> "Fly in the same general direction." Drones match their velocity vector with their neighbors.</li>
  //       <li><strong>Cohesion:</strong> "Stay close to the group." Drones steer towards the average position of their neighbors to avoid getting lost.</li>
  //     </ol>
  //     <p>From these simple interactions, complex global behavior emerges. The swarm can split to avoid an obstacle and reform on the other side, flow through narrow gaps, or encircle a target.</p>

  //     <h2 id="disaster-relief">Disaster Relief Applications</h2>
  //     <p>Imagine a forest fire spreading rapidly across rough terrain. A single drone can only see so much. A swarm of 50 drones can scan the entire area in minutes, creating a real-time thermal map for firefighters. They can identify hotspots, track the fire front, and even locate trapped hikers.</p>
  //     <p>If one drone runs out of battery or is damaged by heat, the others simply fill the gap. The mission continues seamlessly. This redundancy is the true power of the swarm.</p>

  //     <h2 id="challenges-ahead">Challenges Ahead</h2>
  //     <p>Despite the promise, several hurdles remain:</p>
  //     <ul>
  //       <li><strong>Communication Bandwidth:</strong> As the swarm grows, the amount of data shared between drones increases exponentially. We need efficient, low-latency mesh networks.</li>
  //       <li><strong>Battery Life:</strong> Staying in the air is energy-intensive. Swarms need automated charging stations or the ability to "perch and stare" to conserve energy.</li>
  //       <li><strong>Collision Avoidance:</strong> At high speeds, avoiding neighbors while maintaining formation requires incredibly fast processing and precise sensing.</li>
  //     </ul>

  //     <h2 id="the-future">The Future</h2>
  //     <p>With advancements in 5G, solid-state batteries, and neuromorphic computing, we are on the cusp of seeing permanent, autonomous swarms. They will monitor our forests for fires, inspect our bridges for cracks, and perhaps even deliver packages to our doorsteps, moving through the sky like a synchronized school of fish.</p>
  //   `,
  //   author: "Rohan Mehta",
  //   authorRole: "UAV Specialist",
  //   date: "November 02, 2025",
  //   readTime: "7 min read",
  //   category: "Drones",
  //   image: "/images/blogs/drone.png",
  //   tags: ["UAV", "Swarm", "Bio-mimicry", "Robotics"],
  // },
  {
    id: "isro-rover-2023",
    title: "Conquering the Red Terrain: Team OBSERACT's Journey",
    excerpt: "From sleepless nights to the Martian-like terrain of the ISRO Robotics Challenge. How our team secured a top 5 finish against the nation's best.",
    content: `
      <p class="lead">The dust has settled, but the roar of the rover's motors still echoes in our minds. The ISRO National Rover Challenge 2023 wasn't just a competition; it was a testament to grit, engineering precision, and the relentless spirit of JUMTC's Team OBSERACT. We didn't just build a robot; we engineered a survivor.</p>

      <h2 id="the-challenge">The Challenge</h2>
      <p>Organized by the Indian Space Research Organisation (ISRO), the challenge required teams to design and build a semi-autonomous rover capable of navigating a simulated Martian surface. The terrain was unforgiving—loose sand, steep craters, and scattered boulders designed to test the limits of any mechanical system.</p>
      <p>Our mission parameters were clear but daunting: traverse the arena, identify specific markers, collect soil samples, and transmit data back to the base station—all within a strict time limit and with significant communication latency. This simulated the real-world delay faced by missions like Perseverance and Curiosity.</p>

      <h2 id="engineering-the-rover">Engineering the Rover</h2>
      <p>Our rover, <em>Vihanga</em>, was built on a custom <strong>rocker-bogie suspension system</strong>, a design staple for planetary exploration. This allowed it to climb obstacles twice the diameter of its wheels without tipping over, maintaining constant wheel contact with the ground.</p>
      <p>We utilized high-torque planetary gear motors for traction and a lightweight aluminum chassis to stay within the weight constraints. But hardware was only half the battle. The brain of the rover was a <strong>Jetson Nano</strong>, processing inputs from stereo cameras and LiDAR.</p>
      <blockquote>
        "A rover is only as good as its code. We didn't want a remote-controlled car; we wanted an explorer."
      </blockquote>
      <p>We developed a custom <strong>SLAM (Simultaneous Localization and Mapping)</strong> algorithm that allowed Vihanga to "see" the terrain in 3D and plan safe paths autonomously, avoiding hazards that a human operator might miss due to video lag.</p>

      <h2 id="the-competition-day">The Competition Day</h2>
      <p>The atmosphere at the ISRO satellite center was electric. Over 300 teams had applied, but only the top 30 made it to the finals. As Vihanga rolled out onto the red soil, our hearts were in our throats.</p>
      <p>The first obstacle was a 45-degree incline of loose gravel. While other rovers spun their wheels and dug themselves in, Vihanga's suspension articulated perfectly, gripping the rocks and pulling itself up. The autonomous navigation system kicked in for the sample retrieval task, successfully identifying the target zone and deploying the robotic arm to scoop up the regolith.</p>

      <h2 id="the-result">The Result</h2>
      <p>We finished the course with one of the fastest times and highest mission completion scores. Securing the <strong>5th position nationally</strong> was a proud moment for Jadavpur University. It validated months of hard work, debugging sessions at 3 AM, and the belief that student-built hardware can perform at industry standards.</p>
    `,
    author: "Team OBSERACT",
    authorRole: "JUMTC Rover Team",
    date: "August 20, 2023",
    readTime: "6 min read",
    category: "Competitions",
    image: "/images/achievements/isro.jpg",
    tags: ["ISRO", "Rover", "Robotics", "Competition", "Engineering"],
  },
  {
    id: "srijan-robotics-arena",
    title: "Battle of the Bots: Inside SRIJAN 2025",
    excerpt: "Sparks flying, metal crunching, and code executing at lightning speed. A recap of the intense robotics competitions at JU's annual techfest.",
    content: `
      <p class="lead">SRIJAN, Jadavpur University's annual techno-management fest, is always a spectacle. But this year, the Robotics Arena took it to a whole new level. Hosted by JUMTC, the arena transformed into a battleground for engineering supremacy, where strategy met raw power.</p>

      <h2 id="the-events">The Events</h2>
      <p>The arena featured three main categories, each testing a different aspect of robotics. It wasn't just about destruction; it was about control, precision, and endurance.</p>
      <ul>
        <li><strong>RoboWars:</strong> The crowd favorite. 15kg and 60kg combat robots fighting to the death (or immobilization). We saw drum spinners tearing through armor, flippers launching opponents into the air, and strategic driving that outmaneuvered brute force. The sound of metal on metal echoed through the campus.</li>
        <li><strong>Pathfinder:</strong> An autonomous line-following and maze-solving challenge. Robots had to navigate complex grids, solve shortest-path algorithms, and avoid dynamic obstacles. The speed and precision of these small bots were mind-bending, utilizing PID control loops to stay centered on the track at high velocities.</li>
        <li><strong>Terrabots:</strong> A manual robotics challenge where teams built rovers to traverse a multi-terrain course—sand, water, and ramps—while completing pick-and-place tasks. This tested the driver's skill and the robot's mechanical durability.</li>
      </ul>

      <h2 id="jumtc-showcase">JUMTC Showcase</h2>
      <p>As hosts, JUMTC didn't compete for prizes but showcased our latest R&D projects. We demonstrated our <strong>quadruped robot</strong>, which walked, trotted, and even recovered from being pushed over, mimicking the biomechanics of a dog.</p>
      <p>Our <strong>6-DOF robotic arm</strong> played chess against visitors, using computer vision to recognize pieces and inverse kinematics to plan its moves. And to top it off, our drone swarm performed a synchronized light show during the closing ceremony, painting the night sky with patterns.</p>

      <h2 id="community-impact">Community Impact</h2>
      <p>Beyond the competition, SRIJAN is about community. We saw participation from colleges across West Bengal and beyond. It was a melting pot of ideas, where a first-year student could discuss motor drivers with a final-year expert.</p>
      <blockquote>
        "Competition breeds excellence, but collaboration breeds innovation. SRIJAN is where the future engineers of India meet."
      </blockquote>
      <p>The energy, the passion, and the sheer talent on display proved that the future of Indian robotics is in safe hands. We are already planning for next year, with bigger arenas and tougher challenges.</p>
    `,
    author: "Event Management Team",
    authorRole: "JUMTC Organizers",
    date: "March 10, 2025",
    readTime: "5 min read",
    category: "Events",
    image: "/images/achievements/workshop.jpg",
    tags: ["SRIJAN", "RoboWars", "Techfest", "Community", "Events"],
  },
  {
    id: "statera-workshop",
    title: "Balancing Act: The Art of Inverted Pendulums",
    excerpt: "150 students, 2 days, and one goal: defy gravity. A look back at our highly successful Statera Balance Bot Workshop.",
    content: `
      <p class="lead">There's something magical about watching a two-wheeled robot stand upright, fighting gravity with nothing but code and physics. That magic was the theme of <em>Statera</em>, our exclusive workshop on self-balancing robots. It was an intense crash course in control theory, embedded systems, and mechanical design.</p>

      <h2 id="the-concept">The Concept</h2>
      <p>A self-balancing robot is essentially an <strong>inverted pendulum</strong>—a classic control theory problem. The center of mass is above the pivot point, making it inherently unstable. To keep it upright, the wheels must constantly move in the direction of the fall.</p>
      <p>It requires a fast control loop, precise sensor data, and a well-tuned <strong>PID (Proportional-Integral-Derivative)</strong> controller. If the robot leans forward, the wheels speed up forward. If it leans back, they reverse. The trick is doing this hundreds of times per second.</p>

      <h2 id="hands-on-learning">Hands-On Learning</h2>
      <p>We didn't just want to lecture; we wanted to build. Over two days, 150 participants were divided into teams and given a kit containing:</p>
      <ul>
        <li><strong>Arduino Uno:</strong> The brain of the operation.</li>
        <li><strong>MPU6050:</strong> A 6-axis IMU (Accelerometer + Gyroscope) to measure the tilt angle.</li>
        <li><strong>L298N Motor Driver:</strong> To control the high-power DC motors.</li>
        <li><strong>Custom Chassis:</strong> 3D-printed parts designed by our mechanical team.</li>
      </ul>

      <h2 id="the-process">The Process</h2>
      <p><strong>Day 1</strong> focused on assembly and sensor interfacing. Students learned how to solder, how to read raw data from the IMU, and how to use a <strong>Complementary Filter</strong> to fuse noisy accelerometer data with drifting gyroscope data for a stable angle estimate.</p>
      <p><strong>Day 2</strong> was all about the PID algorithm. We explained the math without getting bogged down in equations, focusing on intuition:</p>
      <ul>
        <li><strong>P (Proportional):</strong> Reacts to the current error (tilt).</li>
        <li><strong>I (Integral):</strong> Corrects accumulated error (drift).</li>
        <li><strong>D (Derivative):</strong> Predicts future error (dampens the oscillation).</li>
      </ul>
      <p>Teams spent hours tuning their Kp, Ki, and Kd values. There were crashes, runaway robots, and frustration—followed by the pure joy of seeing their creation finally stand still.</p>

      <h2 id="outcome">Outcome</h2>
      <p>By the end of the workshop, over 90% of the teams had a working balance bot. We concluded with a "push test" competition, seeing whose robot could withstand the strongest shove without falling.</p>
      <p>Statera wasn't just about robots; it was about demystifying control theory and showing that complex engineering concepts can be mastered with a bit of patience and a lot of enthusiasm. We are already planning <em>Statera 2.0</em> with even more advanced challenges.</p>
    `,
    author: "Workshop Committee",
    authorRole: "JUMTC Mentors",
    date: "September 05, 2024",
    readTime: "7 min read",
    category: "Workshops",
    image: "/images/achievements/statera.jpg",
    tags: ["Control Theory", "PID", "Arduino", "Workshop", "Education"],
  }
];
