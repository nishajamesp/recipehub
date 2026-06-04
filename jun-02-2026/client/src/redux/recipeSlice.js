import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../utils/api";

// Fetch all recipes from backend
export const fetchRecipes = createAsyncThunk(
  "recipes/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get("/api/recipes");
      return res.data.recipes;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to fetch recipes");
    }
  }
);

// Helper: apply search + filters on state
function applyFilters(state) {
  const term = state.searchTerm.toLowerCase();
  const { cuisine, diet, difficulty, time } = state.filters;

  state.filteredRecipes = state.recipes.filter((recipe) => {
    const matchesSearch =
      term === "" ||
      recipe.title.toLowerCase().includes(term) ||
      recipe.ingredients.some((i) => i.toLowerCase().includes(term));

    const matchesCuisine = cuisine === "All" || recipe.cuisine === cuisine;
    const matchesDiet = diet === "All" || recipe.diet === diet;
    const matchesDifficulty = difficulty === "All" || recipe.difficulty === difficulty;
    const matchesTime = time === "all" || recipe.cookingTime <= parseInt(time);

    return matchesSearch && matchesCuisine && matchesDiet && matchesDifficulty && matchesTime;
  });
}

const recipeSlice = createSlice({
  name: "recipes",
  initialState: {
    recipes: [],
    filteredRecipes: [],
    searchTerm: "",
    filters: { cuisine: "All", diet: "All", difficulty: "All", time: "all" },
    loading: false,
    error: null,
  },
  reducers: {
    setSearchTerm: (state, action) => {
      state.searchTerm = action.payload;
      applyFilters(state);
    },
    setFilter: (state, action) => {
      const { key, value } = action.payload;
      state.filters[key] = value;
      applyFilters(state);
    },
    resetFilters: (state) => {
      state.searchTerm = "";
      state.filters = { cuisine: "All", diet: "All", difficulty: "All", time: "all" };
      state.filteredRecipes = state.recipes;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRecipes.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRecipes.fulfilled, (state, action) => {
        state.loading = false;
        state.recipes = action.payload;
        state.filteredRecipes = action.payload;
      })
      .addCase(fetchRecipes.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { setSearchTerm, setFilter, resetFilters } = recipeSlice.actions;
export default recipeSlice.reducer;
