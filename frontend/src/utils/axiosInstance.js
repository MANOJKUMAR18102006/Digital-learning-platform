import axios from "axios";
import { BASE_URL } from "./apiPaths";

console.log("BASE_URL:", import.meta.env.VITE_API_BASE_URL);

const axiosInstance = axios.create({
    baseURL: BASE_URL,
    timeout: 30000,
    headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
    },
});

// Request Interceptor
axiosInstance.interceptors.request.use(
    (config) => {
        const accessToken = localStorage.getItem("token");
        if (accessToken) {
            config.headers.Authorization = `Bearer ${accessToken}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response Interceptor
axiosInstance.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        if (error.response) {
            const data = error.response.data;
            if (data && typeof data === "object" && !Array.isArray(data)) {
                const getMessage = (value) => {
                    if (typeof value === "string") return value;
                    if (value && typeof value === "object") {
                        if (typeof value.message === "string") return value.message;
                        if (typeof value.error === "string") return value.error;
                    }
                    return undefined;
                };

                error.response.data = {
                    ...data,
                    ...(data.error && typeof data.error === "object"
                        ? { error: getMessage(data.error) || "Request failed" }
                        : {}),
                    ...(data.message && typeof data.message === "object"
                        ? { message: getMessage(data.message) || "Request failed" }
                        : {}),
                };
            }

            if (error.response.status === 500) {
                console.error("Server error. Please try again later.");
            } else if (error.code === "ECONNABORTED") {
                console.error("Request timeout. Please try again.");
            }
        }
        return Promise.reject(error);
    }
);

export default axiosInstance;