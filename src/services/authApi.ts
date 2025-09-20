import { apiClient, API_ENDPOINTS } from "./api";
import {
  User,
  LoginCredentials,
  RegisterData,
  AuthResponse,
} from "../types/auth";

interface ApiLoginResponse {
  token: string;
}

interface ApiUser {
  id: number;
  nome: string;
  email: string;
  tipo: "ADMIN" | "MEDICO" | "PACIENTE";
}

export const authApiService = {
  async signIn(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const { token } = await apiClient.post<ApiLoginResponse>(
        API_ENDPOINTS.LOGIN,
        {
          email: credentials.email,
          senha: credentials.password,
        }
      );
      apiClient.setToken(token);
      const user = await this.getCurrentUser();
      return { user, token };
    } catch {
      throw new Error("Email ou senha inválidos");
    }
  },

  async register(data: RegisterData): Promise<AuthResponse> {
    try {
      await apiClient.post<ApiUser>(API_ENDPOINTS.REGISTER, {
        nome: data.name,
        email: data.email,
        senha: data.password,
        tipo: "PACIENTE",
      });
      return this.signIn({ email: data.email, password: data.password });
    } catch {
      throw new Error("Erro ao criar conta. Verifique se o email já está em uso.");
    }
  },

  async getCurrentUser(): Promise<User> {
    try {
      const apiUser = await apiClient.get<ApiUser>(API_ENDPOINTS.CURRENT_USER);
      return this.mapApiUserToUser(apiUser);
    } catch {
      throw new Error("Erro ao carregar dados do usuário");
    }
  },

  async getAllDoctors(): Promise<User[]> {
    try {
      const doctors = await apiClient.get<ApiUser[]>(API_ENDPOINTS.DOCTORS);
      return doctors.map(this.mapApiUserToUser);
    } catch {
      throw new Error("Erro ao carregar médicos");
    }
  },

  async getDoctorsBySpecialty(specialty: string): Promise<User[]> {
    try {
      const doctors = await apiClient.get<ApiUser[]>(
        `${API_ENDPOINTS.DOCTORS}?especialidade=${encodeURIComponent(
          specialty
        )}`
      );
      return doctors.map(this.mapApiUserToUser);
    } catch {
      throw new Error("Erro ao carregar médicos da especialidade");
    }
  },

  async signOut(): Promise<void> {
    apiClient.setToken(null);
  },

  mapApiUserToUser(apiUser: ApiUser): User {
    const baseUser = {
      id: apiUser.id.toString(),
      name: apiUser.nome,
      email: apiUser.email,
      image: `https://randomuser.me/api/portraits/${
        apiUser.id % 2 === 0 ? "men" : "women"
      }/${(apiUser.id % 10) + 1}.jpg`,
    };

    switch (apiUser.tipo) {
      case "ADMIN":
        return { ...baseUser, role: "admin" };
      case "MEDICO":
        return {
          ...baseUser,
          role: "doctor",
          specialty: "Especialidade não informada",
        };
      case "PACIENTE":
        return { ...baseUser, role: "patient" };
      default:
        throw new Error(`Tipo de usuário inválido: ${apiUser.tipo}`);
    }
  },
};