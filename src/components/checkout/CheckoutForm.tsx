import { useEffect, useRef, useState, type FormEvent } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import type { CartItem } from "@/context/CartContext";
import type { Address } from "@/types/address";
import {
  checkoutSchema,
  type CheckoutFormValues,
} from "@/schemas/checkout.schema";
import {
  createCashOrder,
  createOnlineCheckoutSession,
} from "@/services/order.service";
import type { CheckoutOrderSnapshot } from "@/types/order";

import OrderSummaryCard from "./OrderSummaryCard";
import PaymentMethodCard, { type PaymentMethod } from "./PaymentMethodCard";
import ShippingAddressCard from "./ShippingAddressCard";

interface CheckoutFormProps {
  token: string;
  cartId: string;
  cartItems: CartItem[];
  cartCount: number;
  cartTotal: number;
  savedAddresses: Address[];
  hasSavedAddressesLoaded: boolean;
  isSavedAddressesLoading: boolean;
  savedAddressesError: string;
  onRetrySavedAddresses: () => void;
  onSuccess: (snapshot: CheckoutOrderSnapshot) => void;
}

export default function CheckoutForm({
  token,
  cartId,
  cartItems,
  cartCount,
  cartTotal,
  savedAddresses,
  hasSavedAddressesLoaded,
  isSavedAddressesLoading,
  savedAddressesError,
  onRetrySavedAddresses,
  onSuccess,
}: CheckoutFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(
    null,
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    "cash-on-delivery",
  );
  const isSubmittingRef = useRef(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: {
      city: "",
      details: "",
      phone: "",
    },
  });

  const activeSelectedAddressId =
    selectedAddressId &&
    savedAddresses.some((address) => address._id === selectedAddressId)
      ? selectedAddressId
      : null;

  useEffect(() => {
    if (!hasSavedAddressesLoaded || !selectedAddressId) return;
    if (savedAddresses.some((address) => address._id === selectedAddressId)) {
      return;
    }

    // This state reset is driven by a completed address-list response.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelectedAddressId(null);
    setValue("city", "", { shouldDirty: true, shouldValidate: true });
    setValue("details", "", { shouldDirty: true, shouldValidate: true });
    setValue("phone", "", { shouldDirty: true, shouldValidate: true });
  }, [hasSavedAddressesLoaded, savedAddresses, selectedAddressId, setValue]);

  function handleSelectAddress(address: Address) {
    setSelectedAddressId(address._id);
    setValue("city", address.city, {
      shouldDirty: true,
      shouldValidate: true,
    });
    setValue("details", address.details, {
      shouldDirty: true,
      shouldValidate: true,
    });
    setValue("phone", address.phone, {
      shouldDirty: true,
      shouldValidate: true,
    });
  }

  function handleSelectManual() {
    const shouldValidate = Boolean(
      errors.city || errors.details || errors.phone,
    );

    setSelectedAddressId(null);
    setValue("city", "", { shouldDirty: true, shouldValidate });
    setValue("details", "", { shouldDirty: true, shouldValidate });
    setValue("phone", "", { shouldDirty: true, shouldValidate });
  }

  function handleFieldEdited() {
    setSelectedAddressId(null);
  }

  async function onSubmit(values: CheckoutFormValues) {
    if (isSubmittingRef.current) return;

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setSubmitError("");

    const snapshot: CheckoutOrderSnapshot = {
      items: [...cartItems],
      count: cartCount,
      total: cartTotal,
    };

    try {
      if (paymentMethod === "online") {
        const session = await createOnlineCheckoutSession({
          token,
          cartId,
          returnUrl: window.location.origin,
          shippingAddress: values,
        });

        window.location.assign(session.url);
        return;
      }

      await createCashOrder({ token, cartId, shippingAddress: values });

      onSuccess(snapshot);
    } catch (error) {
      isSubmittingRef.current = false;
      setSubmitError(
        error instanceof Error ? error.message : "Something went wrong",
      );
      setIsSubmitting(false);
    }
  }

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    void handleSubmit(onSubmit)(event);
  }

  return (
    <form
      noValidate
      onSubmit={handleFormSubmit}
      aria-busy={isSubmitting}
      className="mt-7 md:mt-12"
    >
      <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-[minmax(0,1fr)_300px] md:gap-6 lg:grid-cols-[minmax(0,2.08fr)_minmax(0,1fr)] lg:gap-[34px]">
        <div className="min-w-0 space-y-6">
          <ShippingAddressCard
            register={register}
            errors={errors}
            disabled={isSubmitting}
            addresses={savedAddresses}
            selectedAddressId={activeSelectedAddressId}
            isAddressesLoading={isSavedAddressesLoading}
            addressesError={savedAddressesError}
            onSelectAddress={handleSelectAddress}
            onSelectManual={handleSelectManual}
            onFieldEdited={handleFieldEdited}
            onRetryAddresses={onRetrySavedAddresses}
          />

          <PaymentMethodCard
            disabled={isSubmitting}
            value={paymentMethod}
            onChange={setPaymentMethod}
          />
        </div>

        <div className="min-w-0 lg:sticky lg:top-28">
          <OrderSummaryCard
            items={cartItems}
            count={cartCount}
            total={cartTotal}
            isSubmitting={isSubmitting}
            submitError={submitError}
          />
        </div>
      </div>
    </form>
  );
}
