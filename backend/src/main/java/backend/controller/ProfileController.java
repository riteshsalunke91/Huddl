package backend.controller;

import backend.dto.ProfileDtos.ChangePasswordRequest;
import backend.dto.ProfileDtos.ProfileResponse;
import backend.dto.ProfileDtos.UpdateProfileRequest;
import backend.service.ProfileService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/profile")
@CrossOrigin (origins ="/http://localhost:5173/")
public class ProfileController {

    private final ProfileService profileService;

    public ProfileController(ProfileService profileService) {
        this.profileService = profileService;
    }


    // =========================
    // Get Profile
    // =========================
    @GetMapping
    public ResponseEntity<ProfileResponse> getProfile() {

        return ResponseEntity.ok(
                profileService.getCurrentProfile()
        );
    }


    // =========================
    // Update Profile
    // =========================
    @PatchMapping
    public ResponseEntity<ProfileResponse> updateProfile(
            @Valid @RequestBody UpdateProfileRequest request
    ) {

        return ResponseEntity.ok(
                profileService.updateName(request)
        );
    }


    // =========================
    // Change Password
    // =========================
    @PatchMapping("/password")
    public ResponseEntity<ProfileResponse> changePassword(
            @Valid @RequestBody ChangePasswordRequest request
    ) {

        return ResponseEntity.ok(
                profileService.changePassword(request)
        );
    }
}