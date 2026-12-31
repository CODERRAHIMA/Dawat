import mongoose, { Schema } from "mongoose";
const reviewSchema = new Schema({
    bookingId: {
        type: Schema.Types.ObjectId,
        ref: "Booking",
        required: true,
        unique: true,
    },
    packageId: {
        type: Schema.Types.ObjectId,
        ref: "Package",
        required: true,
    },
    packageName: {
        type: String,
        required: true,
        trim: true,
    },
    customerId: {
        type: String,
        required: true,
        index: true,
    },
    customerName: {
        type: String,
        required: true,
        trim: true,
    },
    customerImage: {
        type: String,
        default: null,
    },
    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5,
    },
    comment: {
        type: String,
        required: true,
        trim: true,
        maxlength: 600,
    },
}, { timestamps: true });
const Review = mongoose.models.Review ||
    mongoose.model("Review", reviewSchema);
export default Review;
