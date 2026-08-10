import Header from "@/components/header";
import ReviewForm from "@/components/ReviewForm";
import { getDatabase } from "@/lib/database";
import { ObjectId } from "mongodb";
import { notFound } from "next/navigation";

interface ReviewPageProps {
    params: Promise<{
        id: string;
    }>;
}

export default async function NewReviewPage({
    params,
}: ReviewPageProps) {
    const { id } = await params;

    if (!ObjectId.isValid(id)) {
        notFound();
    }

    const database = await getDatabase();

    const product = await database.collection("products").findOne({
        _id: new ObjectId(id),
    });

    if (!product) {
        notFound();
    }

    return (
        <>
            <Header />

            <main className="new-review-page">
                <header className="reviews-header">
                    <h1>Review {product.name}</h1>

                    <p>
                        Tell others what you thought about this handcrafted product.
                    </p>
                </header>

                <ReviewForm
                    productId={product._id.toString()}
                    productName={product.name}
                />
            </main>
        </>
    );
}