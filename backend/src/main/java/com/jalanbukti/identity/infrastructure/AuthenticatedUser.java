package com.jalanbukti.identity.infrastructure;

import com.jalanbukti.identity.domain.Role;
import java.util.UUID;

public record AuthenticatedUser(
        UUID id,
        String email,
        Role role
) {}