"use client";

import React, { useState, useEffect } from "react";
import { CacheProvider } from "@emotion/react";
import createEmotionCache from "@/lib/createEmotionCache";
import { ThemeProvider } from "@emotion/react";
import { CssBaseline } from "@mui/material";
import theme from "@/lib/theme";

export default function Providers({ children } : { children: React.ReactNode }) {
    const [cache] = useState(() => createEmotionCache());
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    return (
        <CacheProvider value={cache}>
            <ThemeProvider theme={theme}>
                {mounted && <CssBaseline />}
                {children}
            </ThemeProvider>
        </CacheProvider>
    );
}