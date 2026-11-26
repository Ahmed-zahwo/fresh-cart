"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, LoaderCircle, Trash2 } from "lucide-react";

import Modal from "@/components/ui/Modal";
import { deleteAddress } from "@/services/address.service";
import type { Address } from "@/types/address";

type Props = {
  address: Address;
  token: string;
  onClose: () => void;
  onDeleted: (address: Address, token: string) => void;
};

export default function DeleteAddressModal({
  address,
  token,
  onClose,
  onDeleted,
}: Props) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const isDeletingRef = useRef(false);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
    };
  }, []);

  function handleClose() {
    if (isDeletingRef.current) return;

    onClose();
  }

  async function handleDelete() {
    if (isDeletingRef.current) return;

    isDeletingRef.current = true;
    setIsDeleting(true);
    setDeleteError("");

    try {
      await deleteAddress(token, address._id);

      if (!isMountedRef.current) return;

      onDeleted(address, token);
    } catch (error) {
      if (!isMountedRef.current) return;

      setDeleteError(
        error instanceof Error
          ? error.message
          : "Unable to delete this address. Please try again.",
      );
    } finally {
      if (isMountedRef.current) {
        isDeletingRef.current = false;
        setIsDeleting(false);
      }
    }
  }

  return (
    <Modal
      isOpen
      onClose={handleClose}
      title="Delete Address"
      description="This action cannot be undone."
    >
      <div aria-busy={isDeleting}>
        <div className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-600">
            <AlertTriangle size={20} aria-hidden="true" />
          </div>

          <div className="min-w-0">
            <p className="break-words text-sm font-semibold text-[#0f172a]">
              Delete “{address.name}”?
            </p>

            <p className="mt-1 text-sm leading-6 text-red-700/80">
              This saved address will be permanently removed from your account.
            </p>
          </div>
        </div>

        {deleteError && (
          <p
            role="alert"
            className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
          >
            {deleteError}
          </p>
        )}

        <div className="mt-5 flex flex-col gap-3 border-t border-[#eef1f4] pt-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={handleClose}
            disabled={isDeleting}
            className="inline-flex h-11 items-center justify-center rounded-lg border border-gray-200 px-5 text-gray-600 transition hover:border-gray-300 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span className="text-sm font-semibold">Cancel</span>
          </button>

          <button
            type="button"
            onClick={handleDelete}
            disabled={isDeleting}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-red-600 px-5 text-white shadow-[0_10px_22px_-10px_rgba(220,38,38,0.65)] transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isDeleting ? (
              <>
                <LoaderCircle
                  size={17}
                  className="animate-spin"
                  aria-hidden="true"
                />
                <span className="text-sm font-semibold">Deleting...</span>
              </>
            ) : (
              <>
                <Trash2 size={17} aria-hidden="true" />
                <span className="text-sm font-semibold">Delete Address</span>
              </>
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
}
