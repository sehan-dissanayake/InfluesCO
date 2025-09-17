# import requests
# from bs4 import BeautifulSoup
# import json

# all_names = []
# base = "https://us.youtubers.me/sri-lanka/all/top-1000-most-popular-youtube-channels-in-sri-lanka?page="

# for page in range(1, 6):  # You may need to increase this if more pages exist
#     resp = requests.get(base + str(page))
#     resp.encoding = 'utf-8'  # Force correct decoding
    
#     soup = BeautifulSoup(resp.text, "html.parser")
    
#     for row in soup.select("table tr"):
#         cols = row.find_all("td")
#         if len(cols) >= 2:
#             youtuber_cell = cols[1]
            
#             # Try to get from image alt (for Sinhala)
#             img = youtuber_cell.find("img")
#             if img and img.has_attr("alt"):
#                 name = img["alt"].strip()
#             else:
#                 name = youtuber_cell.get_text(strip=True)
            
#             all_names.append(name)

# # Save or print
# with open("sri_lanka_youtubers.json", "w", encoding="utf-8") as f:
#     json.dump(all_names, f, ensure_ascii=False, indent=2)


import json

# Load the existing file
with open("sri_lanka_youtubers.json", "r", encoding="utf-8") as f:
    names = json.load(f)

# Remove duplicates while preserving order
seen = set()
unique_names = []
for name in names:
    if name not in seen:
        seen.add(name)
        unique_names.append(name)

# Save the cleaned list
with open("sri_lanka_youtubers_unique.json", "w", encoding="utf-8") as f:
    json.dump(unique_names, f, ensure_ascii=False, indent=2)

print(f"Done! Original count: {len(names)}, Unique count: {len(unique_names)}")
