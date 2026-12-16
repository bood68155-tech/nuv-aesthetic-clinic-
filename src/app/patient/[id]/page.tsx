import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PatientPortal from "@/components/patient/PatientPortal";
import { PATIENTS, getPatient } from "@/data/mockClinicData";

interface PatientPageProps {
  params: Promise<{ id: string }>;
}

export function generateStaticParams() {
  return PATIENTS.map((patient) => ({ id: patient.id }));
}

export async function generateMetadata({
  params,
}: PatientPageProps): Promise<Metadata> {
  const { id } = await params;
  const patient = getPatient(id);

  if (!patient) {
    return { title: "Patient not found" };
  }

  return {
    title: `${patient.name} · Patient Care Portal`,
    description: `Patient care portal for ${patient.name} at NUV Aesthetics — active packages, preparation checklist, digital consent and progress.`,
  };
}

export default async function PatientPage({ params }: PatientPageProps) {
  const { id } = await params;
  const patient = getPatient(id);

  if (!patient) {
    notFound();
  }

  return <PatientPortal patient={patient} />;
}
