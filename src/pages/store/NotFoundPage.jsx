import Button from "../../components/ui/Button";

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
      <p className="font-display text-7xl text-ink/15">404</p>
      <h1 className="mt-4 font-display text-3xl text-ink">Page not found</h1>
      <p className="mt-2 text-sm text-stone-500">The page you’re looking for doesn’t exist or has moved.</p>
      <Button to="/" className="mt-8">
        Back to home
      </Button>
    </div>
  );
}
