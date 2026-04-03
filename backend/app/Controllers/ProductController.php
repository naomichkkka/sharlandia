<?php

require_once __DIR__ . '/../Models/Product.php';

class ProductController
{
    private $conn;

    public function __construct($db)
    {
        $this->conn = $db;
    }

    public function index()
    {
        $product = new Product($this->conn);
        $data = $product->all();
        echo json_encode($data, JSON_UNESCAPED_UNICODE);
    }

    public function show($id)
    {
        $product = new Product($this->conn);
        $data = $product->find($id);
        if (!$data) {
            http_response_code(404);
            echo json_encode(['error' => 'Product not found'], JSON_UNESCAPED_UNICODE);
            return;
        }

        echo json_encode($data, JSON_UNESCAPED_UNICODE);
    }

    public function store()
    {
        $input = $this->readInput();

        if (!$input || empty($input['name']) || !isset($input['price']) || $input['price'] === '') {
            http_response_code(400);
            echo json_encode(['error' => 'Требуется название и цена товара'], JSON_UNESCAPED_UNICODE);
            return;
        }

        try {
            $input['image_path'] = $this->handleUploadedImage() ?? ($input['image_path'] ?? '');

            $product = new Product($this->conn);
            $id = $product->create($input);

            echo json_encode(['ok' => true, 'id' => $id], JSON_UNESCAPED_UNICODE);
        } catch (RuntimeException $e) {
            http_response_code(400);
            echo json_encode(['error' => $e->getMessage()], JSON_UNESCAPED_UNICODE);
        }
    }

    public function update($id)
    {
        $input = $this->readInput();
        if (!$input && empty($_FILES['image'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Нет данных для обновления'], JSON_UNESCAPED_UNICODE);
            return;
        }

        $product = new Product($this->conn);
        $existing = $product->find($id);
        if (!$existing) {
            http_response_code(404);
            echo json_encode(['error' => 'Product not found'], JSON_UNESCAPED_UNICODE);
            return;
        }

        try {
            $uploadedImage = $this->handleUploadedImage();
            if ($uploadedImage) {
                $input['image_path'] = $uploadedImage;
            }

            $product->update($id, $input);

            if ($uploadedImage && !empty($existing['image_path']) && $existing['image_path'] !== $uploadedImage) {
                $this->deleteImageIfExists($existing['image_path']);
            }

            echo json_encode(['ok' => true], JSON_UNESCAPED_UNICODE);
        } catch (RuntimeException $e) {
            http_response_code(400);
            echo json_encode(['error' => $e->getMessage()], JSON_UNESCAPED_UNICODE);
        }
    }

    public function delete($id)
    {
        $product = new Product($this->conn);
        $existing = $product->find($id);

        $product->delete($id);

        if ($existing && !empty($existing['image_path'])) {
            $this->deleteImageIfExists($existing['image_path']);
        }

        echo json_encode(['ok' => true], JSON_UNESCAPED_UNICODE);
    }

    private function readInput(): array
    {
        $contentType = $_SERVER['CONTENT_TYPE'] ?? '';

        if (stripos($contentType, 'multipart/form-data') !== false) {
            $data = $_POST;
        } else {
            $raw = file_get_contents('php://input');
            $data = json_decode($raw, true) ?: [];
        }

        if (isset($data['is_popular'])) {
            $data['is_popular'] = filter_var($data['is_popular'], FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE) ?? (int) $data['is_popular'];
        }

        return $data;
    }

    private function handleUploadedImage(): ?string
    {
        if (empty($_FILES['image']) || $_FILES['image']['error'] === UPLOAD_ERR_NO_FILE) {
            return null;
        }

        if ($_FILES['image']['error'] !== UPLOAD_ERR_OK) {
            throw new RuntimeException('Не удалось загрузить изображение');
        }

        $tmpPath = $_FILES['image']['tmp_name'];
        $originalName = $_FILES['image']['name'];
        $extension = strtolower(pathinfo($originalName, PATHINFO_EXTENSION));

        $allowedExtensions = ['jpg', 'jpeg', 'png', 'webp', 'svg'];
        if (!in_array($extension, $allowedExtensions, true)) {
            throw new RuntimeException('Поддерживаются только JPG, PNG, WEBP и SVG');
        }

        if ($_FILES['image']['size'] > 5 * 1024 * 1024) {
            throw new RuntimeException('Размер изображения не должен превышать 5 МБ');
        }

        $uploadDir = realpath(__DIR__ . '/../../uploads/products');
        if ($uploadDir === false) {
            throw new RuntimeException('Каталог загрузки изображений не найден');
        }

        $filename = sprintf('%s.%s', bin2hex(random_bytes(12)), $extension);
        $destination = $uploadDir . DIRECTORY_SEPARATOR . $filename;

        if (!move_uploaded_file($tmpPath, $destination)) {
            throw new RuntimeException('Не удалось сохранить изображение');
        }

        return $filename;
    }

    private function deleteImageIfExists(string $imagePath): void
    {
        $uploadDir = realpath(__DIR__ . '/../../uploads/products');
        if ($uploadDir === false) {
            return;
        }

        $target = $uploadDir . DIRECTORY_SEPARATOR . basename($imagePath);
        if (is_file($target)) {
            @unlink($target);
        }
    }
}
