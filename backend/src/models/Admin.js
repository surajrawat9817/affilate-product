import crypto from "node:crypto";
import mongoose from "mongoose";

const { Schema, model } = mongoose;

const hashPassword = (password, salt) =>
  crypto.scryptSync(password, salt, 64).toString("hex");

const adminSchema = new Schema(
  {
    adminId: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
      index: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    passwordSalt: {
      type: String,
      required: true,
      select: false,
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: "admin_users",
  },
);

adminSchema.virtual("password").set(function setVirtualPassword(password) {
  this._password = password;

  if (typeof password === "string" && password.length >= 8) {
    const salt = crypto.randomBytes(16).toString("hex");
    this.passwordSalt = salt;
    this.passwordHash = hashPassword(password, salt);
  }
});

adminSchema.pre("validate", function validatePassword(next) {
  if (this._password !== undefined && this._password.length < 8) {
    this.invalidate("password", "Password must be at least 8 characters long.");
  }

  if (this.isNew && (!this.passwordHash || !this.passwordSalt)) {
    this.invalidate("password", "Password is required.");
  }

  next();
});

adminSchema.methods.setPassword = function setPassword(password) {
  if (typeof password !== "string" || password.length < 8) {
    throw new Error("Password must be at least 8 characters long.");
  }

  const salt = crypto.randomBytes(16).toString("hex");
  this.passwordSalt = salt;
  this.passwordHash = hashPassword(password, salt);
};

adminSchema.methods.comparePassword = function comparePassword(candidatePassword) {
  if (!this.passwordHash || !this.passwordSalt) {
    return false;
  }

  const candidateHash = hashPassword(candidatePassword, this.passwordSalt);

  return crypto.timingSafeEqual(
    Buffer.from(candidateHash, "hex"),
    Buffer.from(this.passwordHash, "hex"),
  );
};

export const Admin = model("AdminUser", adminSchema, "admin_users");
