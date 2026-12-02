import { apiRequest } from "./client.js";


export const authApi = {
  login: function (correo, password) {
    const body = JSON.stringify({ correo: correo, password: password });
    return apiRequest("/auth/login", { method: "POST", body: body });
  },
};
