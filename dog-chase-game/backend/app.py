from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uvicorn

app = FastAPI()

# Cấu hình CORS để cho phép Frontend JS (chạy trên port khác) gọi được API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Khai báo Map y hệt bên Frontend
MAP_DATA = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,0,1,1,1,0,1,1,0,1,1,1,0,1,1,0,1],
    [1,0,1,1,0,1,1,1,0,1,1,0,1,1,1,0,1,1,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,0,1,1,1,1,1,1,1,1,0,1,1,0,1,0,1],
    [1,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,1,1,1,0,1,1,0,1,1,1,1,1,0,1,0,1],
    [1,0,0,0,0,0,1,0,0,0,0,1,0,0,0,0,0,0,0,1],
    [1,0,1,1,1,0,1,1,1,1,1,1,0,1,1,1,0,1,0,1],
    [1,0,0,0,1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,1],
    [1,1,1,0,1,1,1,0,1,1,0,1,1,1,0,1,1,1,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
]

class Node:
    def __init__(self, x, y, g=0, h=0, parent=None):
        self.x = x
        self.y = y
        self.g = g
        self.h = h
        self.f = g + h
        self.parent = parent

# Thuật toán A* viết bằng Python
def astar(start_x, start_y, target_x, target_y):
    rows = len(MAP_DATA)
    cols = len(MAP_DATA[0])

    if start_x == target_x and start_y == target_y:
        return []
        
    start_node = Node(start_x, start_y)
    target_node = Node(target_x, target_y)

    open_list = [start_node]
    closed_list = []

    while open_list:
        open_list.sort(key=lambda n: n.f)
        current_node = open_list.pop(0)

        if current_node.x == target_node.x and current_node.y == target_node.y:
            path = []
            curr = current_node
            while curr.parent:
                path.append({"x": curr.x, "y": curr.y})
                curr = curr.parent
            path.reverse()
            return path

        closed_list.append(current_node)

        neighbors = [
            (current_node.x, current_node.y - 1),
            (current_node.x, current_node.y + 1),
            (current_node.x - 1, current_node.y),
            (current_node.x + 1, current_node.y)
        ]

        for nx, ny in neighbors:
            if nx < 0 or nx >= cols or ny < 0 or ny >= rows or MAP_DATA[ny][nx] != 0:
                continue

            if any(n.x == nx and n.y == ny for n in closed_list):
                continue

            g_score = current_node.g + 1
            existing_node = next((n for n in open_list if n.x == nx and n.y == ny), None)

            if not existing_node:
                existing_node = Node(nx, ny)
                open_list.append(existing_node)
            elif g_score >= existing_node.g:
                continue

            existing_node.parent = current_node
            existing_node.g = g_score
            existing_node.h = abs(nx - target_node.x) + abs(ny - target_node.y)
            existing_node.f = existing_node.g + existing_node.h

    return []

# Cấu trúc dữ liệu nhận từ Client
class PathRequest(BaseModel):
    startX: int
    startY: int
    targetX: int
    targetY: int

@app.post("/api/path")
def get_path(req: PathRequest):
    # Tính toán path dựa trên thuật toán AI Python
    path = astar(req.startX, req.startY, req.targetX, req.targetY)
    return {"path": path}

if __name__ == "__main__":
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=True)