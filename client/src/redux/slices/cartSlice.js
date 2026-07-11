import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import toast from "react-hot-toast";
import {
  getCartApi,
  addToCartApi,
  updateCartItemApi,
  removeFromCartApi,
  applyCouponApi,
} from "../../services/shopService";

export const fetchCart = createAsyncThunk("cart/fetch", async (_, { rejectWithValue }) => {
  try {
    const res = await getCartApi();
    return res.data.cart;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

export const addToCart = createAsyncThunk(
  "cart/add",
  async (data, { rejectWithValue }) => {
    try {
      const res = await addToCartApi(data);
      toast.success("Added to bag");
      return res.data.cart;
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add to bag");
      return rejectWithValue(err.response?.data?.message);
    }
  }
);

export const updateCartQty = createAsyncThunk(
  "cart/updateQty",
  async ({ itemId, quantity }, { rejectWithValue }) => {
    try {
      const res = await updateCartItemApi(itemId, quantity);
      return res.data.cart;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message);
    }
  }
);

export const removeCartItem = createAsyncThunk(
  "cart/remove",
  async (itemId, { rejectWithValue }) => {
    try {
      const res = await removeFromCartApi(itemId);
      toast.success("Item removed");
      return res.data.cart;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message);
    }
  }
);

export const applyCoupon = createAsyncThunk(
  "cart/applyCoupon",
  async (code, { rejectWithValue }) => {
    try {
      const res = await applyCouponApi(code);
      toast.success("Coupon applied!");
      return res.data.cart;
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid coupon");
      return rejectWithValue(err.response?.data?.message);
    }
  }
);

const initialState = {
  items: [],
  couponCode: "",
  couponDiscount: 0,
  isLoading: false,
  isDrawerOpen: false,
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    openDrawer: (state) => {
      state.isDrawerOpen = true;
    },
    closeDrawer: (state) => {
      state.isDrawerOpen = false;
    },
    resetCart: (state) => {
      state.items = [];
      state.couponCode = "";
      state.couponDiscount = 0;
    },
  },
  extraReducers: (builder) => {
    builder.addMatcher(
      (action) => action.type.startsWith("cart/") && action.type.endsWith("/fulfilled"),
      (state, action) => {
        state.isLoading = false;
        if (action.payload) {
          state.items = action.payload.items || [];
          state.couponCode = action.payload.couponCode || "";
          state.couponDiscount = action.payload.couponDiscount || 0;
        }
      }
    );
    builder.addMatcher(
      (action) => action.type.startsWith("cart/") && action.type.endsWith("/pending"),
      (state) => {
        state.isLoading = true;
      }
    );
  },
});

export const { openDrawer, closeDrawer, resetCart } = cartSlice.actions;
export default cartSlice.reducer;
