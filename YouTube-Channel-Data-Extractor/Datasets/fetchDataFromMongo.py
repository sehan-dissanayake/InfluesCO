# Install pymongo first

import os
from pymongo import MongoClient

import pandas as pd
from pymongo import MongoClient

client = MongoClient(os.getenv('MONGO_URI'))

db = client['youtube_data']       
collection = db['preprocessed_channels'] 

# Fetch all documents
try:
    data = list(collection.find())
    if len(data) == 0:
        print("No documents found in collection!")
    else:
        # Convert to DataFrame
        df = pd.DataFrame(data)
        if '_id' in df.columns:
            df = df.drop(columns=['_id'])
        df.head()
except Exception as e:
    print("Error:", e)

df.to_csv("preprocessed_channels.csv", index=False)