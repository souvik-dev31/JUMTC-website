// src/components/PastEvents.tsx
"use client";

import React from "react";
import Link from "next/link";
import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import Chip from "@mui/material/Chip";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import PeopleIcon from "@mui/icons-material/People";

export type PastEventItem = {
  id: string;
  title: string;
  date: string;
  slug?: string;
  attendees?: string;
  note?: string; // e.g., "Winner: Team Alpha"
};

const SAMPLE_PAST: PastEventItem[] = [
  { id: "line-follower", title: "Control Craft", date: "April, 2025", attendees: "50+ teams" },
  { id: "pcb-workshop", title: "Equilibrix", date: "April, 2025", attendees: "50+ attendees" },
  { id: "drone-flying", title: "Statera", date: "February, 2025", attendees: "130+ registrations" },
];

export default function PastEvents({ items }: { items?: PastEventItem[] }) {
  const events = items ?? SAMPLE_PAST;

  return (
    <Box component="section" sx={{ mt: 8 }}>
      <Typography variant="h5" sx={{ fontWeight: 800, mb: 3 }}>
        Past Events
      </Typography>

      {/* <Grid container spacing={3}>
        {events.map((ev) => (
          <Grid item xs={12} md={4} key={ev.id}>
            <Card
              elevation={0}
              sx={{
                borderRadius: 2,
                p: 2,
                background:
                  "linear-gradient(180deg, rgba(255,255,255,0.003), rgba(255,255,255,0.002))",
                border: (t) => `1px solid ${t.palette.divider}`,
                height: "100%",
              }}
            >
              <CardContent sx={{ p: 2 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
                  {ev.title}
                </Typography>

                <Box sx={{ display: "flex", gap: 2, alignItems: "center", color: "text.secondary", mb: 1 }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <CalendarTodayIcon sx={{ fontSize: 16, color: "text.secondary" }} />
                    <span>{ev.date}</span>
                  </Box>
                  {ev.attendees && (
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <PeopleIcon sx={{ fontSize: 16, color: "text.secondary" }} />
                      <span>{ev.attendees}</span>
                    </Box>
                  )}
                </Box>

                {ev.note && (
                  <Chip
                    label={ev.note}
                    size="small"
                    sx={{
                      mt: 1,
                      background: "linear-gradient(90deg,#9b5cff,#b68cff)",
                      color: "#fff",
                      fontWeight: 700,
                      height: 28,
                    }}
                  />
                )}
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid> */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {events.map((ev) => (
          <Link
            key={ev.id}
            href={ev.slug ? `/events/${ev.slug}` : "#"}
            className="h-full block no-underline"
            style={{ textDecoration: "none" }}
          >
            <Card
              elevation={0}
              sx={{
                borderRadius: 2,
                p: 2,
                background:
                  "linear-gradient(180deg, rgba(255,255,255,0.003), rgba(255,255,255,0.002))",
                border: (t) => `1px solid ${t.palette.divider}`,
                height: "100%",
                cursor: "pointer",
                transition: "border-color 0.2s",
                "&:hover": {
                  borderColor: "rgba(18,200,230,0.5)",
                },
              }}
            >
              <CardContent sx={{ p: 2 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
                  {ev.title}
                </Typography>

                <Box
                  sx={{
                    display: "flex",
                    gap: 2,
                    alignItems: "center",
                    color: "text.secondary",
                    mb: 1,
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <CalendarTodayIcon sx={{ fontSize: 16, color: "text.secondary" }} />
                    <span>{ev.date}</span>
                  </Box>

                  {ev.attendees && (
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <PeopleIcon sx={{ fontSize: 16, color: "text.secondary" }} />
                      <span>{ev.attendees}</span>
                    </Box>
                  )}
                </Box>

                {ev.note && (
                  <Chip
                    label={ev.note}
                    size="small"
                    sx={{
                      mt: 1,
                      background: "linear-gradient(90deg,#9b5cff,#b68cff)",
                      color: "#fff",
                      fontWeight: 700,
                      height: 28,
                    }}
                  />
                )}
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

    </Box>
  );
}