import { Link } from "react-router-dom";
import Icon from "../../components/ui/Icon";

export default function SectionHeading({ title, subtitle, linkTo, linkLabel = "View all" }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        <h2 className="font-display text-2xl text-ink sm:text-3xl">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-stone-500">{subtitle}</p>}
      </div>
      {linkTo && (
        <Link to={linkTo} className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-ink hover:text-brand">
          {linkLabel}
          <Icon name="arrowRight" className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}
