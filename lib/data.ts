import { existsSync } from "node:fs";
import path from "node:path";
export const profile = {
  name: "Lakshmi Tarun Palivela",
  email: "lakshmitaruntarun@gmail.com",
  phone: "+91 6303474889",
  showPhone: true,
  available: true,
  github: "https://github.com/lakshmitarun",
  linkedin: "https://www.linkedin.com/in/lakshmi-tarun-palivela-010582292",
  leetcode: "https://leetcode.com/u/P_lakshmi_tarun/",
};
export const resumePath = "/resume/Lakshmi_Tarun_Palivela_Resume.pdf";
export const hasResume = existsSync(
  path.join(process.cwd(), "public", resumePath),
);
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
export const skills: Record<string, string[]> = {
  Languages: ["JavaScript", "TypeScript", "Python"],
  Frontend: [
    "HTML",
    "CSS",
    "React.js",
    "Next.js",
    "Tailwind CSS",
    "shadcn/ui",
  ],
  Backend: ["Node.js", "Express.js", "Flask", "RESTful APIs"],
  Databases: ["MongoDB", "PostgreSQL", "Supabase"],
  Security: ["JWT", "bcrypt", "Supabase Auth", "RBAC", "RLS"],
  "Developer tools": ["Git", "GitHub", "Vercel", "Groq API"],
  "Core concepts": [
    "Data Structures & Algorithms",
    "CRUD Operations",
    "API Integration",
  ],
};
export const projects = [
  {
    slug: "travelsensei",
    name: "TravelSensei",
    category: "AI-POWERED TRAVEL PLATFORM",
    published: true,
    color: "cyan",
    screenshot: {
      src: "/images/travelsensei.png",
      width: 1915,
      height: 829,
      alt: "TravelSensei homepage with destination exploration and AI-crafted travel planning",
    },
    description:
      "From a spark of wanderlust to a day-by-day plan. A full-stack platform that brings destination discovery, AI recommendations, and trip management together.",
    stack: [
      "Next.js",
      "TypeScript",
      "Supabase",
      "PostgreSQL",
      "Groq AI",
      "Tailwind CSS",
      "Leaflet",
    ],
    demo: "https://travel-sensei.vercel.app/",
    features: [
      "Destination discovery and personalized recommendations",
      "AI-generated, day-wise itineraries and saved trips",
      "Interactive maps, transportation and hotel information",
      "Weather, attractions, restaurants, events and currency conversion",
      "Activity tracking and secure authentication",
    ],
    problem:
      "Planning a trip often means switching between disconnected tools for destinations, maps, accommodation, and daily activities.",
    solution:
      "Bring discovery, personalized recommendations, and saved itineraries into one cohesive planning experience.",
    architecture:
      "A Next.js and TypeScript interface connects to Supabase authentication and PostgreSQL persistence. Groq AI supports recommendations and itinerary generation; Leaflet provides interactive maps.",
    implementation: [
      [
        "Frontend implementation",
        "Responsive Tailwind CSS interfaces organize destination discovery, maps, and day-wise trip management.",
      ],
      [
        "Backend and AI integration",
        "Supabase provides application data and authentication. Groq AI powers personalized travel recommendations and generated itineraries.",
      ],
      [
        "Database and security",
        "PostgreSQL stores trip data with Row-Level Security. Email verification, password recovery, protected routes, and authenticated access support account security.",
      ],
      [
        "Testing and deployment",
        "The supplied brief identifies API testing, security audits, and production build validation as areas to highlight. Source code and historical test reports were not supplied, so those outcomes have not been independently verified. The live deployment is linked for exploration.",
      ],
    ],
  },
  {
    slug: "task-tracker",
    name: "Junior Developer Task Tracker",
    category: "FULL-STACK TASK MANAGEMENT",
    published: true,
    color: "violet",
    screenshot: {
      src: "/images/taskflow.png",
      width: 1911,
      height: 828,
      alt: "TaskFlow employee dashboard with task status, workload overview, and priority distribution",
    },
    description:
      "A clearer picture of work. A role-based task management application connecting employee assignments, progress tracking, and administrative workflows.",
    stack: [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "shadcn/ui",
      "Zustand",
      "MongoDB",
    ],
    demo: "https://taskflow-intelligent-task-managemen.vercel.app/login",
    features: [
      "Admin and Employee roles with role-based access control",
      "Task creation, assignment, priorities and deadlines",
      "Estimated hours, status tracking and overdue detection",
      "Workload analytics and employee management",
      "Approval workflows and activity logs",
    ],
    problem:
      "Managing assignments and deadlines becomes difficult when task ownership, employee workloads, and approval workflows are disconnected.",
    solution:
      "Provide a shared workflow with role-specific experiences for administrators and employees, keeping task progress and accountability visible.",
    architecture:
      "Next.js and TypeScript power the application interface. MongoDB persists application data, while Zustand manages client-side state. JWT authentication and bcrypt password hashing support secure account access.",
    implementation: [
      [
        "Authentication and authorization",
        "JWT authentication and bcrypt password hashing support account security. Role-Based Access Control separates Admin and Employee workflows.",
      ],
      [
        "Admin and Employee workflows",
        "Administrators create and assign tasks, manage employees, and review work. Employees track assigned work, deadlines, priorities, and task status.",
      ],
      [
        "MongoDB and Zustand",
        "MongoDB stores application records. Zustand manages shared interface state across task management and dashboard experiences.",
      ],
      [
        "Dashboard functionality",
        "Workload analytics, overdue task detection, estimated working hours, approval workflows, and activity logs bring operational context into the dashboard.",
      ],
    ],
  },
  {
    slug: "studymate-ai",
    screenshot: null,
    name: "StudyMate AI",
    category: "IN DEVELOPMENT",
    published: false,
    color: "violet",
    description:
      "In development. Details will be published after testing and deployment.",
    stack: ["Next.js", "TypeScript", "Supabase", "PostgreSQL", "Groq AI"],
    demo: "",
    features: [],
    problem: "",
    solution: "",
    architecture: "",
    implementation: [],
  },
];
