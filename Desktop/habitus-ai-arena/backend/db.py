"""
Supabase persistence — handles room and product data storage.
"""
import os
import httpx
from backend.config import settings


class SupabaseDB:
    """Lightweight Supabase REST API client for persistence."""

    def __init__(self):
        self.url = settings.SUPABASE_URL
        self.key = settings.SUPABASE_KEY
        self.headers = {
            "apikey": self.key,
            "Authorization": f"Bearer {self.key}",
            "Content-Type": "application/json",
            "Prefer": "return=representation",
        }
        self._enabled = bool(self.url and self.key and "placeholder" not in self.url)

    @property
    def enabled(self):
        return self._enabled

    async def insert_room(self, room_data: dict) -> dict:
        """Insert a room into the rooms table."""
        if not self.enabled:
            return room_data
        try:
            async with httpx.AsyncClient() as client:
                response = await client.post(
                    f"{self.url}/rest/v1/rooms",
                    headers=self.headers,
                    json=room_data,
                    timeout=10,
                )
                if response.status_code in (200, 201):
                    data = response.json()
                    return data[0] if isinstance(data, list) and data else room_data
        except Exception as e:
            print(f"Supabase insert_room error: {e}")
        return room_data

    async def get_rooms(self, user_id: str = None) -> list:
        """Get all rooms, optionally filtered by user_id."""
        if not self.enabled:
            return []
        try:
            async with httpx.AsyncClient() as client:
                url = f"{self.url}/rest/v1/rooms?select=*&order=created_at.desc"
                if user_id:
                    url += f"&user_id=eq.{user_id}"
                response = await client.get(url, headers=self.headers, timeout=10)
                if response.status_code == 200:
                    return response.json()
        except Exception as e:
            print(f"Supabase get_rooms error: {e}")
        return []

    async def get_room(self, room_id: str) -> dict | None:
        """Get a single room by ID."""
        if not self.enabled:
            return None
        try:
            async with httpx.AsyncClient() as client:
                response = await client.get(
                    f"{self.url}/rest/v1/rooms?id=eq.{room_id}&select=*",
                    headers=self.headers,
                    timeout=10,
                )
                if response.status_code == 200:
                    data = response.json()
                    return data[0] if data else None
        except Exception as e:
            print(f"Supabase get_room error: {e}")
        return None

    async def update_room(self, room_id: str, updates: dict) -> dict:
        """Update a room."""
        if not self.enabled:
            return updates
        try:
            async with httpx.AsyncClient() as client:
                response = await client.patch(
                    f"{self.url}/rest/v1/rooms?id=eq.{room_id}",
                    headers=self.headers,
                    json=updates,
                    timeout=10,
                )
                if response.status_code in (200, 204):
                    data = response.json() if response.content else updates
                    return data[0] if isinstance(data, list) and data else updates
        except Exception as e:
            print(f"Supabase update_room error: {e}")
        return updates

    async def get_products(self, category: str = None) -> list:
        """Get products from catalog."""
        if not self.enabled:
            return []
        try:
            async with httpx.AsyncClient() as client:
                url = f"{self.url}/rest/v1/products?select=*"
                if category:
                    url += f"&category=eq.{category}"
                response = await client.get(url, headers=self.headers, timeout=10)
                if response.status_code == 200:
                    return response.json()
        except Exception as e:
            print(f"Supabase get_products error: {e}")
        return []

    async def insert_purchase(self, purchase_data: dict) -> dict:
        """Insert a purchase."""
        if not self.enabled:
            return purchase_data
        try:
            async with httpx.AsyncClient() as client:
                response = await client.post(
                    f"{self.url}/rest/v1/purchases",
                    headers=self.headers,
                    json=purchase_data,
                    timeout=10,
                )
                if response.status_code in (200, 201):
                    data = response.json()
                    return data[0] if isinstance(data, list) and data else purchase_data
        except Exception as e:
            print(f"Supabase insert_purchase error: {e}")
        return purchase_data


# Singleton
db = SupabaseDB()
