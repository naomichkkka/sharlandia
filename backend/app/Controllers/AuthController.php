<?php

require_once __DIR__ . '/../Support/Auth.php';
require_once __DIR__ . '/../Models/User.php';

class AuthController
{
    private $conn;

    public function __construct($db)
    {
        $this->conn = $db;
    }

    public function login()
    {
        $input = json_decode(file_get_contents('php://input'), true);

        if (!$input || empty($input['email']) || empty($input['password'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Требуется email и пароль'], JSON_UNESCAPED_UNICODE);
            return;
        }

        $email = trim($input['email']);
        $password = $input['password'];

        try {
            $stmt = $this->conn->prepare("SELECT * FROM users WHERE email = :email LIMIT 1");
            $stmt->bindValue(':email', $email);
            $stmt->execute();
            $user = $stmt->fetch(PDO::FETCH_ASSOC);

            if (!$user || !password_verify($password, $user['password'])) {
                http_response_code(401);
                echo json_encode(['error' => 'Неверный email или пароль'], JSON_UNESCAPED_UNICODE);
                return;
            }

            session_regenerate_id(true);
            $_SESSION['user_id'] = (int) $user['id'];

            echo json_encode([
                'ok' => true,
                'user' => [
                    'id' => $user['id'],
                    'name' => $user['name'],
                    'email' => $user['email'],
                    'role' => $user['role'],
                    'phone' => $user['phone'],
                    'address' => $user['address'],
                ],
            ], JSON_UNESCAPED_UNICODE);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(['error' => 'Ошибка сервера'], JSON_UNESCAPED_UNICODE);
        }
    }

    public function register()
    {
        $input = json_decode(file_get_contents('php://input'), true);

        if (!$input || empty($input['email']) || empty($input['password']) || empty($input['name'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Требуется имя, email и пароль'], JSON_UNESCAPED_UNICODE);
            return;
        }

        $name = trim($input['name']);
        $email = trim($input['email']);
        $password = password_hash($input['password'], PASSWORD_DEFAULT);
        $phone = $input['phone'] ?? '';

        try {
            $stmt = $this->conn->prepare("SELECT id FROM users WHERE email = :email");
            $stmt->bindValue(':email', $email);
            $stmt->execute();

            if ($stmt->fetch()) {
                http_response_code(409);
                echo json_encode(['error' => 'Email уже занят'], JSON_UNESCAPED_UNICODE);
                return;
            }

            $stmt = $this->conn->prepare(
                "INSERT INTO users (name, email, phone, password, role) VALUES (:name, :email, :phone, :password, 'user')"
            );
            $stmt->bindValue(':name', $name);
            $stmt->bindValue(':email', $email);
            $stmt->bindValue(':phone', $phone);
            $stmt->bindValue(':password', $password);
            $stmt->execute();

            $userId = (int) $this->conn->lastInsertId();
            session_regenerate_id(true);
            $_SESSION['user_id'] = $userId;

            echo json_encode([
                'ok' => true,
                'user' => [
                    'id' => $userId,
                    'name' => $name,
                    'email' => $email,
                    'role' => 'user',
                    'phone' => $phone,
                    'address' => '',
                ],
            ], JSON_UNESCAPED_UNICODE);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(['error' => 'Ошибка при регистрации'], JSON_UNESCAPED_UNICODE);
        }
    }

    public function me()
    {
        $user = getAuthenticatedUser($this->conn);
        if (!$user) {
            http_response_code(401);
            echo json_encode(['error' => 'Требуется авторизация'], JSON_UNESCAPED_UNICODE);
            return;
        }

        echo json_encode([
            'ok' => true,
            'user' => $user,
        ], JSON_UNESCAPED_UNICODE);
    }

    public function logout()
    {
        $_SESSION = [];

        if (ini_get('session.use_cookies')) {
            $params = session_get_cookie_params();
            setcookie(
                session_name(),
                '',
                time() - 42000,
                $params['path'],
                $params['domain'],
                $params['secure'],
                $params['httponly']
            );
        }

        session_destroy();

        echo json_encode(['ok' => true], JSON_UNESCAPED_UNICODE);
    }

    public function updateProfile()
    {
        $currentUser = requireAuthenticatedUser($this->conn);
        $input = json_decode(file_get_contents('php://input'), true);

        if (!$input) {
            http_response_code(400);
            echo json_encode(['error' => 'Нет данных для обновления'], JSON_UNESCAPED_UNICODE);
            return;
        }

        $data = [];

        if (isset($input['name'])) {
            $name = trim($input['name']);
            if ($name === '') {
                http_response_code(400);
                echo json_encode(['error' => 'Имя не может быть пустым'], JSON_UNESCAPED_UNICODE);
                return;
            }
            $data['name'] = $name;
        }

        if (isset($input['phone'])) {
            $data['phone'] = trim($input['phone']);
        }

        if (isset($input['address'])) {
            $data['address'] = trim($input['address']);
        }

        if (empty($data)) {
            http_response_code(400);
            echo json_encode(['error' => 'Нет поддерживаемых полей для обновления'], JSON_UNESCAPED_UNICODE);
            return;
        }

        try {
            $userModel = new User($this->conn);
            $userModel->update((int) $currentUser['id'], $data);

            $updatedUser = getAuthenticatedUser($this->conn);
            echo json_encode([
                'ok' => true,
                'user' => $updatedUser,
            ], JSON_UNESCAPED_UNICODE);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(['error' => 'Не удалось обновить профиль'], JSON_UNESCAPED_UNICODE);
        }
    }
}
