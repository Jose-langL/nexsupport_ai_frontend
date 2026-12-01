import { apiRequest } from "./client.js";

export const authApi = {
  registrationAreas() {
    return apiRequest("/auth/areas");
  },
  register({ nombre, correo, password, areaId }) {
    return apiRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify({ nombre, correo, password, areaId: Number(areaId) }),
    });
  },
  login(correo, password) {
    const datos = JSON.stringify({ correo, password });
    return apiRequest("/auth/login", {
      method: "POST",
      body: datos,
    });
  },
};
