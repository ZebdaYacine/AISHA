import type { CraftsmanInfo, ProfileInfo } from "../../data/datasource/ProfileDtos";

export interface ProfileRepository {
  fetchUserProfile(userId: string): Promise<ProfileInfo | null>;
  fetchCraftsmanProfile(userId: string): Promise<CraftsmanInfo | null>;
  saveUserProfile(userId: string, profile: ProfileInfo | null): Promise<void>;
  saveCraftsmanProfile(
    userId: string,
    craftsman: CraftsmanInfo
  ): Promise<void>;
  uploadProofFile(file: File): Promise<string>;
}
