"""
Free 3D Model Generation for AR (Augmented Reality)

You can use the Hugging Face free Inference API to convert 2D images of furniture
into 3D models (.glb/.obj) that can be viewed in the `<ARViewer />` component.

1. Get a FREE Hugging Face token at https://huggingface.co/settings/tokens
2. Use this script to call `TencentARC/Hunyuan3D-1` or `stabilityai/stable-fast-3d` completely for free.
"""
import requests

HF_TOKEN = "YOUR_HUGGINGFACE_TOKEN"
API_URL = "https://api-inference.huggingface.co/models/stabilityai/stable-fast-3d"

headers = {"Authorization": f"Bearer {HF_TOKEN}"}

def generate_3d_model(image_path: str, output_glb_path: str):
    print(f"Uploading {image_path} to HF Free API...")
    with open(image_path, "rb") as f:
        data = f.read()

    response = requests.post(API_URL, headers=headers, data=data)

    if response.status_code == 200:
        with open(output_glb_path, "wb") as f:
            f.write(response.content)
        print(f"Success! 3D model saved to {output_glb_path}")
        print("Move this file to your Next.js 'public/models' folder to use it in the ARViewer!")
    else:
        print("Error:", response.status_code, response.text)

if __name__ == "__main__":
    # Example usage:
    # generate_3d_model("my_sofa.png", "sofa_model.glb")
    pass
