import ServiceForm from "@/components/forms/ServiceForm";
import { requestQuestions } from "@/lib/request-questions";

export default function AttendancePage() {
  return (
    <ServiceForm
      title="Registrar asistencia"
      kind="attendance"
      questions={requestQuestions.asistencia}
    />
  );
}
