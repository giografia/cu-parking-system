import { useState } from "react";
import { useTranslation } from "react-i18next";
import PageHeader from "../components/layout/PageHeader";
import LotMap from "../components/spaces/LotMap";
import BookingPanel from "../components/spaces/BookingPanel";
import { SPACES } from "../data/spaces";
import { LOTS } from "../data/lots";

export default function Spaces() {
  const { t } = useTranslation();
  const [spaces, setSpaces] = useState(SPACES);
  const [lotId, setLotId] = useState(LOTS[0].id);
  const [selectedId, setSelectedId] = useState(null);

  const lotSpaces = spaces.filter((s) => s.lotId === lotId);

  function handleLotChange(id) {
    setLotId(id);
    setSelectedId(null); //clear selection when switching lots
  }

  function handlePick(id) {
    setSelectedId((prev) => (prev === id ? null : id)); //click again to unselect
  }

  function handleBook(booking) {
    setSpaces((prev) =>
      prev.map((s) =>
        s.id === booking.spaceId ? { ...s, status: "booked" } : s,
      ),
    );
    setSelectedId(null);
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("spaces.title")} subtitle={t("spaces.subtitle")} />
      <div className="flex flex-wrap items-start gap-4">
        <LotMap
          lots={LOTS}
          lotId={lotId}
          onLotChange={handleLotChange}
          spaces={lotSpaces}
          selectedId={selectedId}
          onPick={handlePick}
          className="min-w-0 flex-[999_1_480px]"
        />
        <BookingPanel
          selectedId={selectedId}
          onBook={handleBook}
          className="min-w-0 flex-[1_1_300px]"
        />
      </div>
    </div>
  );
}
