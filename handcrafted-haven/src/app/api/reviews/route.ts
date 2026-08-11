import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDatabase } from "@/lib/database";
import { auth } from "@/auth";

export async function GET(request: NextRequest) {
    try {
        const productId =
            request.nextUrl.searchParams.get("productId");

        const filter =
            productId && ObjectId.isValid(productId)
                ? { productId: new ObjectId(productId) }
                : {};

        const database = await getDatabase();

        const reviews = await database
            .collection("reviews")
            .find(filter)
            .sort({ createdAt: -1 })
            .toArray();

        return NextResponse.json(reviews);
    } catch (error) {
        console.error("Could not retrieve reviews:", error);

        return NextResponse.json(
            { message: "Could not retrieve reviews." },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const session = await auth();

        if (!session?.user?.email) {
            return NextResponse.json(
                {
                    message: "You must be signed in to leave a review.",
                },
                { status: 401 }
            );
        }

        const body = await request.json();

        if (
            typeof body.productId !== "string" ||
            !ObjectId.isValid(body.productId) ||
            !Number.isInteger(body.rating) ||
            body.rating < 1 ||
            body.rating > 5 ||
            typeof body.title !== "string" ||
            !body.title.trim() ||
            typeof body.comment !== "string" ||
            !body.comment.trim()
        ) {
            return NextResponse.json(
                {
                    message:
                        "Valid product ID, rating, title, and comment are required.",
                },
                { status: 400 }
            );
        }

        const database = await getDatabase();

        const user = await database
            .collection("users")
            .findOne({
                email: session.user.email,
            });

        if (!user) {
            return NextResponse.json(
                {
                    message: "User account could not be found.",
                },
                { status: 404 }
            );
        }

        const product = await database
            .collection("products")
            .findOne({
                _id: new ObjectId(body.productId),
            });

        if (!product) {
            return NextResponse.json(
                {
                    message: "Product not found.",
                },
                { status: 404 }
            );
        }

        const existingReview = await database
            .collection("reviews")
            .findOne({
                productId: new ObjectId(body.productId),
                userId: user._id,
            });

        if (existingReview) {
            return NextResponse.json(
                {
                    message: "You have already reviewed this product.",
                },
                { status: 409 }
            );
        }

        const newReview = {
            productId: new ObjectId(body.productId),
            userId: user._id,
            rating: body.rating,
            title: body.title.trim(),
            comment: body.comment.trim(),
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        const result = await database
            .collection("reviews")
            .insertOne(newReview);

        return NextResponse.json(
            {
                ...newReview,
                _id: result.insertedId,
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("Could not create review:", error);

        return NextResponse.json(
            {
                message: "Could not create review.",
            },
            { status: 500 }
        );
    }
}