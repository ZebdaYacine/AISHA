import type { CraftsmanInfo, ProfileInfo } from "../../data/datasource/ProfileDtos";
import type { ProfileRepository } from "../repository/ProfileRepository";

export class ProfileUseCase {
  constructor(private readonly repo: ProfileRepository) {}

  fetchUserProfile(userId: string): Promise<ProfileInfo | null> {
    return this.repo.fetchUserProfile(userId);
  }

  fetchCraftsmanProfile(userId: string): Promise<CraftsmanInfo | null> {
    return this.repo.fetchCraftsmanProfile(userId);
  }

  saveUserProfile(userId: string, profile: ProfileInfo | null): Promise<void> {
    return this.repo.saveUserProfile(userId, profile);
  }

  saveCraftsmanProfile(
    userId: string,
    craftsman: CraftsmanInfo
  ): Promise<void> {
    return this.repo.saveCraftsmanProfile(userId, craftsman);
  }

  uploadProofFile(file: File): Promise<string> {
    return this.repo.uploadProofFile(file);
  }
}
