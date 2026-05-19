package org.Poll.Security;

import org.springframework.security.core.context.SecurityContextHolder;

public final class SecurityUtils {

    private SecurityUtils() {}

    public static Long getAdminId() {
        return (Long) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
    }
}
