package com.example.merchantportal.admin;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface ImpersonationSessionRepository extends JpaRepository<ImpersonationSession, UUID> {
}
