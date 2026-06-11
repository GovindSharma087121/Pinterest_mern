// models/User.js

const mongoose = require("mongoose");

const plm = require("passport-local-mongoose").default || require("passport-local-mongoose");

mongoose.connect("mongodb://localhost:27017/pinterst-db");

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    fullname: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },

    password: {
      type: String
    },

    dp: {
      type: String, // Cloudinary URL or image path
      default: "",
    },

    posts: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Post",
      },
    ],
  },
  {
    timestamps: true,
  }
);

userSchema.plugin(plm);

module.exports = mongoose.model("User", userSchema);