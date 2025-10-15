import React, { useEffect, useState } from "react";
import axios from "axios";

const API_BASE = "http://localhost:5000/api";

const App = () => {
  const [recipes, setRecipes] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState({
    title: "",
    cuisine: "",
    calories: "",
    total_time: "",
    rating: "",
  });
  const [isSearching, setIsSearching] = useState(false);
  const [expandedRecipeId, setExpandedRecipeId] = useState(null);

  const fetchRecipes = async (page = 1) => {
    try {
      const response = await axios.get(`${API_BASE}/recipes`, {
        params: { page, limit: 10 },
      });
      setRecipes(response.data.recipes);
      setPage(response.data.page);
      setTotalPages(response.data.total_pages);
      setIsSearching(false);
    } catch (error) {
      console.error("Error fetching recipes:", error);
    }
  };

  const searchRecipes = async () => {
    try {
      console.log("Searching with filters:", filters);
      const response = await axios.get(`${API_BASE}/recipes/search`, {
        params: filters,
      });
      setRecipes(response.data.data);
      setIsSearching(true);
      setExpandedRecipeId(null);
    } catch (error) {
      console.error("Error searching recipes:", error);
    }
  };

  useEffect(() => {
    fetchRecipes(page);
  }, [page]);

  const handleInputChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    searchRecipes();
  };

  const clearFilters = () => {
    setFilters({
      title: "",
      cuisine: "",
      calories: "",
      total_time: "",
      rating: "",
    });
    setExpandedRecipeId(null);
    fetchRecipes(1);
  };

  const toggleRecipe = (id) => {
    setExpandedRecipeId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="min-h-screen bg-orange-50 text-gray-800 px-4 py-6 sm:px-8">
      <h1 className="text-3xl font-bold text-center text-orange-600 mb-8">
        Recipe Explorer
      </h1>

      <form
        onSubmit={handleSearch}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 bg-white p-5 rounded-2xl shadow mb-8"
      >
        {["title", "cuisine", "calories", "total_time", "rating"].map((key) => (
          <input
            key={key}
            type="text"
            name={key}
            placeholder={
              key === "title"
                ? "Search by title"
                : key === "cuisine"
                ? "Cuisine"
                : key === "calories"
                ? "Calories (<=300)"
                : key === "total_time"
                ? "Time (<=30)"
                : "Rating (>=4)"
            }
            value={filters[key]}
            onChange={handleInputChange}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
          />
        ))}

        <div className="col-span-full flex justify-end gap-3 mt-2">
          <button
            type="submit"
            className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-4 py-2 rounded-lg transition"
          >
            Search
          </button>
          <button
            type="button"
            onClick={clearFilters}
            className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold px-4 py-2 rounded-lg transition"
          >
            Reset
          </button>
        </div>
      </form>

      <ul className="space-y-4 max-w-3xl mx-auto">
        {recipes.length > 0 ? (
          recipes.map((recipe) => (
            <li
              key={recipe._id}
              className="bg-white rounded-xl shadow hover:shadow-md transition border border-gray-100"
            >
              <div
                onClick={() => toggleRecipe(recipe._id)}
                className={`cursor-pointer px-5 py-3 font-semibold text-lg text-orange-600 flex justify-between items-center ${
                  expandedRecipeId === recipe._id ? "bg-orange-100" : "bg-orange-50"
                }`}
              >
                <span>{recipe.title}</span>
                <span className="text-sm text-gray-500">
                  {expandedRecipeId === recipe._id ? "▲" : "▼"}
                </span>
              </div>

              {expandedRecipeId === recipe._id && (
                <div className="px-5 py-4 text-sm text-gray-700 border-t border-gray-200 bg-white animate-fadeIn">
                  <p>
                    <strong>Cuisine:</strong> {recipe.cuisine}
                  </p>
                  <p>
                    <strong>Rating:</strong> {recipe.rating}
                  </p>
                  {recipe.description && (
                    <p className="mt-2 text-gray-600">{recipe.description}</p>
                  )}

                  {recipe.nutrients && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1 mt-3">
                      <p>
                        <strong>Calories:</strong> {recipe.nutrients.calories}
                      </p>
                      <p>
                        <strong>Protein:</strong> {recipe.nutrients.proteinContent}
                      </p>
                      <p>
                        <strong>Fat:</strong> {recipe.nutrients.fatContent}
                      </p>
                      <p>
                        <strong>Carbs:</strong>{" "}
                        {recipe.nutrients.carbohydrateContent}
                      </p>
                    </div>
                  )}
                  <p className="mt-2">
                    <strong>Total Time:</strong> {recipe.total_time} mins
                  </p>
                </div>
              )}
            </li>
          ))
        ) : (
          <p className="text-center text-gray-500">No recipes found.</p>
        )}
      </ul>

      {!isSearching && (
        <div className="flex justify-center items-center gap-4 mt-10">
          <button
            onClick={() => setPage((p) => Math.max(p - 1, 1))}
            disabled={page === 1}
            className={`px-4 py-2 rounded-lg font-semibold transition ${
              page === 1
                ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                : "bg-orange-500 hover:bg-orange-600 text-white"
            }`}
          >
            Prev
          </button>

          <span className="text-gray-700 font-medium">
            Page {page} of {totalPages}
          </span>

          <button
            onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
            disabled={page === totalPages}
            className={`px-4 py-2 rounded-lg font-semibold transition ${
              page === totalPages
                ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                : "bg-orange-500 hover:bg-orange-600 text-white"
            }`}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default App;
