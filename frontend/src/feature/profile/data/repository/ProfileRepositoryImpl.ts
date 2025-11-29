import type { CraftsmanInfo, ProfileInfo } from "../datasource/ProfileDtos";
import type { ProfileRepository } from "../../domain/repository/ProfileRepository";
import {
  fetchCraftsmanProfile,
  fetchUserProfile,
  saveCraftsmanProfile,
  saveUserProfile,
  uploadProofFile,
} from "../profileApi";

export class ProfileRepositoryImpl implements ProfileRepository {
  fetchUserProfile(userId: string): Promise<ProfileInfo | null> {
    return fetchUserProfile(userId);
  }

  fetchCraftsmanProfile(userId: string): Promise<CraftsmanInfo | null> {
    return fetchCraftsmanProfile(userId);
  }

  saveUserProfile(userId: string, profile: ProfileInfo | null): Promise<void> {
    return saveUserProfile(userId, profile);
  }

  saveCraftsmanProfile(
    userId: string,
    craftsman: CraftsmanInfo
  ): Promise<void> {
    return saveCraftsmanProfile(userId, craftsman);
  }

  uploadProofFile(file: File): Promise<string> {
    return uploadProofFile(file);
  }
}
