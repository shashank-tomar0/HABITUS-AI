import httpx
import asyncio
import os

# Using SDXL on Hugging Face Free Inference API
# No API key is strictly required for occasional requests, 
# but a token is better for reliability.
HF_MODEL_URL = "https://router.huggingface.co/hf/models/stabilityai/stable-diffusion-xl-base-1.0"

async def test_hf():
    print("--- Diagnostic: Testing Hugging Face Free Inference API ---")
    payload = {"inputs": "luxurious modern living room interior design, 8k, photorealistic"}
    
    # We try without a token first, as user might not have set it up
    headers = {}
    token = os.getenv("HUGGINGFACE_API_KEY") # We used this in ar.py too
    if token:
        headers["Authorization"] = f"Bearer {token}"
        print("Using HUGGINGFACE_API_KEY from environment...")

    try:
        async with httpx.AsyncClient() as client:
            print(f"Connecting to Hugging Face...")
            resp = await client.post(HF_MODEL_URL, headers=headers, json=payload, timeout=60.0)
            
            if resp.status_code == 200:
                print(f"SUCCESS: Received image data ({len(resp.content)} bytes)")
                print("Your internet can reach Hugging Face.")
            elif resp.status_code == 503:
                print("HF WARNING: Model is currently loading/busy (503). Try again in 30 seconds.")
            else:
                print(f"FAILED: Server returned {resp.status_code}")
                print(f"Details: {resp.text}")
    except Exception as e:
        print(f"ERROR: Could not reach Hugging Face API: {e}")

if __name__ == "__main__":
    asyncio.run(test_hf())
