import urllib.request
import zipfile
import os

url = "https://github.com/raidx545/habitusAI/archive/refs/heads/main.zip"
print(f"Downloading {url}...")
urllib.request.urlretrieve(url, "repo.zip")
print("Extracting...")
with zipfile.ZipFile("repo.zip", 'r') as z:
    z.extractall("tmp_ref")
print("Done.")
