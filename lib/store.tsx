"use client";
import React, { createContext, useContext, useReducer, ReactNode } from "react";
import type { Kelas, Siswa, JenisPelanggaran, Pelanggaran, UserRole } from "@/types";

interface AppState {
  dataKelas: Kelas[];
  dataSiswa: Siswa[];
  dataJenis: JenisPelanggaran[];
  dataPelanggaran: Pelanggaran[];
  userRole: UserRole;
}

type Action =
  | {type:"LOAD";payload:Omit<AppState,"userRole">}
  | { type: "SET_KELAS"; payload: Kelas[] }
  | { type: "ADD_KELAS"; payload: Kelas }
  | { type: "UPDATE_KELAS"; payload: Kelas }
  | { type: "DELETE_KELAS"; payload: string }
  | { type: "SET_SISWA"; payload: Siswa[] }
  | { type: "ADD_SISWA"; payload: Siswa }
  | { type: "UPDATE_SISWA"; payload: Siswa }
  | { type: "DELETE_SISWA"; payload: string }
  | { type: "SET_JENIS"; payload: JenisPelanggaran[] }
  | { type: "ADD_JENIS"; payload: JenisPelanggaran }
  | { type: "UPDATE_JENIS"; payload: JenisPelanggaran }
  | { type: "DELETE_JENIS"; payload: string }
  | { type: "SET_PELANGGARAN"; payload: Pelanggaran[] }
  | { type: "ADD_PELANGGARAN"; payload: Pelanggaran }
  | { type: "UPDATE_PELANGGARAN"; payload: Pelanggaran }
  | { type: "DELETE_PELANGGARAN"; payload: string }
  | { type: "SET_ROLE"; payload: UserRole };

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "LOAD": return {...state,...action.payload};
    case "SET_KELAS": return { ...state, dataKelas: action.payload };
    case "ADD_KELAS": return { ...state, dataKelas: [...state.dataKelas, action.payload] };
    case "UPDATE_KELAS": return { ...state, dataKelas: state.dataKelas.map(k => k.id === action.payload.id ? action.payload : k) };
    case "DELETE_KELAS": return { ...state, dataKelas: state.dataKelas.filter(k => k.id !== action.payload) };

    case "SET_SISWA": return { ...state, dataSiswa: action.payload };
    case "ADD_SISWA": return { ...state, dataSiswa: [...state.dataSiswa, action.payload] };
    case "UPDATE_SISWA": return { ...state, dataSiswa: state.dataSiswa.map(s => s.id === action.payload.id ? action.payload : s) };
    case "DELETE_SISWA": return { ...state, dataSiswa: state.dataSiswa.filter(s => s.id !== action.payload) };

    case "SET_JENIS": return { ...state, dataJenis: action.payload };
    case "ADD_JENIS": return { ...state, dataJenis: [...state.dataJenis, action.payload] };
    case "UPDATE_JENIS": return { ...state, dataJenis: state.dataJenis.map(j => j.id === action.payload.id ? action.payload : j) };
    case "DELETE_JENIS": return { ...state, dataJenis: state.dataJenis.filter(j => j.id !== action.payload) };

    case "SET_PELANGGARAN": return { ...state, dataPelanggaran: action.payload };
    case "ADD_PELANGGARAN": return { ...state, dataPelanggaran: [...state.dataPelanggaran, action.payload] };
    case "UPDATE_PELANGGARAN": return { ...state, dataPelanggaran: state.dataPelanggaran.map(p => p.id === action.payload.id ? action.payload : p) };
    case "DELETE_PELANGGARAN": return { ...state, dataPelanggaran: state.dataPelanggaran.filter(p => p.id !== action.payload) };

    case "SET_ROLE": return { ...state, userRole: action.payload };
    default: return state;
  }
}

const getInitialState = (): AppState => {
  return {
    dataKelas: [],
    dataSiswa: [],
    dataJenis: [],
    dataPelanggaran: [],
    userRole: "User",
  };
};

const AppContext = createContext<{ state: AppState; dispatch: React.Dispatch<Action> } | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, getInitialState());

  return <AppContext.Provider value={{ state, dispatch }}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
