package org.Poll.Security;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.Poll.Model.AdminUsuario;
import org.Poll.Persistence.AdminUsuarioRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;

@Component
public class OAuth2SuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    private final JwtService jwtService;
    private final AdminUsuarioRepository adminRepository;
    private final String frontendUrl;

    public OAuth2SuccessHandler(JwtService jwtService,
                                AdminUsuarioRepository adminRepository,
                                @Value("${app.frontend-url}") String frontendUrl) {
        this.jwtService = jwtService;
        this.adminRepository = adminRepository;
        this.frontendUrl = frontendUrl;
    }

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request,
                                        HttpServletResponse response,
                                        Authentication authentication) throws IOException {
        OAuth2User oAuth2User = (OAuth2User) authentication.getPrincipal();

        String email = oAuth2User.getAttribute("email");
        String nombre = oAuth2User.getAttribute("name");
        String googleId = oAuth2User.getAttribute("sub");

        AdminUsuario admin = adminRepository.findByGoogleId(googleId)
                .orElseGet(() -> adminRepository.findByEmail(email)
                        .map(existing -> {
                            existing.setGoogleId(googleId);
                            return adminRepository.save(existing);
                        })
                        .orElseGet(() -> adminRepository.save(new AdminUsuario(email, nombre, googleId))));

        String token = jwtService.generarToken(admin);
        getRedirectStrategy().sendRedirect(request, response, frontendUrl + "/auth?token=" + token);
    }
}
