import { useStore } from "../../context/StoreContext";

export default function AnnouncementBar() {
  const { settings } = useStore();
  if (!settings.announcement) return null;
  return (
    <div className="bg-ink px-4 py-2 text-center text-xs tracking-wide text-white/90">{settings.announcement}</div>
  );
}
