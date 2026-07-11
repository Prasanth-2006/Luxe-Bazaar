import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import toast from "react-hot-toast";
import { getWishlistApi, toggleWishlistApi } from "../../services/shopService";

export const fetchWishlist = createAsyncThunk(
  "wishlist/fetch",
  async (_, { rejectWithValue }) => {
    try {
      const res = await getWishlistApi();
      return res.data.wishlist;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message);
    }
  }
);

export const toggleWishlist = createAsyncThunk(
  "wishlist/toggle",
  async (productId, { rejectWithValue }) => {
    try {
      const res = await toggleWishlistApi(productId);
      toast.success(res.data.message);
      return res.data.wishlist;
    } catch (err) {
      toast.error(err.response?.data?.message || "Please login first");
      return rejectWithValue(err.response?.data?.message);
    }
  }
);

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState: { items: [], isLoading: false },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(toggleWishlist.fulfilled, (state, action) => {
        // payload may be array of ids (when toggled) - refetch handled by component
        state.rawIds = action.payload;
      });
  },
});

export default wishlistSlice.reducer;
