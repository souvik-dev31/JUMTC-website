// // src/app/api/members/route.ts
// import { NextResponse } from "next/server";
// import sequelize from "@/lib/sequelize";
// import Member from "@/models/member";
// import { UniqueConstraintError, UnknownConstraintError, ValidationError } from "sequelize";

// type MemberInput = {
//   name?: string;
//   email?: string;
//   phone?: string;
//   github?: string;
//   linkedin?: string;
//   role?: string;
//   batch?: string;
// }; 

// async function ensureModels() {
//   // init model if not already initialized
//   if (!("Member" in sequelize.models)) {
//     Member.initModel(sequelize);
//   }

//   // Optionally sync in development for quick iteration (not recommended for prod)
//   if (process.env.DB_SYNC === "true") {
//     await sequelize.sync({ alter: true }); // alter: true updates schema; dev-only
//   }
// }

// export async function POST(req: Request) {
//   try {
//     const body = (await req.json()) as MemberInput;

//     if (!body?.name || !body?.email) {
//       return NextResponse.json(
//         { error: "Missing required fields: name and email" },
//         { status: 400 }
//       );
//     }

//     // init models & optionally sync
//     await ensureModels();

//     // create member
//     const created = await Member.create({
//       member_id: crypto.randomUUID(),
//       name: body.name,
//       email: body.email.toLowerCase(),
//       phone: body.phone,
//       github: body.github ?? null,
//       linkedin: body.linkedin ?? null,
//       role: body.role,
//       batch: body.batch,
//     });

//     // return created member (select fields)
//     const result = {
//       member_id: created.member_id,
//       name: created.name,
//       email: created.email,
//       phone: created.phone,
//       github: created.github,
//       linkedin: created.linkedin,
//       role: created.role,
//       batch: created.batch,
//     };

//     return NextResponse.json({ member: result }, { status: 201 });
//   } catch (err) {
//     if (err instanceof UniqueConstraintError) {
//       return NextResponse.json(
//         { error: "Email already exists" },
//         { status: 409 }
//       );
//     }
//     if (err instanceof ValidationError) {
//       return NextResponse.json({ error: err.message }, { status: 400 });
//     }
//     console.error("Error in /api/members:", err);
//     return NextResponse.json(
//       { error: (err as Error).message ?? "Unknown error" },
//       { status: 500 }
//     );
//   }
// }


// src/app/api/members/route.ts

import { NextResponse } from "next/server";

const members = [
  {
    id: "m-001",
    name: "John Doe",
    email: "john@example.com",
    role: "Chairperson",
    batch: "2025",
  },
  {
    id: "m-002",
    name: "Sarah Lee",
    email: "sarah@example.com",
    role: "Hardware Lead",
    batch: "2026",
  },
];

// GET → return members list
export async function GET() {
  return NextResponse.json({ members });
}

// POST → store temporarily in memory
export async function POST(req: Request) {
  try {
    const data = await req.json();

    if (!data.name || !data.email) {
      return NextResponse.json(
        { error: "Name and Email are required" },
        { status: 400 }
      );
    }

    const newMember = {
      id: crypto.randomUUID(),
      ...data,
    };

    members.push(newMember); // temporary only

    return NextResponse.json(
      { message: "Member added (temporary storage)", member: newMember },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: "Invalid request" },
      { status: 500 }
    );
  }
}
