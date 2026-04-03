<?php

$allowedOrigins = [
    'http://localhost:3000',
    'http://127.0.0.1:3000',
];
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';

if (in_array($origin, $allowedOrigins, true)) {
    header("Access-Control-Allow-Origin: $origin");
    header('Access-Control-Allow-Credentials: true');
}

header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json; charset=utf-8');

session_start();

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once __DIR__ . '/../app/Services/Database.php';
require_once __DIR__ . '/../app/Controllers/ProductController.php';
require_once __DIR__ . '/../app/Controllers/CategoryController.php';
require_once __DIR__ . '/../app/Controllers/AuthController.php';
require_once __DIR__ . '/../app/Controllers/OrderController.php';
require_once __DIR__ . '/../app/Controllers/UserController.php';
require_once __DIR__ . '/../app/Support/Auth.php';

$db = new Database();
$conn = $db->connect();

$method = $_SERVER['REQUEST_METHOD'];
$resource = $_GET['resource'] ?? null;
$id = isset($_GET['id']) ? intval($_GET['id']) : null;

try {
    if ($resource === 'products') {
        $ctrl = new ProductController($conn);
        if ($method === 'GET') {
            if ($id) {
                $ctrl->show($id);
                exit;
            }
            $ctrl->index();
            exit;
        }

        if ($method === 'POST') {
            $action = $_GET['action'] ?? 'store';
            if ($action === 'update' && $id) {
                requireAnyRole($conn, ['admin', 'manager']);
                $ctrl->update($id);
                exit;
            }

            requireAnyRole($conn, ['admin', 'manager']);
            $ctrl->store();
            exit;
        }

        if ($method === 'PUT' && $id) {
            requireAnyRole($conn, ['admin', 'manager']);
            $ctrl->update($id);
            exit;
        }

        if ($method === 'DELETE' && $id) {
            requireAnyRole($conn, ['admin']);
            $ctrl->delete($id);
            exit;
        }
    }

    if ($resource === 'categories') {
        $ctrl = new CategoryController($conn);
        if ($method === 'GET') {
            $ctrl->index();
            exit;
        }

        if ($method === 'POST') {
            requireAnyRole($conn, ['admin', 'manager']);
            $ctrl->store();
            exit;
        }

        if ($method === 'PUT' && $id) {
            requireAnyRole($conn, ['admin', 'manager']);
            $ctrl->update($id);
            exit;
        }

        if ($method === 'DELETE' && $id) {
            requireAnyRole($conn, ['admin']);
            $ctrl->delete($id);
            exit;
        }
    }

    if ($resource === 'auth') {
        $ctrl = new AuthController($conn);
        if ($method === 'GET') {
            $action = $_GET['action'] ?? 'me';
            if ($action === 'me') {
                $ctrl->me();
                exit;
            }
        }

        if ($method === 'POST') {
            $action = $_GET['action'] ?? 'login';
            if ($action === 'register') {
                $ctrl->register();
            } elseif ($action === 'logout') {
                $ctrl->logout();
            } else {
                $ctrl->login();
            }
            exit;
        }

        if ($method === 'PUT') {
            $action = $_GET['action'] ?? null;
            if ($action === 'profile') {
                $ctrl->updateProfile();
                exit;
            }
        }
    }

    if ($resource === 'orders') {
        $ctrl = new OrderController($conn);
        if ($method === 'GET') {
            if ($id) {
                $ctrl->show($id);
                exit;
            }
            $ctrl->index();
            exit;
        }

        if ($method === 'POST') {
            $ctrl->create();
            exit;
        }

        if ($method === 'PUT' && $id) {
            requireAnyRole($conn, ['admin', 'manager']);
            $ctrl->update($id);
            exit;
        }

        if ($method === 'DELETE' && $id) {
            requireAnyRole($conn, ['admin']);
            $ctrl->delete($id);
            exit;
        }
    }

    if ($resource === 'users') {
        requireAnyRole($conn, ['admin']);
        $ctrl = new UserController($conn);
        if ($method === 'GET') {
            if ($id) {
                $ctrl->show($id);
                exit;
            }
            $ctrl->index();
            exit;
        }

        if ($method === 'PUT' && $id) {
            $ctrl->update($id);
            exit;
        }

        if ($method === 'DELETE' && $id) {
            $ctrl->delete($id);
            exit;
        }
    }

    http_response_code(404);
    echo json_encode(['error' => 'Ресурс не найден'], JSON_UNESCAPED_UNICODE);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Ошибка сервера'], JSON_UNESCAPED_UNICODE);
}
