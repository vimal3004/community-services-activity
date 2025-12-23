import { API_URL } from "./config";

export const getVolunteers = async () => {
  const response = await fetch(`${API_URL}/volunteers`);
  return await response.json();
};

export const addVolunteer = async (data: any) => {
  const response = await fetch(`${API_URL}/volunteers`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  return await response.json();
};
