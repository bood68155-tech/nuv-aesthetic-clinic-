import type { Metadata } from "next";
import Workspace from "@/components/demo/Workspace";

export const metadata: Metadata = {
  title: "Clinic & Doctor Workspace",
  description:
    "Explore the NUV Aesthetics clinic workspace: one-click demo access, today's schedule, patient directory, package session tracker, inventory and a 3D treatment studio.",
};

export default function DemoPage() {
  return <Workspace />;
}
