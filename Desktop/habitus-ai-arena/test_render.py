import httpx
import asyncio

async def test_pollinations():
    print("--- Diagnostic: Testing Pollinations.ai API ---")
    url = "https://image.pollinations.ai/prompt/luxurious%20modern%20living%20room%20interior%20design?width=1024&height=1024&model=flux&seed=123"
    
    try:
        async with httpx.AsyncClient() as client:
            print(f"Connecting to Pollinations...")
            resp = await client.get(url, timeout=30.0)
            if resp.status_code == 200:
                print(f"SUCCESS: Received image data ({len(resp.content)} bytes)")
                print("Your internet can reach the image generator.")
            else:
                print(f"FAILED: Server returned {resp.status_code}")
    except Exception as e:
        print(f"ERROR: Could not reach Pollinations API: {e}")
        print("Check your internet connection or firewall.")

if __name__ == "__main__":
    asyncio.run(test_pollinations())
