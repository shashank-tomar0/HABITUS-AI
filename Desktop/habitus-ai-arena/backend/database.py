from supabase import create_client, Client
from .config import settings

def get_supabase() -> Client:
    """
    Returns a Supabase client instance.
    """
    if not settings.SUPABASE_URL or not settings.SUPABASE_KEY:
        raise ValueError("SUPABASE_URL and SUPABASE_KEY must be set")
    
    return create_client(settings.SUPABASE_URL, settings.SUPABASE_KEY)

class RoomDB:
    @staticmethod
    async def create_room(room_data: dict):
        supabase = get_supabase()
        result = supabase.table("rooms").insert(room_data).execute()
        return result.data

    @staticmethod
    async def get_room(room_id: str):
        supabase = get_supabase()
        result = supabase.table("rooms").select("*").eq("id", room_id).single().execute()
        return result.data
