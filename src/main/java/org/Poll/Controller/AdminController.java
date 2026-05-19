package org.Poll.Controller;

import org.Poll.Model.AdminUsuario;
import org.Poll.Persistence.AdminUsuarioRepository;
import org.Poll.Security.SecurityUtils;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.NoSuchElementException;

@RestController
@RequestMapping("/admin")
public class AdminController {

    private final AdminUsuarioRepository adminRepository;

    public AdminController(AdminUsuarioRepository adminRepository) {
        this.adminRepository = adminRepository;
    }

    @GetMapping("/me")
    public AdminResponse me() {
        Long adminId = SecurityUtils.getAdminId();
        AdminUsuario admin = adminRepository.findById(adminId)
                .orElseThrow(() -> new NoSuchElementException("Admin no encontrado."));
        return new AdminResponse(admin.getId(), admin.getEmail(), admin.getNombre(), admin.getPlan().name());
    }

    public record AdminResponse(Long id, String email, String nombre, String plan) {}
}
