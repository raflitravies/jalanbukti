package com.jalanbukti.identity.infrastructure;

import com.jalanbukti.shared.exception.BusinessException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class LoginRateLimiter {

    private static final int MAX_ATTEMPTS = 10;
    private static final Duration WINDOW = Duration.ofMinutes(1);
    private final ConcurrentHashMap<String, Deque<Instant>> attempts = new ConcurrentHashMap<>();

    public void checkAllowed(String key) {
        Instant now = Instant.now();
        Deque<Instant> timestamps = attempts.computeIfAbsent(key, k -> new ArrayDeque<>());

        synchronized (timestamps) {
            while (!timestamps.isEmpty() && Duration.between(timestamps.peekFirst(), now).compareTo(WINDOW) > 0) {
                timestamps.pollFirst();
            }
            if (timestamps.size() >= MAX_ATTEMPTS) {
                throw new BusinessException(
                        HttpStatus.TOO_MANY_REQUESTS,
                        "TOO_MANY_LOGIN_ATTEMPTS",
                        "Terlalu banyak percobaan login. Silakan coba lagi dalam 1 menit."
                );
            }
            timestamps.addLast(now);
        }
    }
}