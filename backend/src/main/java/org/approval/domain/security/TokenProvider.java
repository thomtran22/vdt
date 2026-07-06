package org.approval.domain.security;

public interface TokenProvider {
    String generateToken(String username);
}
