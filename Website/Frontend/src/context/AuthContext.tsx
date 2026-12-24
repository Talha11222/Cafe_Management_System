
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

export type UserRole = "Administrator" | "Staff";

export type AuthUser = {
  user_id: string;
  full_name: string;
  email: string;
  role: UserRole;
  is_active: boolean;
};

type AuthContextType = {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  registerStaff: (
    fullName: string,
    email: string,
    password: string
  ) => Promise<AuthUser>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(
    () => sessionStorage.getItem("cafe_access_token")
  );

  const [user, setUser] = useState<AuthUser | null>(() => {
    const savedUser = sessionStorage.getItem("cafe_user");

    if (!savedUser) return null;

    try {
      return JSON.parse(savedUser) as AuthUser;
    } catch {
      sessionStorage.removeItem("cafe_user");
      sessionStorage.removeItem("cafe_access_token");
      return null;
    }
  });

  const [loading, setLoading] = useState(
    () => Boolean(sessionStorage.getItem("cafe_access_token"))
  );

  // Validate the saved token when the application starts.
  useEffect(() => {
    const validateSession = async () => {
      const savedToken = sessionStorage.getItem("cafe_access_token");

      if (!savedToken) {
        setToken(null);
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/api/auth/me`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${savedToken}`,
          },
        });

        const data = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error("Session validation failed.");
        }

        const currentUser = (data?.user ?? data) as AuthUser;

        if (
          !currentUser?.user_id ||
          !currentUser?.role ||
          !currentUser?.is_active
        ) {
          throw new Error("Invalid user session.");
        }

        setToken(savedToken);
        setUser(currentUser);

        sessionStorage.setItem(
          "cafe_user",
          JSON.stringify(currentUser)
        );
      } catch {
        sessionStorage.removeItem("cafe_access_token");
        sessionStorage.removeItem("cafe_user");

        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    void validateSession();
  }, []);

  const login = async (
    email: string,
    password: string
  ): Promise<AuthUser> => {
    const response = await fetch(`${API_URL}/api/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: email.trim(),
        password,
      }),
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      throw new Error(
        typeof data?.detail === "string"
          ? data.detail
          : "Login failed. Please try again."
      );
    }

    const accessToken = data.access_token as string;
    const loggedInUser = data.user as AuthUser;

    if (!accessToken || !loggedInUser) {
      throw new Error("Invalid login response from server.");
    }

    if (!loggedInUser.is_active) {
      throw new Error("This account is inactive. Contact your administrator.");
    }

    sessionStorage.setItem("cafe_access_token", accessToken);
    sessionStorage.setItem(
      "cafe_user",
      JSON.stringify(loggedInUser)
    );

    setToken(accessToken);
    setUser(loggedInUser);

    return loggedInUser;
  };

  const registerStaff = async (
    fullName: string,
    email: string,
    password: string
  ): Promise<AuthUser> => {
    const response = await fetch(`${API_URL}/api/auth/register-staff`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        full_name: fullName.trim(),
        email: email.trim(),
        password,
      }),
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      throw new Error(
        typeof data?.detail === "string"
          ? data.detail
          : "Account creation failed. Please try again."
      );
    }

    const accessToken = data.access_token as string;
    const createdUser = data.user as AuthUser;

    if (!accessToken || !createdUser) {
      throw new Error("Invalid registration response from server.");
    }

    sessionStorage.setItem("cafe_access_token", accessToken);
    sessionStorage.setItem("cafe_user", JSON.stringify(createdUser));

    setToken(accessToken);
    setUser(createdUser);

    return createdUser;
  };

  const logout = () => {
    sessionStorage.removeItem("cafe_access_token");
    sessionStorage.removeItem("cafe_user");

    setToken(null);
    setUser(null);
    setLoading(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token && user),
        login,
        registerStaff,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside an AuthProvider."
    );
  }

  return context;
}
