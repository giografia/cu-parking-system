import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { supabase } from "../lib/supabase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loginOpen, setLoginOpen] = useState(false);

  //session
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
      if (!data.session) setLoginOpen(true); //auto opens for guests
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      if (newSession) setLoginOpen(false); //logged in -> login modal closes
    });
    return () => subscription.unsubscribe();
  }, []);

  //role
  const userId = session?.user.id;
  useEffect(() => {
    if (!userId) return;
    let ignore = false;
    supabase
      .from("profiles")
      .select("id, role")
      .eq("id", userId)
      .single()
      .then(({ data }) => {
        if (!ignore) setProfile(data);
      });
    return () => {
      ignore = true;
    };
  }, [userId]);

  const user = session?.user ?? null;
  const role = user && profile?.id === user.id ? profile.role : null; //null while loading
  const isAdmin = role === "admin";

  //actions(return error or null)
  async function signIn(email, password) {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return error;
  }
  async function signUp(email, password) {
    const { error } = await supabase.auth.signUp({ email, password });
    return error;
  }
  async function signOut() {
    await supabase.auth.signOut();
  }
  //stable, so effects can depend on them
  const openLogin = useCallback(() => setLoginOpen(true), []);
  const closeLogin = useCallback(() => setLoginOpen(false), []);

  const value = {
    user,
    role,
    isAdmin,
    loading,
    signIn,
    signUp,
    signOut,
    loginOpen,
    openLogin,
    closeLogin,
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}
