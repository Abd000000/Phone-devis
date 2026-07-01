import ClientForm from "@/components/ClientForm";

export default function NouveauClientPage() {
  return (
    <div className="max-w-xl space-y-4">
      <h1 className="text-lg font-semibold text-slate-900">Nouveau client</h1>
      <ClientForm />
    </div>
  );
}
