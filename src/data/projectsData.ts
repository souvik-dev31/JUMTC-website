export interface Project {
    id: string;
    title: string;
    subtitle: string;
    description: string;
    status: "In Progress" | "Research Phase" | "Ongoing" | "Completed";
    focusAreas: string[];
    technologies: string[];
    image: string; // Placeholder or specific image
}

export const projects: Project[] = [

    {
        id: "irc-2026",
        title: "IRC 2026",
        subtitle: "Next-Gen Rover Challenge",
        description: "Engineering rugged rovers for challenging terrains. Focusing on high-clearance suspension, stereo camera perception, and ROS2+Nav2 stacks for autonomous SLAM.",
        status: "Ongoing",
        focusAreas: ["Rugged Mobility", "Autonomous Nav", "Sample Retrieval"],
        technologies: ["ROS2", "Nav2", "Stereo Vision", "Inverse Kinematics"],
        image: "/images/projects/rover.jpg", // Placeholder path
    },

    {
        id: "iroc-u",
        title: "IROC-U",
        subtitle: "Space-Grade Rover Systems",
        description: "Simulating arena-based space rover missions. Emphasis on end-to-end mission planning, thermal/power budgeting, and fault-tolerant communications under latency constraints.",
        status: "Completed",
        focusAreas: ["Space Robotics", "Systems Engineering", "Telemetry"],
        technologies: ["Power Budgeting", "Telemetry Links", "Systems Integration"],
        image: "/images/projects/space-rover.jpg", // Placeholder path
    }
];
