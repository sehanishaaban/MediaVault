import { MediaForm } from "@/components/media-form";

export default function AddMediaPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Add to Library</h1>
      <div className="card p-6">
        <MediaForm />
      </div>
    </div>
  );
}
