// Seed script: Add all Statera micro-goals to the database
// Run with: node scripts/seed-statera-goals.js

require('dotenv').config({ path: '.env' });
const pg = require('pg');

const GOALS = [
  // ═══════════════════════════════════════════════════════════════
  // DAY 1 GOALS
  // ═══════════════════════════════════════════════════════════════
  
  // ADMIN
  {
    code: "MG-1",
    title: "Team Registration + Kit Check",
    description: "All teams registered on leaderboard, kit sealed & roles assigned within 12 min. Form teams of 5-6, assign roles: Builder, Electrician, Coder, Debugger, Documenter.",
    category: "ADMIN",
    scoringType: "POSITIONAL",
    maxPoints: 5,
    positionalPoints: "5,3,1",
    sortOrder: 1
  },
  
  // HARDWARE - Theory & Concepts
  {
    code: "MG-2",
    title: "Robotic Arm Quiz",
    description: "3-question projector quiz covering use cases + DOF analogy. First team with all 3 correct stands and wins.",
    category: "HARDWARE",
    scoringType: "POSITIONAL",
    maxPoints: 10,
    positionalPoints: "10,7,5,3",
    sortOrder: 2
  },
  {
    code: "MG-3",
    title: "DOF Identification",
    description: "Teams label all DOFs on a printed arm diagram AND identify each physical part from kit. Mentor validates the labeling.",
    category: "HARDWARE",
    scoringType: "POSITIONAL",
    maxPoints: 10,
    positionalPoints: "10,7,5,3",
    sortOrder: 3
  },
  
  // HARDWARE - Assembly
  {
    code: "MG-4",
    title: "Base + Shoulder Assembly",
    description: "Shoulder-to-Base verified by mentor (zero wobble, full rotation). No arm advance without sign-off. Perfect Build (zero rework) earns bonus.",
    category: "HARDWARE",
    scoringType: "POSITIONAL",
    maxPoints: 20,
    positionalPoints: "20,15,10,5",
    sortOrder: 4
  },
  {
    code: "MG-5",
    title: "Full Arm Structure Assembly",
    description: "Full arm structure (base+shoulder+elbow+gripper) mentor-verified. Balance, range, all joints free-moving. Perfect Build bonus available.",
    category: "HARDWARE",
    scoringType: "POSITIONAL",
    maxPoints: 25,
    positionalPoints: "25,18,12,5",
    sortOrder: 5
  },
  {
    code: "MG-6",
    title: "Physical Twin Assembly",
    description: "Physical twin assembled and positioned. Neutral angles match primary arm ±5°. Mentor verifies mirror alignment.",
    category: "HARDWARE",
    scoringType: "POSITIONAL",
    maxPoints: 15,
    positionalPoints: "15,10,7,4",
    sortOrder: 6
  },
  
  // ELECTRONICS
  {
    code: "MG-7",
    title: "Single Pot Circuit",
    description: "Single potentiometer circuit wired + passes mentor visual check (no shorts, correct pins). Clean Circuit bonus for 1st attempt pass.",
    category: "ELECTRONICS",
    scoringType: "POSITIONAL",
    maxPoints: 15,
    positionalPoints: "15,10,7,3",
    sortOrder: 7
  },
  {
    code: "MG-8",
    title: "Single Servo Circuit",
    description: "Single servo powers on without jitter, holds position. Mentor confirms no smoke/heat on any component. Clean Circuit bonus available.",
    category: "ELECTRONICS",
    scoringType: "POSITIONAL",
    maxPoints: 15,
    positionalPoints: "15,10,7,3",
    sortOrder: 8
  },
  {
    code: "MG-10",
    title: "All Servo Circuits Wired",
    description: "All servo circuits wired, labelled, individually mentor-checked. Power bus fused. No circuit powered up yet as a full system. Clean Circuit bonus for all servos passing individual check.",
    category: "ELECTRONICS",
    scoringType: "POSITIONAL",
    maxPoints: 20,
    positionalPoints: "20,15,10,5",
    sortOrder: 10
  },
  
  // INTEGRATION - Day 1
  {
    code: "MG-9",
    title: "INTEG-1: Single Joint Integration",
    description: "Shoulder joint sweeps smoothly 0°-180° driven by pot. No binding, no jitter >2°, no component heat. Mentor signs integration card. Integration bonus for completing without rework.",
    category: "INTEGRATION",
    scoringType: "POSITIONAL",
    maxPoints: 25,
    positionalPoints: "25,18,12,8",
    sortOrder: 9
  },
  {
    code: "MG-11-D1",
    title: "INTEG-2: Full Arm Power-On Validation",
    description: "All joints verified — smooth sequential sweep, correct pot→joint mapping, no heat, no brown-out. Arm stands under its own weight. Mentor signs integration card. Integration bonus for zero rework.",
    category: "INTEGRATION",
    scoringType: "POSITIONAL",
    maxPoints: 35,
    positionalPoints: "35,26,18,10",
    sortOrder: 11
  },

  // ═══════════════════════════════════════════════════════════════
  // DAY 2 GOALS
  // ═══════════════════════════════════════════════════════════════
  
  // ADMIN - Day 2
  {
    code: "MG-0B",
    title: "Day 2 Health Check",
    description: "All joints pass overnight health check sweep. Mentor initialled. Confirms nothing was dislodged overnight.",
    category: "ADMIN",
    scoringType: "FIXED",
    maxPoints: 5,
    positionalPoints: null,
    sortOrder: 12
  },
  
  // SOFTWARE
  {
    code: "MG-11",
    title: "Hello World Upload",
    description: "\"Hello, Statera!\" prints in Serial Monitor + millis() incrementing. First team to show mentor wins. First Upload bonus available.",
    category: "SOFTWARE",
    scoringType: "POSITIONAL",
    maxPoints: 10,
    positionalPoints: "10,7,5,3",
    sortOrder: 13
  },
  {
    code: "MG-12",
    title: "Variables & Data Types",
    description: "Declare + print 3 typed variables correctly (int, float, bool). Mentor checks for const pin declarations.",
    category: "SOFTWARE",
    scoringType: "POSITIONAL",
    maxPoints: 8,
    positionalPoints: "8,6,4,2",
    sortOrder: 14
  },
  {
    code: "MG-13",
    title: "Conditionals & Loops",
    description: "Working if/else + loop sketch uploaded. Mentor verifies output in Serial Monitor. Demonstrates correct use of conditionals and iteration.",
    category: "SOFTWARE",
    scoringType: "POSITIONAL",
    maxPoints: 10,
    positionalPoints: "10,7,5,2",
    sortOrder: 15
  },
  {
    code: "MG-14",
    title: "Functions + analogRead",
    description: "readPot() function defined + called. Noise visible in Serial Monitor when pot held still. Team documents the noise range observed.",
    category: "SOFTWARE",
    scoringType: "POSITIONAL",
    maxPoints: 8,
    positionalPoints: "8,6,4,2",
    sortOrder: 16
  },
  {
    code: "MG-15",
    title: "Filter + Map Pipeline",
    description: "Filtered angle printed to Serial (stable ±2° when pot is still). LED blinks at pot-controlled rate. Mentor confirms noise is gone vs MG-14 reading. First Upload bonus available.",
    category: "SOFTWARE",
    scoringType: "POSITIONAL",
    maxPoints: 12,
    positionalPoints: "12,9,6,3",
    sortOrder: 17
  },
  {
    code: "MG-16",
    title: "Single Servo Code",
    description: "Shoulder joint controlled smoothly by pot. Full range, correct direction, no binding. Mentor signs single-servo code card. First Upload bonus available.",
    category: "SOFTWARE",
    scoringType: "POSITIONAL",
    maxPoints: 20,
    positionalPoints: "20,15,10,5",
    sortOrder: 18
  },
  
  // INTEGRATION - Day 2
  {
    code: "MG-17",
    title: "INTEG-3: Full Arm + Twin Integration",
    description: "All joints respond to correct pots. Physical twin mirrors primary. No mechanical limits breached. Load test passed. Mentor signs 3-part integration card. Integration bonus (no rework) → +15 extra.",
    category: "INTEGRATION",
    scoringType: "POSITIONAL",
    maxPoints: 40,
    positionalPoints: "40,30,22,12",
    sortOrder: 19
  },
  
  // ADVANCED SOFTWARE
  {
    code: "MG-18",
    title: "Kinematics Implementation",
    description: "Arm reaches given 2-DOF IK target within 2cm. Team documents their calculation steps. Mentor verifies both the code and the maths.",
    category: "SOFTWARE",
    scoringType: "POSITIONAL",
    maxPoints: 25,
    positionalPoints: "25,18,12,5",
    sortOrder: 20
  },
  {
    code: "MG-19",
    title: "AI/OpenCV Integration",
    description: "Arm tracks a coloured object in webcam feed. Peer-voted best tracking demo wins bonus. First working demo bonus available.",
    category: "SOFTWARE",
    scoringType: "POSITIONAL",
    maxPoints: 40,
    positionalPoints: "40,30,22,15",
    sortOrder: 21
  },
  {
    code: "MG-20",
    title: "Challenge Round Demo",
    description: "Most impressive / functional demo — mentor panel votes. Options: Pick-and-place, Gesture control, Teleoperation, or Improved IK. +5 for complete written documentation.",
    category: "SOFTWARE",
    scoringType: "POSITIONAL",
    maxPoints: 20,
    positionalPoints: "20,12,8",
    sortOrder: 22
  }
];

async function main() {
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

  try {
    console.log("🎯 Seeding Statera goals...\n");

    for (const goal of GOALS) {
      // Check if goal already exists
      const existing = await pool.query(
        `SELECT id FROM statera_goals WHERE code = $1`,
        [goal.code]
      );

      if (existing.rows.length > 0) {
        // Update existing
        await pool.query(
          `UPDATE statera_goals SET 
            title = $2, 
            description = $3, 
            category = $4, 
            "scoringType" = $5, 
            "maxPoints" = $6, 
            "positionalPoints" = $7, 
            "sortOrder" = $8,
            "updatedAt" = NOW()
          WHERE code = $1`,
          [
            goal.code,
            goal.title,
            goal.description,
            goal.category,
            goal.scoringType,
            goal.maxPoints,
            goal.positionalPoints,
            goal.sortOrder
          ]
        );
        console.log(`✏️  Updated: ${goal.code} — ${goal.title}`);
      } else {
        // Insert new
        await pool.query(
          `INSERT INTO statera_goals 
            (id, code, title, description, category, "scoringType", "maxPoints", "positionalPoints", "sortOrder", "isActive", "createdAt", "updatedAt")
          VALUES 
            (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8, true, NOW(), NOW())`,
          [
            goal.code,
            goal.title,
            goal.description,
            goal.category,
            goal.scoringType,
            goal.maxPoints,
            goal.positionalPoints,
            goal.sortOrder
          ]
        );
        console.log(`✅ Created: ${goal.code} — ${goal.title}`);
      }
    }

    // Summary
    const count = await pool.query(`SELECT COUNT(*) FROM statera_goals`);
    console.log(`\n🎉 Done! Total goals in database: ${count.rows[0].count}`);
    
    // Print category breakdown
    const breakdown = await pool.query(`
      SELECT category, COUNT(*) as count, SUM("maxPoints") as total_points 
      FROM statera_goals 
      WHERE "isActive" = true 
      GROUP BY category 
      ORDER BY category
    `);
    console.log("\n📊 Category Breakdown:");
    breakdown.rows.forEach(row => {
      console.log(`   ${row.category}: ${row.count} goals, ${row.total_points} max pts`);
    });

    const totalPoints = await pool.query(`SELECT SUM("maxPoints") as total FROM statera_goals WHERE "isActive" = true`);
    console.log(`\n🏆 Total possible points: ${totalPoints.rows[0].total}`);

  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    await pool.end();
  }
}

main();
