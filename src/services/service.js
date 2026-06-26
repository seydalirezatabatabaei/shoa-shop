import { getStorage } from "../utils/storage.js";
// import { STORAGE_KEYS } from "../constants/storageKeys.js";

const BASE_URL = "http://127.0.0.1:3000"; 

const request = async (endpoint, options = {}) => {
  const config = {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  };

  const response = await fetch(`${BASE_URL}${endpoint}`, config);

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return response.json();
};

export const get = (endpoint) => {
  return request(endpoint);
};

export const post = (endpoint, data) => {
  return request(endpoint, {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const put = (endpoint, data) => {
  return request(endpoint, {
    method: "PUT",
    body: JSON.stringify(data),
  });
};

export const remove = (endpoint) => {
  return request(endpoint, {
    method: "DELETE",
  });
};
