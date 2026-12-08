package com.petclinic.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/** Swagger UI at http://localhost:8080/swagger-ui.html - click "Authorize" and paste the JWT. */
@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI petClinicOpenApi() {
        final String scheme = "bearerAuth";
        return new OpenAPI()
                .info(new Info()
                        .title("Pet Clinic Appointment System API")
                        .version("1.0.0")
                        .description("REST API for pet owners, veterinarians, receptionists and admins: "
                                + "pets, appointments, medical records, prescriptions, vaccinations and billing.")
                        .contact(new Contact().name("Krutika Danane").email("krutika@example.com")))
                .addSecurityItem(new SecurityRequirement().addList(scheme))
                .components(new Components().addSecuritySchemes(scheme,
                        new SecurityScheme().name(scheme).type(SecurityScheme.Type.HTTP)
                                .scheme("bearer").bearerFormat("JWT")));
    }
}
