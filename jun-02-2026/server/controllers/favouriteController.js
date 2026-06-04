import User from "../models/User.js";
import Recipe from "../models/Recipe.js";

// @route  GET /api/favourites  (protected)
export const getFavourites = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate("favourites");
    res.json({ success: true, favourites: user.favourites });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route  POST /api/favourites/:recipeId  (protected)
export const addFavourite = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.recipeId);
    if (!recipe) {
      return res.status(404).json({ success: false, message: "Recipe not found" });
    }

    const user = await User.findById(req.user._id);
    if (user.favourites.includes(recipe._id)) {
      return res.status(400).json({ success: false, message: "Recipe already in favourites" });
    }

    user.favourites.push(recipe._id);
    await user.save();

    res.status(201).json({ success: true, message: "Added to favourites" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route  DELETE /api/favourites/:recipeId  (protected)
export const removeFavourite = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.favourites = user.favourites.filter(
      (id) => id.toString() !== req.params.recipeId
    );
    await user.save();

    res.json({ success: true, message: "Removed from favourites" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
