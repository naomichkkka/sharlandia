<?php

class Category
{
    private $conn;

    public function __construct($db)
    {
        $this->conn = $db;
    }

    public function all()
    {
        $stmt = $this->conn->prepare("SELECT id, name FROM categories ORDER BY name ASC");
        $stmt->execute();
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function create(string $name)
    {
        $stmt = $this->conn->prepare("INSERT INTO categories (name) VALUES (:name)");
        $stmt->bindValue(':name', $name);
        $stmt->execute();

        return (int) $this->conn->lastInsertId();
    }

    public function update(int $id, string $name): bool
    {
        $stmt = $this->conn->prepare("UPDATE categories SET name = :name WHERE id = :id");
        $stmt->bindValue(':name', $name);
        $stmt->bindValue(':id', $id, PDO::PARAM_INT);
        return $stmt->execute();
    }

    public function delete(int $id): bool
    {
        try {
            $this->conn->beginTransaction();

            $fallbackCategoryId = $this->ensureFallbackCategory();

            if ($fallbackCategoryId === $id) {
                throw new RuntimeException('Нельзя удалить служебную категорию.');
            }

            $moveProducts = $this->conn->prepare(
                "UPDATE products SET category_id = :fallback_id WHERE category_id = :id"
            );
            $moveProducts->bindValue(':fallback_id', $fallbackCategoryId, PDO::PARAM_INT);
            $moveProducts->bindValue(':id', $id, PDO::PARAM_INT);
            $moveProducts->execute();

            $stmt = $this->conn->prepare("DELETE FROM categories WHERE id = :id");
            $stmt->bindValue(':id', $id, PDO::PARAM_INT);
            $result = $stmt->execute();

            $this->conn->commit();
            return $result;
        } catch (Throwable $e) {
            if ($this->conn->inTransaction()) {
                $this->conn->rollBack();
            }

            throw $e;
        }
    }

    private function ensureFallbackCategory(): int
    {
        $fallbackName = 'Без категории';

        $findStmt = $this->conn->prepare("SELECT id FROM categories WHERE name = :name LIMIT 1");
        $findStmt->bindValue(':name', $fallbackName);
        $findStmt->execute();

        $existingId = $findStmt->fetchColumn();
        if ($existingId) {
            return (int) $existingId;
        }

        $createStmt = $this->conn->prepare("INSERT INTO categories (name) VALUES (:name)");
        $createStmt->bindValue(':name', $fallbackName);
        $createStmt->execute();

        return (int) $this->conn->lastInsertId();
    }
}
