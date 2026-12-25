
import test from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import Renewal from "../model/renewal.model.js";
import connectDB from "../config/db.js";

test("should create renewal indexes in MongoDB", async () => {
    try {
        await connectDB();

        // Ensure indexes are created
        await Renewal.createIndexes();

        // Get actual indexes from MongoDB
        const indexes = await Renewal.collection.indexes();

        const indexFields = indexes.map(index =>
            Object.keys(index.key)[0]
        );

        assert.ok(indexFields.includes("studentId"));
        assert.ok(indexFields.includes("borrowId"));
        assert.ok(indexFields.includes("status"));

        console.log("Renewal indexes:", indexes);

    } finally {
        await mongoose.disconnect();
    }
});
