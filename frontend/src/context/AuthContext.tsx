import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import type { User, ChildProfile } from "../types";
import * as api from "../services/api";

interface AuthContextType {
  user: User | null;
  token: string | null;
  children: ChildProfile[];
  activeChild: ChildProfile | null;
  loading: boolean;
  loginUser: (email: string, password: string) => Promise<void>;
  registerUser: (email: string, password: string, name: string) => Promise<void>;
  logout: () => void;
  setActiveChild: (child: ChildProfile) => void;
  refreshChildren: () => Promise<void>;
  addChild: (data: { name: string; age: number; avatar: string; grade_level: string }) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children: childrenNodes }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem("token"));
  const [children, setChildren] = useState<ChildProfile[]>([]);
  const [activeChild, setActiveChild] = useState<ChildProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      api.getMe()
        .then((u) => {
          setUser(u);
          return api.getChildren();
        })
        .then((c) => {
          setChildren(c);
          const savedChildId = localStorage.getItem("activeChildId");
          if (savedChildId) {
            const found = c.find((ch) => ch.id === Number(savedChildId));
            if (found) setActiveChild(found);
            else if (c.length > 0) setActiveChild(c[0]);
          } else if (c.length > 0) {
            setActiveChild(c[0]);
          }
        })
        .catch(() => {
          localStorage.removeItem("token");
          setToken(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [token]);

  const loginUser = async (email: string, password: string) => {
    const res = await api.login(email, password);
    localStorage.setItem("token", res.access_token);
    setToken(res.access_token);
    setUser(res.user);
  };

  const registerUser = async (email: string, password: string, name: string) => {
    const res = await api.register(email, password, name);
    localStorage.setItem("token", res.access_token);
    setToken(res.access_token);
    setUser(res.user);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("activeChildId");
    setToken(null);
    setUser(null);
    setChildren([]);
    setActiveChild(null);
  };

  const handleSetActiveChild = (child: ChildProfile) => {
    setActiveChild(child);
    localStorage.setItem("activeChildId", String(child.id));
  };

  const refreshChildren = async () => {
    const c = await api.getChildren();
    setChildren(c);
    if (activeChild) {
      const updated = c.find((ch) => ch.id === activeChild.id);
      if (updated) setActiveChild(updated);
    }
  };

  const addChild = async (data: { name: string; age: number; avatar: string; grade_level: string }) => {
    const newChild = await api.createChild(data);
    setChildren((prev) => [...prev, newChild]);
    if (!activeChild) {
      handleSetActiveChild(newChild);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        children,
        activeChild,
        loading,
        loginUser,
        registerUser,
        logout,
        setActiveChild: handleSetActiveChild,
        refreshChildren,
        addChild,
      }}
    >
      {childrenNodes}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
