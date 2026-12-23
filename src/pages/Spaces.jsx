import { useEffect, useState } from "react";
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
  //free, VIP, or booked for only a part of the day
  const canBook =
    ["free", "vip"].includes(selectedSpace?.status) ||
    Boolean(selectedSpace?.bookable);
  const selected = canBook ? selectedId : null;
  const isVip = canBook && selectedSpace.vip;
  const { user, loading, openLogin } = useAuth();

  //booking needs an account: ask guests to log in (after render, not during it)
  useEffect(() => {
    if (!loading && !user) openLogin();
  }, [loading, user, openLogin]);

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
  if (!user)
    return (
      <>
        <PageHeader title={t("spaces.title")} subtitle={t("spaces.subtitle")} />
        <div className="flex flex-col items-start gap-4 rounded-[10px] border border-dashed border-line px-6 py-10">
          <p className="max-w-[48ch] text-base text-muted">
            {t("spaces.loginPrompt")}
          </p>
          <button type="button" onClick={openLogin} className="btn btn-primary">
            {t("auth.login")}
          </button>
        </div>
      </>
    );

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
    <>
      <PageHeader title={t("spaces.title")} subtitle={t("spaces.subtitle")} />
      <div className="flex flex-wrap items-start gap-5">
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
          className="min-w-0 flex-[1_1_320px] lg:sticky lg:top-6"
        />
      </div>
      {pending && (
        <PaymentModal
          booking={pending}
          onConfirm={handleConfirm}
          onClose={() => setPending(null)}
        />
      )}
    </>
  );
}
