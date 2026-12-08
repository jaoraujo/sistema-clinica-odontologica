import { createContext, useContext, useState } from 'react';
import { fazerLogin } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [sessao, setSessao] = useState(() => {
        try {
            return JSON.parse(sessionStorage.getItem('lume-session')) || null;
        } catch {
            return null;
        }
    });

    async function login(email, senha) {
        const resultado = await fazerLogin({ email, senha });

        const novaSessao = {
            token: resultado.token,
            user: resultado.usuario,
        };

        sessionStorage.setItem('lume-session', JSON.stringify(novaSessao));
        setSessao(novaSessao);

        return resultado;
    }

    function logout() {
        sessionStorage.removeItem('lume-session');
        setSessao(null);
    }

    return (
        <AuthContext.Provider
            value={{
                user: sessao?.user || null,
                token: sessao?.token || null,
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
