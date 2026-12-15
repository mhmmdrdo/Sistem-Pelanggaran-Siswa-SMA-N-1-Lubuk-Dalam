"use client";
import { preview } from "@/lib/preview";
import { useEffect } from "react";
import { useApp } from "@/lib/store";

const ROLE_KEY = preview ? "sipes_preview_role" : "siswa_pelanggaran_role";

export function usePersistence() {
  const { state, dispatch } = useApp();

  // Load from localStorage on mount
  useEffect(() => {
    try {
      // Load user role
      const savedRole = localStorage.getItem(ROLE_KEY);
      if (savedRole) {
        dispatch({
          type: "SET_ROLE",
          payload: savedRole as "Administrator" | "User",
        });
      }
    } catch (e) {
      console.error("Failed to load from localStorage", e);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Save user role to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(ROLE_KEY, state.userRole);
    } catch (e) {
      console.error("Failed to save user role to localStorage", e);
    }
  }, [state.userRole]);
}
