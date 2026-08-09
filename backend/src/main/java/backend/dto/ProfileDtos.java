// package backend.dto;

// import backend.Model.enums.Role;

// public class ProfileDtos {

//     public record ProfileResponse(
//             Long id,
//             String name,
//             String email,
//             Role role,
//             String destination,
//             String managerName,
//             int leaveBalance
//     ) {
//     }


//     public record UpdateProfileRequest(
//             String name
//     ) {
//     }


//     public record ChangePasswordRequest(
//             String currentPassword,
//             String newPassword
//     ) {
//     }
// }


package backend.dto;

import backend.Model.enums.Role;

public class ProfileDtos {

    // =========================
    // Profile Response
    // =========================
    public record ProfileResponse(
            Long id,
            String name,
            String email,
            Role role,
            String destination,
            String managerName,
            int leaveBalance
    ) {
    }


    // =========================
    // Update Profile
    // =========================
    public record UpdateProfileRequest(
            String name
    ) {
    }


    // =========================
    // Change Password
    // =========================
    public record ChangePasswordRequest(
            String currentPassword,
            String newPassword
    ) {
    }
}