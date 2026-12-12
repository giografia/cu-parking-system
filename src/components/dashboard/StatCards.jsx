import { useTranslation } from "react-i18next";
import Card from "../ui/Card";

const ORDER = ["free", "occupied", "booked", "vip"];
const DOT = {
  free: "bg-free-fg",
  occupied: "bg-occ-fg",
  booked: "bg-book-fg",
  vip: "bg-vip-fg",
};

export default function StatCards({ spaces }) {
  const { t } = useTranslation();
  const count = (status) => spaces.filter((s) => s.status === status).length;

  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
      {ORDER.map((status) => (
        <Card key={status}>
          <div className="flex items-center gap-2">
            <span className={`size-2.5 rounded-full ${DOT[status]}`} />
            <span className="text-[13px] font-semibold text-muted">
              {t(`spaceStatus.${status}`)}
            </span>
          </div>
          <div className="text-[34px] font-bold leading-tight">
            {count(status)}
          </div>
        </Card>
      ))}
    </div>
  );
}
