import { useCallback, useEffect } from "react";
import { useAuth } from "../../../core/hooks/useAuth";
import {
  useCraftsContext,
  useProfileContext,
} from "../../../core/hooks/useProfile";
import type { CraftsmanInfo } from "../data/datasource/ProfileDtos";
import { useMemo } from "react";
import { ProfileUseCase } from "../domain/usecase/ProfileUseCase";
import { ProfileRepositoryImpl } from "../data/repository/ProfileRepositoryImpl";

export function useProfileViewModel() {
  const { user, isLoggedIn, loading } = useAuth();
  const { setProfileInfo, profileInfo } = useProfileContext();
  const { craftsmanInfo, setCraftsmanInfo } = useCraftsContext();
  const useCase = useMemo(
    () => new ProfileUseCase(new ProfileRepositoryImpl()),
    []
  );

  const fetchUserData = useCallback(async () => {
    if (!user) return;
    try {
      const userData = await useCase.fetchUserProfile(user.uid);
      if (!userData) {
        return;
      }
      const nameParts = user.displayName?.split(" ") || ["", ""];
      setProfileInfo({
        ...userData,
        firstName: nameParts[0] || userData.firstName || "",
        lastName: nameParts.slice(1).join(" ") || userData.lastName || "",
      });
      console.log("Fetched user data:", userData);
    } catch (error) {
      console.error("Error fetching user data:", error);
    }
  }, [setProfileInfo, useCase, user]);

  const fetchCraftsmanData = useCallback(async () => {
    if (!user) return;
    try {
      const craftsmanData = await useCase.fetchCraftsmanProfile(user.uid);
      if (craftsmanData) {
        setCraftsmanInfo(craftsmanData);
        console.log("Fetched craftsman data:", craftsmanData);
      }
    } catch (error) {
      console.error("Error fetching craftsman data:", error);
    }
  }, [setCraftsmanInfo, useCase, user]);

  useEffect(() => {
    fetchUserData();
    fetchCraftsmanData();
  }, [fetchUserData, fetchCraftsmanData]);

  const saveProfile = async (): Promise<{
    success: boolean;
    message: string;
  }> => {
    if (!user) return { success: false, message: "User not authenticated" };
    try {
      if (craftsmanInfo) {
        let proofValue: string | null = null;

        if (typeof craftsmanInfo.proof === "string") {
          proofValue = craftsmanInfo.proof;
        } else if (craftsmanInfo.proof instanceof File) {
          proofValue = await useCase.uploadProofFile(craftsmanInfo.proof);
        }

        console.log(craftsmanInfo.status);

        const updatedCraftsmanInfo: CraftsmanInfo = {
          ...craftsmanInfo,
          proof: proofValue ?? null,
          userId: user.uid,
          // status: craftsmanInfo.status,
          status: "pending",
        };
        await useCase.saveCraftsmanProfile(user.uid, updatedCraftsmanInfo);
        setCraftsmanInfo(updatedCraftsmanInfo);
      }
      await useCase.saveUserProfile(user.uid, profileInfo);
      await fetchUserData();
      await fetchCraftsmanData();
      return { success: true, message: "Profile updated successfully!" };
    } catch (error) {
      console.error("Error updating profile: ", error);
      return { success: false, message: "Failed to update profile." };
    }
  };

  return {
    user,
    isLoggedIn,
    loading,

    profileInfo,
    craftsmanInfo,
    setCraftsmanInfo,

    saveProfile,
  };
}
