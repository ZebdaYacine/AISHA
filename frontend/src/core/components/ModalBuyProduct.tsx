import { useMemo, useRef, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { db } from "../firebase/config";
import { push, ref, set, update } from "firebase/database"; // Added update

interface ModalBuyProductProps {
  id: string;
  product: {
    id: string;
    title: string;
    price: number;
    stock: number;
  };
  onClose?: () => void;
}

const ModalBuyProduct: React.FC<ModalBuyProductProps> = ({
  id,
  product,
  onClose,
}) => {
  const { user } = useAuth();
  const [quantity, setQuantity] = useState(1);
  const [deliveryOption, setDeliveryOption] = useState("office"); // 'office' or 'home'
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "card">("cod");
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestAddress, setGuestAddress] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<
    | { type: "error" | "success"; message: string }
    | null
  >(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  const deliveryFee = deliveryOption === "home" ? 1000 : 0;
  const totalAmount = useMemo(() => {
    return product.price * quantity + deliveryFee;
  }, [product.price, quantity, deliveryFee]);

  const resetForm = () => {
    setQuantity(1);
    setDeliveryOption("office");
    setPaymentMethod("cod");
    setGuestName("");
    setGuestEmail("");
    setGuestPhone("");
    setGuestAddress("");
  };

  const closeModal = () => {
    onClose?.();
    dialogRef.current?.close();
  };

  const closeModalAfterDelay = () => {
    setTimeout(() => {
      resetForm();
      setFeedback(null);
      closeModal();
    }, 1200);
  };

  const setErrorFeedback = (message: string) => {
    setFeedback({ type: "error", message });
  };

  const handleCancel = () => {
    resetForm();
    setFeedback(null);
    closeModal();
  };

  const handlePurchase = async () => {
    setFeedback(null);

    if (quantity > product.stock) {
      setErrorFeedback(
        "The requested quantity exceeds the available stock."
      );
      return;
    }
    if (quantity <= 0) {
      setErrorFeedback("Please enter a valid quantity.");
      return;
    }

    if (!user) {
      const emailValid = guestEmail.includes("@");
      if (!guestName.trim() || !emailValid || !guestPhone.trim()) {
        setErrorFeedback(
          "Please provide your name, a valid email, and phone number."
        );
        return;
      }
      if (deliveryOption === "home" && !guestAddress.trim()) {
        setErrorFeedback(
          "Please provide a delivery address for home delivery."
        );
        return;
      }
    }

    const purchaseRequest = {
      userId: user?.uid ?? null,
      productId: product.id,
      productTitle: product.title,
      pricePerPiece: product.price,
      quantity: quantity,
      deliveryOption: deliveryOption,
      totalAmount: totalAmount,
      time: new Date().toISOString(),
      location:
        deliveryOption === "home"
          ? guestAddress || "home delivery"
          : "warehouse aicha",
      status: "pending",
      paymentMethod,
      isGuest: !user,
      guestInfo: !user
        ? {
            name: guestName.trim(),
            email: guestEmail.trim(),
            phone: guestPhone.trim(),
            address: guestAddress.trim(),
          }
        : null,
    };

    setIsSubmitting(true);
    try {
      const purchasesRef = ref(db, "purchases");
      const newPurchaseRef = push(purchasesRef);
      await set(newPurchaseRef, purchaseRequest);

      // Update product stock
      const productRef = ref(db, `products/${product.id}`);
      await update(productRef, {
        stock: Math.max(product.stock - quantity, 0),
      });

      console.log("Purchase request sent with key: ", newPurchaseRef.key);
      setFeedback({
        type: "success",
        message: "Your purchase request has been sent successfully!",
      });
      closeModalAfterDelay();
    } catch (error) {
      console.error("Error sending purchase request: ", error);
      setErrorFeedback(
        error instanceof Error
          ? error.message
          : "Failed to send purchase request. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <dialog id={id} className="modal" ref={dialogRef}>
      <div className="modal-box">
        <h3 className="font-bold text-lg">Confirm Purchase: {product.title}</h3>

        {feedback && (
          <div
            className={`alert ${
              feedback.type === "error" ? "alert-error" : "alert-success"
            } mt-4`}
          >
            <span>{feedback.message}</span>
          </div>
        )}

        <div className="py-4 space-y-4">
          <p><strong>Price per piece:</strong> {product.price} DZD</p>
          <p><strong>Stock available:</strong> {product.stock} pieces</p>

          {!user && (
            <div className="space-y-3">
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Full Name</span>
                </label>
                <input
                  type="text"
                  className="input input-bordered w-full"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Your name"
                />
              </div>
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Email</span>
                </label>
                <input
                  type="email"
                  className="input input-bordered w-full"
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Phone</span>
                </label>
                <input
                  type="tel"
                  className="input input-bordered w-full"
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  placeholder="+213 ..."
                />
              </div>
            </div>
          )}

          {/* Quantity Input */}
          <div className="form-control">
            <label className="label">
              <span className="label-text">Quantity</span>
            </label>
            <input
              type="number"
              className="input input-bordered w-full"
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
              min="1"
              max={product.stock}
            />
          </div>

          {/* Delivery Options */}
          <div className="form-control">
            <label className="label">
              <span className="label-text">Delivery Option</span>
            </label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="delivery"
                  className="radio"
                  value="office"
                  checked={deliveryOption === "office"}
                  onChange={() => setDeliveryOption("office")}
                />
                <span>At Office (Free)</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="delivery"
                  className="radio"
                  value="home"
                  checked={deliveryOption === "home"}
                  onChange={() => setDeliveryOption("home")}
                />
                <span>At Home (+1000 DZD)</span>
              </label>
            </div>
          </div>

          {deliveryOption === "home" && (
            <div className="form-control">
              <label className="label">
                <span className="label-text">Delivery Address</span>
              </label>
              <textarea
                className="textarea textarea-bordered w-full"
                value={guestAddress}
                onChange={(e) => setGuestAddress(e.target.value)}
                placeholder="Street, city, postal code"
              />
            </div>
          )}

          {/* Payment method */}
          <div className="form-control">
            <label className="label">
              <span className="label-text">Payment Method</span>
            </label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="payment"
                  className="radio"
                  value="cod"
                  checked={paymentMethod === "cod"}
                  onChange={() => setPaymentMethod("cod")}
                />
                <span>Cash on Delivery</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="payment"
                  className="radio"
                  value="card"
                  checked={paymentMethod === "card"}
                  onChange={() => setPaymentMethod("card")}
                />
                <span>Card on Delivery</span>
              </label>
            </div>
          </div>

          {/* Total Amount */}
          <div className="text-xl font-bold mt-4">
            Total: {totalAmount} DZD
          </div>
        </div>

        <div className="modal-action">
          <button
            className="btn btn-primary"
            onClick={handlePurchase}
            disabled={isSubmitting}
          >
            {isSubmitting ? "Sending..." : "Confirm Purchase"}
          </button>
          <form method="dialog">
            <button className="btn" onClick={handleCancel}>
              Cancel
            </button>
          </form>
        </div>
      </div>
    </dialog>
  );
};

export default ModalBuyProduct;
