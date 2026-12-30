import { Schema, model } from "mongoose";

export interface ICategory {
  name: string;
  description: string;
  image: string;
  icon: string;
}

const categorySchema = new Schema<ICategory>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    image: {
      type: String,
      required: true,
      trim: true,
    },
    icon: {
      type: String,
      default: "utensils",
      trim: true,
    },
  },
  {
    timestamps: true,
    collection: "categories",
  }
);

export const Category = model<ICategory>("Category", categorySchema);