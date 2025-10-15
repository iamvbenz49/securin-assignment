import json

client = MongoClient('mongodb+srv://iamvbenz:22092004@cluster0.npkry.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0')


db = client['securin']


collection = db['recipe']

with open("data.json", "r") as f:
    data = json.load(f)

    for index in range(len(data)):
        current_data = data[str(index)]

        cuisine = current_data["cuisine"]
        title = current_data["title"]
        rating = current_data["rating"]
        prep_time = current_data["prep_time"]
        cook_time = current_data["cook_time"]
        total_time = current_data["total_time"]
        description = current_data["description"]
        nutrients = current_data["nutrients"]
        serves = current_data["serves"]

        data_to_insert = {
            "cuisine": cuisine,
            "title": title,
            "rating": rating,
            "prep_time": prep_time,
            "cook_time": cook_time,
            "total_time": total_time,
            "description": description,
            "nutrients": nutrients,
            "serves": serves
        }

        collection.insert_one(data_to_insert)
        
def fun(***kwargs)