import { apiRequest } from "./client.js";

export const authApi = {
  login(correo, password) {
    const datos = JSON.stringify({ correo, password });
    return apiRequest("/auth/login", {
      method: "POST",
      body: datos,
    });
  },
};
