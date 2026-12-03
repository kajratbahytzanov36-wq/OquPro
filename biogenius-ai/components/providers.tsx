"use client";
import { StoreProvider } from "@/lib/store";
import { Toaster } from "./toaster";
import { ConfirmProvider } from "./confirm";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <StoreProvider>
      <ConfirmProvider>
        {children}
        <Toaster />
      </ConfirmProvider>
    </StoreProvider>
  );
}
