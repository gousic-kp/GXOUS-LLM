import json
import asyncio
from typing import Dict, List, Set
from fastapi import WebSocket, WebSocketDisconnect
from app.core.logging import logger

class ConnectionManager:
    def __init__(self):
        # Active chat connection per conversation/user
        self.active_connections: Dict[str, Set[WebSocket]] = {}
        # Dedicated channel connections for live admin dashboard metrics
        self.metrics_connections: Set[WebSocket] = set()

    async def connect(self, websocket: WebSocket, channel_id: str = "global"):
        await websocket.accept()
        if channel_id not in self.active_connections:
            self.active_connections[channel_id] = set()
        self.active_connections[channel_id].add(websocket)
        logger.info("websocket_connected", channel=channel_id, active=len(self.active_connections[channel_id]))

    def disconnect(self, websocket: WebSocket, channel_id: str = "global"):
        if channel_id in self.active_connections:
            self.active_connections[channel_id].discard(websocket)
            if not self.active_connections[channel_id]:
                del self.active_connections[channel_id]
        logger.info("websocket_disconnected", channel=channel_id)

    async def connect_metrics(self, websocket: WebSocket):
        await websocket.accept()
        self.metrics_connections.add(websocket)
        logger.info("metrics_websocket_connected", total=len(self.metrics_connections))

    def disconnect_metrics(self, websocket: WebSocket):
        self.metrics_connections.discard(websocket)
        logger.info("metrics_websocket_disconnected", total=len(self.metrics_connections))

    async def send_personal_message(self, message: dict, websocket: WebSocket):
        try:
            await websocket.send_text(json.dumps(message))
        except Exception as e:
            logger.error("websocket_send_failed", error=str(e))

    async def broadcast_to_channel(self, message: dict, channel_id: str):
        if channel_id in self.active_connections:
            disconnected = set()
            for connection in self.active_connections[channel_id]:
                try:
                    await connection.send_text(json.dumps(message))
                except Exception as e:
                    disconnected.add(connection)
            for conn in disconnected:
                self.active_connections[channel_id].discard(conn)

    async def broadcast_metrics(self, metrics_data: dict):
        disconnected = set()
        for connection in list(self.metrics_connections):
            try:
                await connection.send_text(json.dumps(metrics_data))
            except Exception:
                disconnected.add(connection)
        for conn in disconnected:
            self.metrics_connections.discard(conn)

ws_manager = ConnectionManager()
