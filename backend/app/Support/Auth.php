<?php

function authJsonResponse(array $payload, int $statusCode): void
{
    http_response_code($statusCode);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

function getAuthenticatedUser(PDO $conn): ?array
{
    if (empty($_SESSION['user_id'])) {
        return null;
    }

    $stmt = $conn->prepare(
        "SELECT id, name, email, phone, role, address, created_at
         FROM users
         WHERE id = :id
         LIMIT 1"
    );
    $stmt->bindValue(':id', (int) $_SESSION['user_id'], PDO::PARAM_INT);
    $stmt->execute();

    $user = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$user) {
        unset($_SESSION['user_id']);
        return null;
    }

    return $user;
}

function requireAuthenticatedUser(PDO $conn): array
{
    $user = getAuthenticatedUser($conn);
    if (!$user) {
        authJsonResponse(['error' => 'Требуется авторизация'], 401);
    }

    return $user;
}

function requireAnyRole(PDO $conn, array $roles): array
{
    $user = requireAuthenticatedUser($conn);
    if (!in_array($user['role'], $roles, true)) {
        authJsonResponse(['error' => 'Недостаточно прав'], 403);
    }

    return $user;
}

function isPrivilegedUser(array $user): bool
{
    return in_array($user['role'], ['admin', 'manager'], true);
}
