import pytest

from app import app, db
from config import TestConfig


@pytest.fixture
def client():
    app.config.from_object(TestConfig)
    with app.test_client() as client:
        with app.app_context():
            db.create_all()
            yield client
            db.session.remove()
            db.drop_all()


def test_health(client):
    resp = client.get("/api/health")
    assert resp.status_code == 200
    data = resp.get_json()
    assert data["status"] == "healthy"


def test_create_task(client):
    resp = client.post("/api/tasks", json={"title": "Test task"})
    assert resp.status_code == 201
    data = resp.get_json()
    assert data["title"] == "Test task"
    assert data["completed"] is False


def test_create_task_missing_title(client):
    resp = client.post("/api/tasks", json={})
    assert resp.status_code == 400


def test_get_tasks(client):
    client.post("/api/tasks", json={"title": "One"})
    client.post("/api/tasks", json={"title": "Two"})
    resp = client.get("/api/tasks")
    assert resp.status_code == 200
    assert len(resp.get_json()) == 2


def test_update_task(client):
    resp = client.post("/api/tasks", json={"title": "Original"})
    task_id = resp.get_json()["id"]

    resp = client.put(f"/api/tasks/{task_id}", json={"completed": True})
    assert resp.status_code == 200
    assert resp.get_json()["completed"] is True


def test_delete_task(client):
    resp = client.post("/api/tasks", json={"title": "To delete"})
    task_id = resp.get_json()["id"]

    resp = client.delete(f"/api/tasks/{task_id}")
    assert resp.status_code == 200

    resp = client.get("/api/tasks")
    assert len(resp.get_json()) == 0


def test_update_not_found(client):
    resp = client.put("/api/tasks/999", json={"title": "Nope"})
    assert resp.status_code == 404


def test_delete_not_found(client):
    resp = client.delete("/api/tasks/999")
    assert resp.status_code == 404
