<?php

require_once __DIR__ . '/../Models/Order.php';
require_once __DIR__ . '/../Support/Auth.php';

class OrderController
{
    private $conn;

    public function __construct($db)
    {
        $this->conn = $db;
    }

    public function index()
    {
        $user = requireAuthenticatedUser($this->conn);
        $requestedUserId = isset($_GET['user_id']) ? intval($_GET['user_id']) : null;
        $userId = isPrivilegedUser($user) ? $requestedUserId : (int) $user['id'];

        $order = new Order($this->conn);
        $data = $order->all($userId);
        echo json_encode($data, JSON_UNESCAPED_UNICODE);
    }

    public function show($id)
    {
        $user = requireAuthenticatedUser($this->conn);
        $order = new Order($this->conn);
        $data = $order->find($id);

        if (!$data) {
            http_response_code(404);
            echo json_encode(['error' => 'Order not found'], JSON_UNESCAPED_UNICODE);
            return;
        }

        if (!isPrivilegedUser($user) && (int) $data['user_id'] !== (int) $user['id']) {
            http_response_code(403);
            echo json_encode(['error' => 'Недостаточно прав'], JSON_UNESCAPED_UNICODE);
            return;
        }

        echo json_encode($data, JSON_UNESCAPED_UNICODE);
    }

    public function create()
    {
        $user = requireAuthenticatedUser($this->conn);
        $input = json_decode(file_get_contents('php://input'), true);

        if (!$input || empty($input['items'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Требуются товары'], JSON_UNESCAPED_UNICODE);
            return;
        }

        try {
            $order = new Order($this->conn);
            $orderId = $order->create([
                'user_id' => (int) $user['id'],
                'customer_name' => $input['customer_name'] ?? $user['name'],
                'customer_phone' => $input['customer_phone'] ?? ($user['phone'] ?? ''),
                'customer_email' => $input['customer_email'] ?? $user['email'],
                'delivery_address' => $input['delivery_address'] ?? ($user['address'] ?? ''),
                'delivery_method' => $input['delivery_method'] ?? null,
                'payment_method' => $input['payment_method'] ?? null,
                'notes' => $input['notes'] ?? '',
                'total' => $input['total'] ?? 0,
                'items' => $input['items'],
            ]);

            echo json_encode([
                'ok' => true,
                'order' => [
                    'id' => $orderId,
                    'status' => 'pending',
                    'total' => $input['total'] ?? 0,
                    'items' => $input['items'],
                ],
            ], JSON_UNESCAPED_UNICODE);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(['error' => 'Ошибка при создании заказа'], JSON_UNESCAPED_UNICODE);
        }
    }

    public function update($id)
    {
        $input = json_decode(file_get_contents('php://input'), true);

        if (!$input || empty($input['status'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Требуется статус'], JSON_UNESCAPED_UNICODE);
            return;
        }

        $order = new Order($this->conn);
        $order->updateStatus($id, $input['status']);

        echo json_encode(['ok' => true], JSON_UNESCAPED_UNICODE);
    }

    public function delete($id)
    {
        $order = new Order($this->conn);
        $order->delete($id);

        echo json_encode(['ok' => true], JSON_UNESCAPED_UNICODE);
    }
}
