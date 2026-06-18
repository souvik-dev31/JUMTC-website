//& This is the blog card component used to display individual blog posts in a card format.
"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import Card from "@mui/material/Card";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Typography from "@mui/material/Typography";
import CardContent from "@mui/material/CardContent";
import PersonIcon from "@mui/icons-material/Person";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";

//? The BlogItem type defines the structure of a blog post object.
export type BlogItem = {
  id: string;
  title: string;
  excerpt: string;
  image: string;
  tag?: string;
  author?: string;
  date?: string;
  href?: string;
};

export default function BlogCard({ blog }: { blog: BlogItem }) {
  return (
    <Card
      component={Link}
      href={blog.href ?? "/blogs"}
      elevation={0}
      sx={{
        borderRadius: 2,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        minHeight: 420,
        background:
          "linear-gradient(180deg, rgba(255,255,255,0.005), rgba(255,255,255,0.004))",
        border: (theme) => `1px solid ${theme.palette.divider}`,
        textDecoration: "none",
        cursor: "pointer",
        transition: "transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease",
        "&:hover": {
          transform: "translateY(-4px)",
          borderColor: "primary.main",
          boxShadow: (theme) => `0 8px 32px ${theme.palette.primary.main}22`,
        },
      }}
    >
      {/* image / media */}
      <Box sx={{ position: "relative", width: "100%", height: 200 }}>
        <Image
          src={blog.image}
          alt={blog.title}
          fill
          style={{ objectFit: "cover" }}
          sizes="(min-width:1280px) 33vw, (min-width:768px) 50vw, 100vw"
          priority={false}
        />
      </Box>

      <CardContent sx={{ display: "flex", flexDirection: "column", gap: 2, flex: 1 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          {blog.tag && (
            <Chip
              label={blog.tag}
              size="small"
              sx={{
                background: "linear-gradient(90deg, #9b5cff, #b68cff)",
                color: "#fff",
                fontWeight: 600,
                px: 1.2,
                height: 26,
              }}
            />
          )}
        </Box>

        <Typography
          component="h3"
          variant="h6"
          sx={{
            fontWeight: 700,
            color: "text.primary",
            mt: 0.5,
            lineHeight: 1.15,
          }}
        >
          {blog.title}
        </Typography>

        <Typography variant="body2" color="text.secondary" sx={{ flex: 1 }}>
          {blog.excerpt}
        </Typography>

        <Box
          sx={{
            display: "flex",
            gap: 2,
            alignItems: "center",
            color: "text.secondary",
            fontSize: 13,
            mt: 1,
          }}
        >
          {blog.author && (
            <Box sx={{ display: "flex", gap: 0.5, alignItems: "center" }}>
              <PersonIcon sx={{ fontSize: 16, color: "text.secondary" }} />
              <span>{blog.author}</span>
            </Box>
          )}
          {blog.date && (
            <Box sx={{ display: "flex", gap: 0.5, alignItems: "center" }}>
              <CalendarTodayIcon sx={{ fontSize: 16, color: "text.secondary" }} />
              <span>{blog.date}</span>
            </Box>
          )}
        </Box>
      </CardContent>

      <Box sx={{ px: 2, pb: 2, display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 0.5, color: "primary.main", fontWeight: 700, fontSize: 14 }}>
          Read More <ArrowForwardIcon sx={{ fontSize: 16 }} />
        </Box>
    </Card>
  );
}