import Badge from "../../components/ui/Badge";
import { ORDER_STATUSES } from "../../config/site";

export default function OrderStatusBadge({ status }) {
  const s = ORDER_STATUSES.find((x) => x.value === status) || { label: status, tone: "neutral" };
  return (
    <Badge tone={s.tone} dot>
      {s.label}
    </Badge>
  );
}
