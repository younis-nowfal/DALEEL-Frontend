import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Profile } from '../../../models/profile.model';
import { AuthService } from '../../../services/auth.service';
import { ProfileService } from '../../../services/profile.service';
import { resolveImageUrl } from '../../../shared/image-url';
import { HeaderComponent } from '../../../shared/components/header/header.component';
import { FooterComponent } from '../../../shared/components/footer/footer.component';

@Component({
  selector: 'app-profile-page',
  imports: [HeaderComponent, FooterComponent, FormsModule, RouterLink],
  templateUrl: './profile-page.component.html',
  styleUrl: './profile-page.component.css',
})
export class ProfilePageComponent implements OnInit {
  profile: Profile | null = null;
  firstName = '';
  lastName = '';
  phoneNumber = '';
  bio = '';

  isLoading = false;
  isSaving = false;
  isUploadingImage = false;
  errorMessage = '';
  successMessage = '';
  imageErrorMessage = '';
  selectedImageFile: File | null = null;
  selectedImagePreview = '';

  constructor(
    private _authService: AuthService,
    private _profileService: ProfileService,
  ) {}

  ngOnInit(): void {
    this._loadProfile();
  }

  getProfileImageUrl(): string {
    if (this.selectedImagePreview) {
      return this.selectedImagePreview;
    }
    const imageUrl = this.profile?.imageUrl ?? null;
    return resolveImageUrl(imageUrl, 'User');
  }

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files && input.files.length > 0 ? input.files[0] : null;
    this.imageErrorMessage = '';

    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      this.imageErrorMessage = 'نوع الصورة غير مدعوم. استخدم JPG أو PNG أو WEBP.';
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      this.imageErrorMessage = 'حجم الصورة كبير. الحد الأقصى 2MB.';
      return;
    }

    this.selectedImageFile = file;
    this.selectedImagePreview = URL.createObjectURL(file);
  }

  uploadImage(): void {
    const userId = this._authService.getCurrentUserId();
    if (!userId || !this.selectedImageFile || this.isUploadingImage) {
      if (!this.selectedImageFile) {
        this.imageErrorMessage = 'اختر صورة أولاً.';
      }
      return;
    }

    this.isUploadingImage = true;
    this.imageErrorMessage = '';
    this.successMessage = '';

    this._profileService
      .uploadProfileImage(userId, this.selectedImageFile)
      .pipe(
        finalize(() => {
          this.isUploadingImage = false;
        }),
      )
      .subscribe({
        next: () => {
          this.successMessage = 'تم تحديث الصورة الشخصية بنجاح.';
          this.selectedImageFile = null;
          this.selectedImagePreview = '';
          this._loadProfile();
        },
        error: () => {
          this.imageErrorMessage = 'تعذر رفع الصورة الشخصية.';
        },
      });
  }

  onSubmit(): void {
    const userId = this._authService.getCurrentUserId();
    if (!userId || this.isSaving) {
      return;
    }
    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';

    const request = {
      firstName: this.firstName,
      lastName: this.lastName,
      phoneNumber: this.phoneNumber,
      bio: this.bio,
    };

    this._profileService
      .updateProfile(userId, request)
      .pipe(
        finalize(() => {
          this.isSaving = false;
        }),
      )
      .subscribe({
        next: () => {
          this.successMessage = 'تم حفظ بيانات الملف الشخصي بنجاح.';
          this._loadProfile();
        },
        error: () => {
          this.errorMessage = 'تعذر حفظ بيانات الملف الشخصي.';
        },
      });
  }

  private _loadProfile(): void {
    const userId = this._authService.getCurrentUserId();
    if (!userId) {
      this.errorMessage = 'لم يتم العثور على بيانات المستخدم.';
      return;
    }
    this.isLoading = true;
    this._profileService
      .getProfileByUserId(userId)
      .pipe(
        finalize(() => {
          this.isLoading = false;
        }),
      )
      .subscribe({
        next: (response: Profile) => {
          this.profile = response ?? null;
          if (this.profile) {
            this.firstName = this.profile.firstName || '';
            this.lastName = this.profile.lastName || '';
            this.phoneNumber = this.profile.phoneNumber || '';
            this.bio = this.profile.bio || '';
            this._authService.setProfileImage(this.profile.imageUrl || null);
          }
        },
        error: () => {
          this.errorMessage = 'تعذر تحميل بيانات الملف الشخصي.';
        },
      });
  }
}
