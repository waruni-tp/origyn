import { useParams } from "react-router-dom";

export default function ReportPage() {
  const { id } = useParams();

  return (
    <div className="min-h-screen p-8 text-white">
      <h1 className="text-2xl font-bold mb-4">Report for Assignment #{id}</h1>
      <p className="text-slate-400">Full integrity report coming in a later phase.</p>
    </div>
  );
}