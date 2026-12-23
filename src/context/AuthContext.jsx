import {
    createContext,
    useContext,
    useState
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {

    const [user, setUser] = useState(() => {
        try {
            const token = localStorage.getItem("token");

            if (!token) return null;

            return JSON.parse(
                localStorage.getItem("user")
            );
        } catch {
            return null;
        }
    });

    const login = async (email, password) => {

        const response = await api.post(
            "/auth/login",
            { email, password }
        );

        const { token, user } = response.data;

        localStorage.setItem("token", token);

        localStorage.setItem(
            "user",
            JSON.stringify(user)
        );

        setUser(user);

        return user;
    };

    const register = async (data) => {
        return api.post("/auth/register", data);
    };

    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                login,
                register,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}