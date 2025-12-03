// src/lib/api.js
const BASE_URL = "http://127.0.0.1:8000/api"; // ajusta si cambias puerto/host

// ----------------- Helpers -----------------

function toAbsoluteMediaUrl(value) {
  if (!value) return null;
  if (value.startsWith("http://") || value.startsWith("https://")) return value;
  if (value.startsWith("/")) {
    // BASE_URL -> http://host:puerto/api  → quitamos "/api"
    const base = BASE_URL.replace(/\/api\/?$/, "");
    return base + value;
  }
  return value;
}

// Manejo genérico de respuestas (incluye 400 con JSON de errores)
async function handleResponse(res) {
  const contentType = res.headers.get("content-type") || "";
  let data = null;

  if (contentType.includes("application/json")) {
    try {
      data = await res.json();
    } catch {
      data = null;
    }
  }

  if (!res.ok) {
    const err = new Error(`HTTP ${res.status}`);
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data;
}

export function resolveImageUrl(path) {
  const url = toAbsoluteMediaUrl(path);
  return url || "/avatar-placeholder.png";
}

// ---------- Auth helpers (token en localStorage) ----------

function getAuthToken() {
  return localStorage.getItem("authToken");
}

function setAuthToken(token) {
  if (token) {
    localStorage.setItem("authToken", token);
  } else {
    localStorage.removeItem("authToken");
  }
}

function getAuthHeaders() {
  const token = getAuthToken();
  return token ? { Authorization: `Token ${token}` } : {};
}

export function isLoggedIn() {
  return !!getAuthToken();
}

// ======================= API EMPLEADOS =======================

// Lista con filtros
export async function listEmployees({
  status = "active",
  search = "",
  page = 1,
  position = "",
  hiredFrom = "",
  hiredTo = "",
  ordering = "-hired_at",
} = {}) {
  const qs = new URLSearchParams();

  if (status) qs.set("status", status);
  if (search) qs.set("search", search);
  if (page) qs.set("page", String(page));
  if (position) qs.set("position", position);
  if (hiredFrom) qs.set("hired_from", hiredFrom);
  if (hiredTo) qs.set("hired_to", hiredTo);
  if (ordering) qs.set("ordering", ordering);

  const res = await fetch(`${BASE_URL}/employees/?${qs.toString()}`, {
    headers: {
      ...getAuthHeaders(),
    },
  });
  return handleResponse(res);
}

// Detalle
export async function getEmployee(id) {
  const res = await fetch(`${BASE_URL}/employees/${id}/`, {
    headers: {
      ...getAuthHeaders(),
    },
  });
  if (res.status === 404) {
    // si no existe, devolvemos null para que el front no truene
    return null;
  }
  return handleResponse(res);
}

// Crear (con FormData)
export async function createEmployee(formData) {
  const res = await fetch(`${BASE_URL}/employees/`, {
    method: "POST",
    body: formData,
    headers: {
      ...getAuthHeaders(),
      // NO ponemos Content-Type para que el navegador ponga el boundary de multipart
    },
  });
  return handleResponse(res);
}

// Actualizar
export async function updateEmployee(id, formData) {
  const res = await fetch(`${BASE_URL}/employees/${id}/`, {
    method: "PUT",
    body: formData,
    headers: {
      ...getAuthHeaders(),
    },
  });
  return handleResponse(res);
}

// Dar de baja
export async function terminateEmployee(id, reason) {
  const res = await fetch(`${BASE_URL}/employees/${id}/terminate/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
    body: JSON.stringify({ reason }),
  });
  return handleResponse(res);
}

// 🔴 ELIMINAR empleado (borrado real)
export async function deleteEmployee(id) {
  const res = await fetch(`${BASE_URL}/employees/${id}/`, {
    method: "DELETE",
    headers: {
      ...getAuthHeaders(),
    },
  });

  if (res.status === 204) {
    // borrado correcto sin cuerpo
    return true;
  }

  return handleResponse(res); // lanzará error si !ok
}

// Exportar Excel (usa mismos filtros que la lista)
export function exportEmployees(status = null, filters = {}) {
  const qs = new URLSearchParams();

  if (status) qs.set("status", status);
  if (filters.search) qs.set("search", filters.search);
  if (filters.position) qs.set("position", filters.position);
  if (filters.hiredFrom) qs.set("hired_from", filters.hiredFrom);
  if (filters.hiredTo) qs.set("hired_to", filters.hiredTo);
  if (filters.ordering) qs.set("ordering", filters.ordering);

  const token = getAuthToken();
  const url = `${BASE_URL}/employees/export/?${qs.toString()}`;

  // Para descargas es más simple redirigir; si quieres pasar token:
  if (token) {
    // truquito: mandamos el token como query extra (si tu backend lo soporta)
    const u = new URL(url);
    u.searchParams.set("token", token);
    window.location.href = u.toString();
  } else {
    window.location.href = url;
  }
}

// ======================= API AUTH =======================

export async function login(username, password) {
  const res = await fetch(`${BASE_URL}/auth/login/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ username, password }),
  });

  const data = await handleResponse(res);

  if (data && data.token) {
    setAuthToken(data.token);
  }

  return data;
}

export function logout() {
  setAuthToken(null);
}
