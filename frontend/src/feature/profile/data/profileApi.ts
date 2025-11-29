import { ref, set, get } from "firebase/database";
import { db } from "../../../core/firebase/config";
import type { CraftsmanInfo, ProfileInfo } from "./datasource/ProfileDtos";

const UPLOAD_ENDPOINT = import.meta.env.PROD
  ? import.meta.env.VITE_UPLOAD_ENDPOINT_PROD
  : import.meta.env.VITE_UPLOAD_ENDPOINT_TEST;

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== "string") {
        reject(new Error("Failed to convert file to base64"));
        return;
      }
      const base64 = result.includes(",") ? result.split(",")[1] : result;
      resolve(base64);
    };
    reader.onerror = () => {
      reject(reader.error ?? new Error("Failed to read file"));
    };
    reader.readAsDataURL(file);
  });
};

export const uploadProofFile = async (file: File): Promise<string> => {
  const fileData = await fileToBase64(file);

  const response = await fetch(UPLOAD_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      file_data: fileData,
      file_name: file.name,
    }),
  });

  if (!response.ok) {
    throw new Error(response.statusText);
  }

  const data = await response.json();
  const uploadedPath = data?.url ?? data?.path ?? data?.file_url;

  if (!uploadedPath) {
    throw new Error("Upload response missing image path");
  }

  return uploadedPath;
};

export const fetchUserProfile = async (
  userId: string
): Promise<ProfileInfo | null> => {
  const userRef = ref(db, `users/${userId}`);
  const snapshot = await get(userRef);
  return snapshot.exists() ? (snapshot.val() as ProfileInfo) : null;
};

export const fetchCraftsmanProfile = async (
  userId: string
): Promise<CraftsmanInfo | null> => {
  const craftsmanRef = ref(db, `craftsman_requests/${userId}`);
  const snapshot = await get(craftsmanRef);
  return snapshot.exists() ? (snapshot.val() as CraftsmanInfo) : null;
};

export const saveUserProfile = async (
  userId: string,
  profile: ProfileInfo | null
) => {
  await set(ref(db, `users/${userId}`), profile);
};

export const saveCraftsmanProfile = async (
  userId: string,
  craftsman: CraftsmanInfo
) => {
  await set(ref(db, `craftsman_requests/${userId}`), craftsman);
};
