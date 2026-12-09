package com.jalanbukti.identity.api;

import com.jalanbukti.identity.domain.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import java.util.UUID;

public final class AuthDtos {

    private AuthDtos() {}

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password
    ) {}

    public record UserResponse(
            UUID id,
            String name,
            String email,
            Role role,
            boolean simulated
    ) {}
}