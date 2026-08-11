"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface ReviewFormProps {
    productId: string;
    productName: string;
}

export default function ReviewForm({
    productId,
    productName,
}: ReviewFormProps) {
    const router = useRouter();

    const [rating, setRating] = useState("5");
    const [title, setTitle] = useState("");
    const [comment, setComment] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    async function handleSubmit(
        event: React.FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        setError(null);

        const parsedRating = Number(rating);

        if (
            parsedRating < 1 ||
            parsedRating > 5 ||
            !title.trim() ||
            !comment.trim()
        ) {
            setError(
                "Please provide a rating, title, and review."
            );
            return;
        }

        setIsSubmitting(true);

        try {
            const response = await fetch("/api/reviews", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    productId,
                    rating: parsedRating,
                    title: title.trim(),
                    comment: comment.trim(),
                }),
            });

            if (!response.ok) {
                const data = await response.json().catch(() => null);

                throw new Error(
                    data?.message ?? "Could not create review."
                );
            }

            router.push(`/products/${productId}`);
            router.refresh();
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Something went wrong."
            );

            setIsSubmitting(false);
        }
    }

    return (
        <form
            className="review-form"
            onSubmit={handleSubmit}
        >
            {error && (
                <p className="form-error">
                    {error}
                </p>
            )}

            <div className="form-field">
                <label htmlFor="rating">Rating</label>

                <select
                    id="rating"
                    value={rating}
                    onChange={(event) =>
                        setRating(event.target.value)
                    }
                >
                    <option value="5">★★★★★ - 5</option>
                    <option value="4">★★★★☆ - 4</option>
                    <option value="3">★★★☆☆ - 3</option>
                    <option value="2">★★☆☆☆ - 2</option>
                    <option value="1">★☆☆☆☆ - 1</option>
                </select>
            </div>

            <div className="form-field">
                <label htmlFor="title">
                    Review title
                </label>

                <input
                    id="title"
                    type="text"
                    value={title}
                    onChange={(event) =>
                        setTitle(event.target.value)
                    }
                    placeholder="Great handmade product"
                    required
                />
            </div>

            <div className="form-field">
                <label htmlFor="comment">
                    Review
                </label>

                <textarea
                    id="comment"
                    rows={5}
                    value={comment}
                    onChange={(event) =>
                        setComment(event.target.value)
                    }
                    placeholder={`What did you think about ${productName}?`}
                    required
                />
            </div>

            <div className="form-actions">
                <button
                    type="submit"
                    className="button"
                    disabled={isSubmitting}
                >
                    {isSubmitting
                        ? "Submitting..."
                        : "Submit Review"}
                </button>
            </div>
        </form>
    );
}