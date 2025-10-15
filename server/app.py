from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient, DESCENDING
import math

app = Flask(__name__)
CORS(app)

client = MongoClient("mongodb+srv://iamvbenz:22092004@cluster0.npkry.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0")
db = client["securin"]
recipes_collection = db["recipe"]


@app.route('/api/recipes', methods=['GET'])
def get_recipes():
    try:
        page = int(request.args.get('page', 1))
        limit = int(request.args.get('limit', 10))
        skip = (page - 1) * limit

        total_recipes = recipes_collection.count_documents({})
        total_pages = math.ceil(total_recipes / limit)

        recipes_cursor = (
            recipes_collection.find()
            .sort("rating", DESCENDING)
            .skip(skip)
            .limit(limit)
        )

        recipes = []
        for recipe in recipes_cursor:
            recipe["_id"] = str(recipe["_id"])
            recipes.append(recipe)

        return jsonify({
            "page": page,
            "limit": limit,
            "total_pages": total_pages,
            "total_recipes": total_recipes,
            "recipes": recipes
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500

def filter_recipes(query_params):
    query = {}


    if 'calories' in query_params and query_params['calories'].strip():
        calories_filter = query_params['calories'].strip()
        try:
            calories_value = int(calories_filter[2:]) if calories_filter.startswith(('<=', '>=')) else int(calories_filter)

            if calories_filter.startswith('<='):
                query['$expr'] = {
                    '$lte': [
                        {'$toInt': {'$arrayElemAt': [{'$split': ['$nutrients.calories', ' ']}, 0]}},
                        calories_value
                    ]
                }
            elif calories_filter.startswith('>='):
                query['$expr'] = {
                    '$gte': [
                        {'$toInt': {'$arrayElemAt': [{'$split': ['$nutrients.calories', ' ']}, 0]}},
                        calories_value
                    ]
                }
            elif calories_filter.startswith('='):
                query['$expr'] = {
                    '$eq': [
                        {'$toInt': {'$arrayElemAt': [{'$split': ['$nutrients.calories', ' ']}, 0]}},
                        calories_value
                    ]
                }
        except ValueError:
            pass 


    if 'title' in query_params and query_params['title'].strip():
        query['title'] = {'$regex': query_params['title'].strip(), '$options': 'i'}


    if 'cuisine' in query_params and query_params['cuisine'].strip():
        query['cuisine'] = {'$regex': query_params['cuisine'].strip(), '$options': 'i'}


    if 'total_time' in query_params and query_params['total_time'].strip():
        time_filter = query_params['total_time'].strip()
        try:
            time_value = int(time_filter[2:]) if time_filter.startswith(('<=', '>=')) else int(time_filter)
            if time_filter.startswith('<='):
                query['total_time'] = {'$lte': time_value}
            elif time_filter.startswith('>='):
                query['total_time'] = {'$gte': time_value}
            elif time_filter.startswith('='):
                query['total_time'] = time_value
        except ValueError:
            pass


    if 'rating' in query_params and query_params['rating'].strip():
        rating_filter = query_params['rating'].strip()
        try:
            rating_value = float(rating_filter[2:]) if rating_filter.startswith(('<=', '>=')) else float(rating_filter)
            if rating_filter.startswith('<='):
                query['rating'] = {'$lte': rating_value}
            elif rating_filter.startswith('>='):
                query['rating'] = {'$gte': rating_value}
            elif rating_filter.startswith('='):
                query['rating'] = rating_value
        except ValueError:
            pass


    recipes = list(recipes_collection.find(query))
    for recipe in recipes:
        recipe['_id'] = str(recipe['_id'])
    return recipes



@app.route('/api/recipes/search', methods=['GET'])
def search_recipes():
    try:
        query_params = request.args
        print(query_params)
        filtered_recipes = filter_recipes(query_params)
        return jsonify({"data": filtered_recipes}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    app.run(debug=True)
