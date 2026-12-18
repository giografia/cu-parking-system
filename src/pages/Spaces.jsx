import { useState } from "react";
import { useTranslation } from "react-i18next";
import PageHeader from "../components/layout/PageHeader";
import LotMap from "../components/spaces/LotMap";
import BookingPanel from "../components/spaces/BookingPanel";
import { useParking } from "../context/ParkingContext";
import { LOTS } from "../data/lots";
import PaymentModal from "../components/spaces/PaymentModal";
import { nearestFreeSpace } from "../lib/lotGraph";
import { useAuth } from "../context/AuthContext";

export default function Spaces() {
  const { t } = useTranslation();
  const { spaces, bookSpace, lotId, setLotId, selectedId, setSelectedId } =
    useParking();
  const [pending, setPending] = useState(null);

  const lotSpaces = spaces.filter((s) => s.lotId === lotId);

  const selectedSpace = lotSpaces.find((s) => s.id === selectedId);
  const canBook = ["free", "vip"].includes(selectedSpace?.status);
  const selected = canBook ? selectedId : null;
  const isVip = canBook && selectedSpace.status === "vip";
  const { user, openLogin } = useAuth();

  function handleLotChange(id) {
    setLotId(id);
    setSelectedId(null); //clear selection when switching lots
  }

  function handlePick(id) {
    setSelectedId((prev) => (prev === id ? null : id)); //click again to unselect
  }

  function handleNearest() {
    const lot = LOTS.find((l) => l.id === lotId);
    const result = nearestFreeSpace(lot, lotSpaces);
    if (result) setSelectedId(result.spaceId);
  }
  if (!user) {
    openLogin();
    return;
  }

  function handleBook(booking) {
    if (booking.vip) {
      bookSpace(booking); //VIP: free, no payment
      setSelectedId(null);
      return;
    }
    setPending(booking); //opens the popup
  }

  function handleConfirm(booking) {
    bookSpace(booking); //payment succeeded -> booked
    setSelectedId(null);
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={t("spaces.title")} subtitle={t("spaces.subtitle")} />
      <div className="flex flex-wrap items-start gap-x-3 gap-y-4">
        <LotMap
          lots={LOTS}
          lotId={lotId}
          onLotChange={handleLotChange}
          spaces={lotSpaces}
          selectedId={selected}
          onPick={handlePick}
          onNearest={handleNearest}
          className="min-w-0 flex-[999_1_480px]"
        />
        <BookingPanel
          selectedId={selected}
          isVip={isVip}
          onBook={handleBook}
          className="min-w-0 flex-[1_1_300px]"
        />
      </div>
      {pending && (
        <PaymentModal
          booking={pending}
          onConfirm={handleConfirm}
          onClose={() => setPending(null)}
        />
      )}
    </div>
  );
}
