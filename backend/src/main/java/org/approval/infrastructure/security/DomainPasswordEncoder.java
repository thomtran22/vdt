package org.approval.infrastructure.security;

import org.approval.domain.security.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DomainPasswordEncoder implements PasswordEncoder {

    private final org.springframework.security.crypto.password.PasswordEncoder springEncoder;

    public DomainPasswordEncoder(org.springframework.security.crypto.password.PasswordEncoder springEncoder) {
        this.springEncoder = springEncoder;
    }

    @Override
    public String encode(CharSequence rawPassword) {
        return springEncoder.encode(rawPassword);
    }

    @Override
    public boolean matches(CharSequence rawPassword, String encodedPassword) {
        return springEncoder.matches(rawPassword, encodedPassword);
    }
}
