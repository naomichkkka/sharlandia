<?php

require_once __DIR__ . '/../Models/Category.php';

class CategoryController
{
    private $conn;

    public function __construct($db)
    {
        $this->conn = $db;
    }

    public function index()
    {
        $category = new Category($this->conn);
        $data = $category->all();
        echo json_encode($data, JSON_UNESCAPED_UNICODE);
    }

    public function store()
    {
        $input = json_decode(file_get_contents('php://input'), true);
        $name = trim($input['name'] ?? '');

        if ($name === '') {
            http_response_code(422);
            echo json_encode(['error' => 'Название категории обязательно'], JSON_UNESCAPED_UNICODE);
            return;
        }

        $category = new Category($this->conn);
        $id = $category->create($name);

        http_response_code(201);
        echo json_encode(['id' => $id, 'name' => $name], JSON_UNESCAPED_UNICODE);
    }

    public function update($id)
    {
        $input = json_decode(file_get_contents('php://input'), true);
        $name = trim($input['name'] ?? '');

        if ($name === '') {
            http_response_code(422);
            echo json_encode(['error' => 'Название категории обязательно'], JSON_UNESCAPED_UNICODE);
            return;
        }

        $category = new Category($this->conn);
        $category->update((int) $id, $name);

        echo json_encode(['id' => (int) $id, 'name' => $name], JSON_UNESCAPED_UNICODE);
    }

    public function delete($id)
    {
        try {
            $category = new Category($this->conn);
            $deleted = $category->delete((int) $id);

            if (!$deleted) {
                http_response_code(404);
                echo json_encode(['error' => 'Категория не найдена'], JSON_UNESCAPED_UNICODE);
                return;
            }

            echo json_encode(['success' => true], JSON_UNESCAPED_UNICODE);
        } catch (Throwable $e) {
            http_response_code(500);
            echo json_encode(['error' => $e->getMessage() ?: 'Не удалось удалить категорию'], JSON_UNESCAPED_UNICODE);
        }
    }
}
