import { apiRequest } from "@/lib/api/client";

export type ContactMessagePayload = {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
};

export type ContactMessage = ContactMessagePayload & {
  _id: string;
  phone: string;
  status: "new" | "read";
  createdAt?: string;
  updatedAt?: string;
};

// Submit a contact message
export const submitContactMessage = async (
  payload: ContactMessagePayload,
): Promise<ContactMessage> => {
  return apiRequest<ContactMessage>(
    "/contact-messages",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    },
    "Something went wrong. Please try again.",
  );
};
