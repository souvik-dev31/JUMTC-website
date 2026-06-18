import { ClerkProvider } from "@clerk/nextjs";

export default function EventSlugLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      {children}
    </ClerkProvider>
  );
}
